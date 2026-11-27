import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api, { LOGOUT_URL } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      if (!token) {
        setUser(null);
        setError("You are not logged in.");
        return;
      }

      const response = await api.get("/admin/users/profile");
      const profile = response.data?.data;

      if (!profile) {
        throw new Error("The server returned no profile data.");
      }

      setUser(profile);
    } catch (err) {
      setUser(null);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not load your account permissions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem("refreshToken");

    try {
      if (refreshToken) {
        await api.post(LOGOUT_URL, { refresh_token: refreshToken });
      }
    } catch (err) {
      console.error("Server logout failed:", err);
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setUser(null);
      window.location.assign("/");
    }
  }, []);
  const isSuperAdmin =
    user?.role?.toLowerCase() === "superadmin";

  const hasPermission = useCallback(
    (permission) => {
      if (user?.role?.toLowerCase() === "superadmin") return true;

      return Array.isArray(user?.permissions) &&
        user.permissions.includes(permission);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isSuperAdmin,
        hasPermission,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
};

