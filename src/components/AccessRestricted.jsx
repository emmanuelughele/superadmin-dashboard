import { LockKeyhole, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

const AccessRestricted = ({ title = "This section is restricted" }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[65vh] flex items-center justify-center p-6">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
          <LockKeyhole size={34} className="text-amber-600" />
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
          Restricted access
        </p>

        <h2 className="mb-3 text-2xl font-semibold text-gray-900">
          {title}
        </h2>

        <p className="mb-6 text-sm leading-6 text-gray-500">
          Your administrator account does not currently have permission to
          access this section. Please contact your Superadmin if you need access.
        </p>

        <div className="mb-7 flex items-center justify-center gap-2 text-sm text-gray-500">
          <ShieldCheck size={17} />
          <span>Your account is still active and secure.</span>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="rounded-lg bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-700"
        >
          Return to dashboard
        </button>
      </div>
    </div>
  );
};

export default AccessRestricted;
