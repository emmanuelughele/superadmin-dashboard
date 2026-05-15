import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import { LOGIN_URL } from "../services/api";

const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  // Form State
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle Submit
const handleSubmit = async (e) => {
  e.preventDefault();

  setLoading(true);
  setErrorMessage("");

  try {
    // TEMPORARY FRONTEND ACCESS
    // TODO: Remove this when backend auth is ready

    console.log("Frontend login successful");

    navigate("/dashboard");

  } catch (error) {
    console.log(error);

    setErrorMessage(
      "Something went wrong. Please try again."
    );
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
            <div className="mt-4 rounded-md bg-red-100 px-4 py-3 text-sm text-red-600">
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

              <label className="mb-2 block text-sm text-gray-700">
                Email
              </label>

              <div className="relative">

                <input
                  type="email"
                  name="email"
                  placeholder="type your email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input border-primary"
                  autoComplete="email"
                  required
                />

                {formData.email && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500 text-sm">
                    ✓
                  </span>
                )}

              </div>
            </div>

            {/* Password */}
            <div className="text-left">

              <label className="mb-2 block text-sm text-gray-700">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="input border-primary pr-10"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm"
                >
                  👁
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