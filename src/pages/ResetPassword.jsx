import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

import api from "../services/api";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (!token) {
      setErrorMessage(
        "This password reset link is invalid or has expired."
      );

      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage(
        "Password must be at least 8 characters."
      );

      return;
    }

    if (newPassword.length > 200) {
      setErrorMessage(
        "Password must not exceed 200 characters."
      );

      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage(
        "Passwords do not match."
      );

      return;
    }

    setLoading(true);

    try {
      const response = await api.post(
        "/auth/reset-password",
        {
          token,
          new_password: newPassword,
        }
      );

      const message =
        response.data?.message ||
        "Password has been reset.";

      setSuccessMessage(message);

      /*
       * Give the user a moment to see the success message
       * before returning to login.
       */
      setTimeout(() => {
        navigate("/", { replace: true });
      }, 1500);
    } catch (error) {
      console.error("Reset password error:", error);

      if (axios.isAxiosError(error)) {
        const backendMessage =
          error.response?.data?.message ||
          error.response?.data?.error?.message;

        if (backendMessage) {
          setErrorMessage(backendMessage);
        } else {
          setErrorMessage(
            "Unable to reset your password. The link may have expired."
          );
        }
      } else {
        setErrorMessage(
          error.message ||
            "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EDE6E6] px-4">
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
          <h2 className="text-2xl font-semibold text-gray-900">
            Create New Password
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Enter a new password for your account
          </p>

          {/* Error */}
          {errorMessage && (
            <div
              role="alert"
              className="mt-4 rounded-md bg-red-100 px-4 py-3 text-left text-sm text-red-600"
            >
              {errorMessage}
            </div>
          )}

          {/* Success */}
          {successMessage && (
            <div
              role="status"
              className="mt-4 rounded-md bg-green-100 px-4 py-3 text-left text-sm text-green-700"
            >
              {successMessage}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-6 text-left"
          >
            {/* New Password */}
            <div>
              <label
                htmlFor="new-password"
                className="mb-2 block text-sm text-gray-700"
              >
                New Password
              </label>

              <div className="relative">
                <input
                  id="new-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setErrorMessage("");
                  }}
                  className="input border-primary pr-12"
                  autoComplete="new-password"
                  required
                  disabled={loading || !token}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (prev) => !prev
                    )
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

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm text-gray-700"
              >
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirm-password"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(
                      e.target.value
                    );
                    setErrorMessage("");
                  }}
                  className="input border-primary pr-12"
                  autoComplete="new-password"
                  required
                  disabled={loading || !token}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (prev) => !prev
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  disabled={loading}
                >
                  {showConfirmPassword
                    ? "🙈"
                    : "👁"}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={
                loading ||
                !token ||
                !newPassword ||
                !confirmPassword
              }
              className={`btn-primary ${
                loading ||
                !token ||
                !newPassword ||
                !confirmPassword
                  ? "cursor-not-allowed opacity-70"
                  : ""
              }`}
            >
              {loading
                ? "Resetting..."
                : "Reset Password"}
            </button>
          </form>

          {/* Back to login */}
          <div className="mt-6 text-sm text-gray-500">
            Remember your password?{" "}
            <Link
              to="/"
              className="font-medium text-primary hover:underline"
            >
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;