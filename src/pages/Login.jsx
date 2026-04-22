import { useState } from "react";
import { Link } from "react-router-dom";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EDE6E6] px-4">

      <div className="w-full max-w-[520px] text-center">

        {/* Logo */}
        <div className="mb-6 flex justify-center">
          <img src="/Logo.svg" alt="Bull Squad Logo" className="h-10" />
        </div>

        {/* Card */}
        <div className="auth-card">

          <h2 className="text-2xl font-semibold text-gray-900">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Enter your credentials to access your account
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">

            {/* Email */}
            <div className="text-left">
              <label className="mb-2 block text-sm text-gray-700">
                Email
              </label>

              <div className="relative">
                <input
                  type="email"
                  placeholder="type your email"
                  className="input border-primary"
                  required
                />

                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500 text-sm">
                  ✓
                </span>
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
                  placeholder="••••••••••"
                  className="input border-primary pr-10"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm"
                >
                  👁
                </button>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" className="btn-primary">
              Submit
            </button>

            {/* Bottom */}
            <div className="flex items-center justify-between text-sm">

              <label className="flex items-center gap-2 text-gray-600">
                <input type="checkbox" />
                Remember Me
              </label>

              {/* 🔥 THIS IS IMPORTANT */}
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