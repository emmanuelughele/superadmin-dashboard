
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, MapPin } from "lucide-react";
import api from "../services/api";

const COUNTRIES = [
  { value: "", label: "All countries" },
  { value: "NG", label: "Nigeria" },
  { value: "UK", label: "United Kingdom" },
  { value: "USA", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "AU", label: "Australia" },
];

const getErrorMessage = (err, fallback) =>
  err.response?.data?.error?.message ||
  err.response?.data?.message ||
  err.message ||
  fallback;

const CountryServices = () => {
  const [country, setCountry] = useState("");
  const [status, setStatus] = useState("");
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 100,
    total: 0,
  });

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page: 1, limit: 100 };

      if (country) params.serviceCountryCode = country;
      if (status) params.status = status;

      const response = await api.get("/admin/services", { params });
      const result = response.data?.data;

      setServices(Array.isArray(result?.items) ? result.items : []);
      setPagination(
        result?.pagination || { page: 1, limit: 100, total: 0 }
      );
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load country services."));
    } finally {
      setLoading(false);
    }
  }, [country, status]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const toggleServiceStatus = async (service) => {
    const nextStatus =
      service.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    setUpdatingId(service.id);
    setError("");
    setNotice("");

    try {
      await api.patch(`/admin/services/${service.id}`, {
        status: nextStatus,
      });

      setServices((current) =>
        current.map((item) =>
          item.id === service.id
            ? { ...item, status: nextStatus }
            : item
        )
      );

      setNotice(
        `${service.name} is now ${
          nextStatus === "ACTIVE" ? "active and visible" : "inactive and hidden"
        } on the public website.`
      );
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update service visibility.")
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="w-full p-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold">
            Pricing Settings - Country Services
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage service availability and control which services appear
            on the public website.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchServices}
          disabled={loading || updatingId !== null}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 px-5 py-3 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
          <button
            type="button"
            onClick={fetchServices}
            className="ml-2 font-medium underline"
          >
            Try again
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {notice}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <select
          aria-label="Filter services by country"
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          className="input sm:max-w-xs"
        >
          {COUNTRIES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter services by status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="input sm:max-w-xs"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Matching Services</p>
          <p className="mt-2 text-2xl font-semibold">
            {loading ? "..." : pagination.total}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Active on This Page</p>
          <p className="mt-2 text-2xl font-semibold">
            {loading
              ? "..."
              : services.filter((item) => item.status === "ACTIVE").length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Inactive on This Page</p>
          <p className="mt-2 text-2xl font-semibold">
            {loading
              ? "..."
              : services.filter((item) => item.status === "INACTIVE").length}
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="px-5 py-4 font-medium">Service</th>
              <th className="px-5 py-4 font-medium">Country</th>
              <th className="px-5 py-4 font-medium">Base Price (USD)</th>
              <th className="px-5 py-4 font-medium">Availability</th>
              <th className="px-5 py-4 font-medium">Visibility</th>
              <th className="px-5 py-4 font-medium">Created</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-10 text-center text-gray-500">
                  Loading services...
                </td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-10 text-center">
                  <MapPin className="mx-auto mb-3 text-gray-400" size={28} />
                  <p className="font-medium">No matching services</p>
                  <p className="mt-1 text-sm text-gray-500">
                    Try another country or status filter.
                  </p>
                </td>
              </tr>
            ) : (
              services.map((service) => (
                <tr key={service.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-800">
                      {service.name}
                    </p>
                    <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                      {service.description}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {COUNTRIES.find(
                      (item) => item.value === service.serviceCountryCode
                    )?.label || "All countries"}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {new Intl.NumberFormat("en", {
                      style: "currency",
                      currency: "USD",
                    }).format(Number(service.basePriceUsd) / 100)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        service.status === "ACTIVE"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {service.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => toggleServiceStatus(service)}
                      disabled={updatingId !== null}
                      className={`rounded-full px-4 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        service.status === "ACTIVE"
                          ? "border border-red-200 text-red-600 hover:bg-red-50"
                          : "bg-green-600 text-white hover:bg-green-700"
                      }`}
                    >
                      {updatingId === service.id
                        ? "Updating..."
                        : service.status === "ACTIVE"
                          ? "Deactivate"
                          : "Activate"}
                    </button>
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {service.createdAt
                      ? new Date(service.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm text-gray-500">
        Showing {services.length} of {pagination.total} matching services.
        This page currently displays up to 100 results.
      </p>
    </div>
  );
};

export default CountryServices;
