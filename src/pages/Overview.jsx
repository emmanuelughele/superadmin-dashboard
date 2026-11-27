import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import StatsCard from "../components/StatsCard";
import api from "../services/api";

const Overview = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();
  useEffect(() => {
    let cancelled = false;

    const fetchOverview = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/admin/dashboard/overview");

        if (!cancelled) {
          setOverview(response.data?.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.error?.message ||
              "Unable to load dashboard statistics."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOverview();

    return () => {
      cancelled = true;
    };
  }, []);

  const formatCount = (value) =>
    typeof value === "number"
      ? value.toLocaleString()
      : "—";

  const stats = [
    {
      title: "Total Bookings",
      value: formatCount(overview?.bookings?.total),
    },
    {
      title: "Pending Bookings",
      value: formatCount(overview?.bookings?.pending),
    },
    {
      title: "Total Revenue",
      value: overview?.revenue?.available
        ? `${overview.revenue.currency || ""} ${formatCount(
            overview.revenue.total
          )}`.trim()
        : "—",
    },
    {
      title: "Active Users",
      value: formatCount(overview?.users?.active),
    },
    {
      title: "Active Discounts",
      value: formatCount(overview?.discounts?.active),
    },
  ];

  return (
    <div>
      <h2 className="text-2xl font-semibold">
        {user?.fullName?.trim() ? `Welcome back, ${user.fullName.trim()}` : "Welcome back"}
      </h2>

      <p className="mb-6 text-gray-500">
        Here's what's happening today
      </p>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <StatsCard
            key={stat.title}
            title={stat.title}
            value={loading ? "..." : stat.value}
          />
        ))}
      </div>

      <div className="mt-6 rounded-lg bg-white p-6">
        <h3 className="text-lg font-semibold">
          Yearly Revenue
        </h3>

        <div className="mt-4 flex h-[220px] items-center justify-center rounded-lg border border-dashed border-gray-200 text-center text-sm text-gray-500">
          Revenue data will appear here when the bookings and
          payments backend is available.
        </div>
      </div>

      <div className="mt-6 rounded-lg bg-white p-6">
        <h3 className="text-lg font-semibold">
          Additional Statistics
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">
              Total Registered Users
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {loading
                ? "..."
                : formatCount(overview?.users?.total)}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">
              Active Services
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {loading
                ? "..."
                : formatCount(overview?.services?.active)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;

