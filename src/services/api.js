
import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://bullsquad-backend.onrender.com/api/v1";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Separate client prevents refresh requests from triggering this interceptor.
const refreshClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise = null;

const clearAuth = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
};

api.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("accessToken");

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || "";

    const isAuthRequest =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/otp/verify") ||
      requestUrl.includes("/auth/refresh") ||
      requestUrl.includes("/auth/logout");

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthRequest
    ) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("refreshToken");

    if (!refreshToken) {
      clearAuth();
      window.location.assign("/");
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = refreshClient
         .post("/auth/refresh", { refresh_token: refreshToken })
          .then((response) => {
            const tokens = response.data?.data;

            if (!tokens?.accessToken || !tokens?.refreshToken) {
              throw new Error(
                "The refresh response did not contain both tokens."
              );
            }

            localStorage.setItem("accessToken", tokens.accessToken);
            localStorage.setItem("refreshToken", tokens.refreshToken);

            return tokens;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const tokens = await refreshPromise;

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization =
        `Bearer ${tokens.accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      clearAuth();

      if (window.location.pathname !== "/") {
        window.location.assign("/");
      }

      return Promise.reject(refreshError);
    }
  }
);

// AUTH
export const LOGIN_URL = "/auth/login";
export const OTP_VERIFY_URL = "/auth/otp/verify";
export const REFRESH_URL = "/auth/refresh";
export const LOGOUT_URL = "/auth/logout";

// DESTINATIONS
export const getDestinations = () => api.get("/destinations");

export const getAdminDestinations = () =>
  api.get("/destinations/admin");

export const createDestination = (data) =>
  api.post("/destinations/admin", data);

export const updateDestination = (data) =>
  api.put("/destinations/admin", data);

export const deleteDestination = (id) =>
  api.delete("/destinations/admin", { data: { id } });

// DESTINATION IMAGE UPLOADS
export const presignDestinationMedia = (contentType) =>
  api.post("/admin/destination-media/presign", { contentType });

export const confirmDestinationMedia = (key) =>
  api.post("/admin/destination-media/confirm", { key });

// COUNTRIES
export const getCountries = () =>
  api.get("/countries");

export const getAdminCountries = () =>
  api.get("/countries/admin");

export const getCurrencies = () =>
  api.get("/countries/admin/currencies");

export const createCountry = (data) =>
  api.post("/countries/admin", data);

export const updateCountry = (data) =>
  api.put("/countries/admin", data);

export const updateCountryStatus = (code, active) =>
  api.patch("/countries/admin/active", { code, active });

export default api;
