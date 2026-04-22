import { useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/verify-otp");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EDE6E6] px-4">
      <div className="w-full max-w-[520px] text-center">

        <div className="mb-6 flex justify-center">
          <img src="/Logo.svg" className="h-10" />
        </div>

        <div className="auth-card">
          <h2 className="text-2xl font-semibold">Forgot Password</h2>

          <p className="mt-2 text-gray-500">
            Please provide the email address to reset your password
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6 text-left">
            <div>
              <label>Email</label>
              <input
                type="email"
                className="input border-primary mt-2"
                required
              />
            </div>

            <button className="btn-primary">Submit</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;