import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import api from "../services/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.post(
        "/auth/forgot-password",
        {
          email: email.trim(),
        }
      );

      const message =
        response.data?.message ||
        "If that email exists, a reset link has been sent.";

      setSuccessMessage(message);
    } catch (error) {
      console.error("Forgot password error:", error);

      if (axios.isAxiosError(error)) {
        const backendMessage =
          error.response?.data?.message ||
          error.response?.data?.error?.message;

        if (backendMessage) {
          setErrorMessage(backendMessage);
        } else {
          setErrorMessage(
            "Unable to process your request. Please try again."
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
            Forgot Password
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Please provide the email address to reset your password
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
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm text-gray-700"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                placeholder="type your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                className="input border-primary"
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`btn-primary ${
                loading
                  ? "cursor-not-allowed opacity-70"
                  : ""
              }`}
            >
              {loading ? "Sending..." : "Submit"}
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

export default ForgotPassword;