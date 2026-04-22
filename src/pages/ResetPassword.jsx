import { useNavigate } from "react-router-dom";
import { useState } from "react";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EDE6E6] px-4">
      <div className="w-full max-w-[520px] text-center">

        <div className="mb-6 flex justify-center">
          <img src="/Logo.svg" className="h-10" />
        </div>

        <div className="auth-card">
          <h2 className="text-2xl font-semibold">Create New Password</h2>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6 text-left">

            <div>
              <label>New Password</label>
              <input
                type={show ? "text" : "password"}
                className="input border-primary mt-2"
              />
            </div>

            <div>
              <label>Confirm Password</label>
              <input
                type={show ? "text" : "password"}
                className="input border-primary mt-2"
              />
            </div>

            <button className="btn-primary">
              Reset Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;