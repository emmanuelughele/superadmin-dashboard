import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import api, { LOGIN_URL } from "../services/api";

const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await api.post(LOGIN_URL, {
        email: formData.email.trim(),
        password: formData.password,
      });

      const result = response.data?.data;

      if (!result) {
        throw new Error("Invalid response from the server.");
      }

      /*
       * Backend response:
       *
       * {
       *   data: {
       *     status: "otp_required"
       *   }
       * }
       */

      if (result.status === "otp_required") {
        navigate("/verify-otp", {
          state: {
            email: formData.email.trim(),
          },
        });

        return;
      }

      /*
       * Backend can also authenticate immediately.
       *
       * {
       *   data: {
       *     status: "authenticated",
       *     tokens: {
       *       accessToken: "...",
       *       refreshToken: "..."
       *     }
       *   }
       * }
       */

      if (result.status === "authenticated") {
        const { accessToken, refreshToken } = result.tokens;

        if (!accessToken || !refreshToken) {
          throw new Error("Authentication tokens were not returned.");
        }

        /*
         * Temporary token storage.
         *
         * We will move this into AuthContext when we wire the
         * complete authentication system.
         */
        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);

        navigate("/dashboard");

        return;
      }

      /*
       * The backend can require a password change.
       *
       * The backend source provided does not currently expose
       * a separate unauthenticated password-change endpoint,
       * so we don't invent one here.
       */
      if (result.status === "password_change_required") {
        setErrorMessage(
          "Your account requires a password change before you can continue."
        );

        return;
      }

      throw new Error("Unexpected authentication response.");
    } catch (error) {
      console.error("Login error:", error);

      if (axios.isAxiosError(error)) {
        const backendMessage =
          error.response?.data?.message ||
          error.response?.data?.error?.message;

        if (backendMessage) {
          setErrorMessage(backendMessage);
        } else if (error.response?.status === 401) {
          setErrorMessage("Invalid email or password.");
        } else if (error.response?.status === 429) {
          setErrorMessage(
            "Too many login attempts. Please try again later."
          );
        } else {
          setErrorMessage(
            "Unable to sign in. Please check your details and try again."
          );
        }
      } else {
        setErrorMessage(
          error.message || "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EDE6E6] px-4">
      {/* Wrapper */}
      <div className="w-full max-w-[520px] text-center">
        {/* Logo */}
        <div className="mb-6 flex justify-center">
          <img
            src="/Logo.svg"
            alt="Bull Squad Logo"
            className="h-10"
          />
        </div>

        {/* Card */}
        <div className="auth-card">
          {/* Heading */}
          <h2 className="text-2xl font-semibold text-gray-900">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Enter your credentials to access your account
          </p>

          {/* Error Message */}
          {errorMessage && (
            <div
              role="alert"
              className="mt-4 rounded-md bg-red-100 px-4 py-3 text-left text-sm text-red-600"
            >
              {errorMessage}
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-6"
          >
            {/* Email */}
            <div className="text-left">
              <label
                htmlFor="email"
                className="mb-2 block text-sm text-gray-700"
              >
                Email
              </label>

              <div className="relative">
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="type your email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input border-primary"
                  autoComplete="email"
                  required
                  disabled={loading}
                />

                {formData.email && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-green-500">
                    ✓
                  </span>
                )}
              </div>
            </div>

            {/* Password */}
            <div className="text-left">
              <label
                htmlFor="password"
                className="mb-2 block text-sm text-gray-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="input border-primary pr-12"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  disabled={loading}
                >
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className={`btn-primary ${
                loading
                  ? "cursor-not-allowed opacity-70"
                  : ""
              }`}
            >
              {loading ? "Signing in..." : "Submit"}
            </button>

            {/* Bottom Row */}
            <div className="flex items-center justify-between text-sm">
              {/* Remember Me */}
              <label className="flex items-center gap-2 text-gray-600">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  disabled={loading}
                />

                Remember Me
              </label>

              {/* Forgot Password */}
              <Link
                to="/forgot-password"
                className="text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;