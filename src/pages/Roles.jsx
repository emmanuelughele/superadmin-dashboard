import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  RefreshCw,
  Search,
  Save,
  Check,
  Users,
} from "lucide-react";
import api from "../services/api";

const PERMISSION_GROUPS = [
  {
    label: "Services and Pricing",
    permissions: [
      { value: "services.manage", label: "Manage services" },
      { value: "pricing.manage", label: "Manage pricing" },
      { value: "installment_plans.manage", label: "Manage installment plans" },
      { value: "discount_codes.manage", label: "Manage discount codes" },
    ],
  },
  {
    label: "Bookings and Consultations",
    permissions: [
      { value: "bookings.view", label: "View bookings" },
      { value: "bookings.manage", label: "Manage bookings" },
      { value: "consultations.view", label: "View consultations" },
      { value: "consultations.manage", label: "Manage consultations" },
    ],
  },
  {
    label: "Payments",
    permissions: [
      { value: "payments.view", label: "View payments" },
      { value: "payments.manage", label: "Manage payments" },
      { value: "refunds.manage", label: "Manage refunds" },
    ],
  },
  {
    label: "Content and Website",
    permissions: [
      { value: "blog.manage", label: "Manage blog posts" },
      { value: "blog_categories.manage", label: "Manage blog categories" },
      { value: "cms.manage", label: "Manage website content" },
      { value: "contact_submissions.manage", label: "Manage contact submissions" },
    ],
  },
  {
    label: "Administration and Reports",
    permissions: [
      { value: "users.manage", label: "Manage users" },
      { value: "reports.view", label: "View reports" },
    ],
  },
];

const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((permission) => permission.value)
);

const Roles = () => {
  const [admins, setAdmins] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedAdmin = admins.find((admin) => admin.id === selectedId);

  const fetchAdmins = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users");
      const data = response.data?.data;

      if (!Array.isArray(data)) {
        throw new Error("Unexpected response from the server.");
      }

      setAdmins(data);

      setSelectedId((currentId) => {
        if (data.some((admin) => admin.id === currentId)) return currentId;
        return data[0]?.id || "";
      });
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.message ||
          "Unable to load administrators."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  useEffect(() => {
    setPermissions(
      Array.isArray(selectedAdmin?.permissions)
        ? selectedAdmin.permissions.filter((permission) =>
            ALL_PERMISSIONS.includes(permission)
          )
        : []
    );
    setSuccess("");
  }, [selectedId, selectedAdmin?.permissions]);

  const togglePermission = (permission) => {
    setPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission]
    );
    setSuccess("");
  };

  const toggleGroup = (group) => {
    const values = group.permissions.map((permission) => permission.value);
    const allSelected = values.every((value) => permissions.includes(value));

    setPermissions((current) =>
      allSelected
        ? current.filter((value) => !values.includes(value))
        : [...new Set([...current, ...values])]
    );
    setSuccess("");
  };

  const savePermissions = async () => {
    if (!selectedAdmin) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/admin/users/${selectedAdmin.id}/permissions`,
        { permissions }
      );

      const updatedAdmin = response.data?.data;

      setAdmins((current) =>
        current.map((admin) =>
          admin.id === selectedAdmin.id
            ? { ...admin, ...(updatedAdmin || {}), permissions: [...permissions] }
            : admin
        )
      );

      setSuccess("Permissions saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "Unable to save permissions. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredAdmins = admins.filter((admin) => {
    const query = search.toLowerCase();
    return (
      (admin.fullName || "").toLowerCase().includes(query) ||
      (admin.email || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="w-full p-6 text-left md:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold">Role Management</h2>
          <p className="mt-1 text-sm text-gray-500">
            Control what each administrator can access.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdmins}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 px-5 py-3 text-sm text-gray-700 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="mt-6 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <Check size={17} />
          {success}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-200 p-5">
            <div className="flex items-center gap-2">
              <Users size={19} className="text-gray-500" />
              <h3 className="font-semibold">Administrators</h3>
              <span className="ml-auto rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                {admins.length}
              </span>
            </div>

            <div className="relative mt-4">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search administrators"
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-gray-400"
              />
            </div>
          </div>

          {loading ? (
            <p className="p-6 text-sm text-gray-500">Loading administrators...</p>
          ) : filteredAdmins.length === 0 ? (
            <div className="p-6 text-sm text-gray-500">
              {admins.length === 0
                ? "No administrators found. Add an administrator first."
                : "No matching administrators."}
            </div>
          ) : (
            <div className="max-h-[620px] overflow-y-auto p-2">
              {filteredAdmins.map((admin) => (
                <button
                  type="button"
                  key={admin.id}
                  onClick={() => setSelectedId(admin.id)}
                  className={`mb-1 w-full rounded-lg p-3 text-left transition ${
                    selectedId === admin.id
                      ? "bg-gray-100 ring-1 ring-gray-200"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <span className="block font-medium text-gray-800">
                    {admin.fullName || "Unnamed administrator"}
                  </span>
                  <span className="mt-1 block break-all text-xs text-gray-500">
                    {admin.email}
                  </span>
                  <span className="mt-2 inline-block rounded-full bg-white px-2.5 py-1 text-xs capitalize text-gray-600">
                    {admin.role || "admin"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="min-w-0 rounded-xl border border-gray-200 bg-white">
          {!selectedAdmin ? (
            <div className="flex min-h-72 flex-col items-center justify-center p-8 text-center">
              <ShieldCheck size={36} className="text-gray-300" />
              <h3 className="mt-4 font-semibold">Select an administrator</h3>
              <p className="mt-1 text-sm text-gray-500">
                Choose an administrator to view and manage their permissions.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-semibold">
                    {selectedAdmin.fullName || "Administrator permissions"}
                  </h3>
                  <p className="mt-1 break-all text-sm text-gray-500">
                    {selectedAdmin.email}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    {permissions.length} of {ALL_PERMISSIONS.length} permissions selected
                  </p>
                </div>

                <button
                  type="button"
                  onClick={savePermissions}
                  disabled={saving || loading}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save permissions"}
                </button>
              </div>

              <div className="space-y-5 p-5">
                {PERMISSION_GROUPS.map((group) => {
                  const selectedCount = group.permissions.filter((permission) =>
                    permissions.includes(permission.value)
                  ).length;

                  return (
                    <div key={group.label} className="rounded-xl border border-gray-200">
                      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
                        <div>
                          <h4 className="text-sm font-semibold">{group.label}</h4>
                          <p className="mt-1 text-xs text-gray-500">
                            {selectedCount} of {group.permissions.length} selected
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleGroup(group)}
                          className="text-xs font-medium text-gray-600 underline underline-offset-4"
                        >
                          {selectedCount === group.permissions.length
                            ? "Clear group"
                            : "Select all"}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-2">
                        {group.permissions.map((permission) => (
                          <label
                            key={permission.value}
                            className="flex cursor-pointer items-start gap-3 rounded-lg p-3 hover:bg-gray-50"
                          >
                            <input
                              type="checkbox"
                              checked={permissions.includes(permission.value)}
                              onChange={() => togglePermission(permission.value)}
                              className="mt-0.5 h-4 w-4 accent-current"
                            />
                            <span>
                              <span className="block text-sm text-gray-800">
                                {permission.label}
                              </span>
                              <span className="mt-1 block break-all text-xs text-gray-400">
                                {permission.value}
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-gray-200 p-5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => setPermissions(selectedAdmin.permissions || [])}
                  className="text-sm text-gray-500 underline underline-offset-4"
                >
                  Reset changes
                </button>
                <button
                  type="button"
                  onClick={savePermissions}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm text-white disabled:opacity-50"
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save permissions"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default Roles;
