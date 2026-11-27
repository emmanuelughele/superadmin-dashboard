import { Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Topbar = ({ onMenuClick }) => {
  const { user } = useAuth();

  const initials = (user?.fullName || "Admin")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex items-center gap-3 bg-white px-4 py-3 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="shrink-0 rounded-md p-2 hover:bg-gray-100 lg:hidden"
      >
        <Menu size={22} />
      </button>

      <input
        type="search"
        placeholder="Search"
        aria-label="Search dashboard"
        className="w-full max-w-[300px] min-w-0 rounded-md border px-3 py-2 text-sm outline-none focus:border-gray-400"
      />

      <div className="ml-auto flex shrink-0 items-center gap-3">
        <span className="hidden text-sm font-medium text-gray-700 sm:block">
          {user?.fullName || "Administrator"}
        </span>

        {user?.profilePicUrl ? (
          <img
            src={user.profilePicUrl}
            alt={user.fullName || "Administrator"}
            className="h-10 w-10 rounded-full border object-cover"
          />
        ) : (
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-800 text-sm font-semibold text-white"
            aria-label="Administrator avatar"
          >
            {initials}
          </div>
        )}
      </div>
    </header>
  );
};

export default Topbar;
