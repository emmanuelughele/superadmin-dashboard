import { useNavigate } from "react-router-dom";

const OTPVerification = () => {
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/reset-password");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EDE6E6] px-4">
      <div className="w-full max-w-[520px] text-center">

        <div className="mb-6 flex justify-center">
          <img src="/Logo.svg" className="h-10" />
        </div>

        <div className="auth-card">
          <h2 className="text-2xl font-semibold">OTP Verification</h2>

          <p className="mt-2 text-gray-500">
            Enter the 6-digit code sent to your email
          </p>

          <form onSubmit={handleSubmit} className="mt-8">

            <div className="flex justify-between gap-3">
              {[...Array(6)].map((_, i) => (
                <input
                  key={i}
                  maxLength="1"
                  className="h-12 w-12 text-center border border-primary rounded-md"
                />
              ))}
            </div>

            <p className="mt-6 text-sm text-gray-500">
              Didn’t get a code? <span className="font-medium">Resend</span>
            </p>

            <button className="btn-primary mt-6">Submit</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;