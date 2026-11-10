import { useAuth } from "../context/AuthContext";
import AccessRestricted from "./AccessRestricted";

const PermissionGate = ({ permission, children, title }) => {
  const { user, loading, error, hasPermission } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-gray-800" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-gray-500">
        Unable to verify your account. Please refresh the page or sign in again.
      </div>
    );
  }

  if (!hasPermission(permission)) {
    return <AccessRestricted title={title} />;
  }

  return children;
};

export default PermissionGate;
