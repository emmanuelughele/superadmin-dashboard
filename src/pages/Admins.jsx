import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  ShieldCheck,
  X,
  RefreshCw,
  Users,
  Pencil,
} from "lucide-react";
import api from "../services/api";

const PERMISSION_GROUPS = [
  {
    label: "Services",
    permissions: [
      { value: "services.manage", label: "Manage services" },
    ],
  },
  {
    label: "Pricing & Offers",
    permissions: [
      { value: "pricing.manage", label: "Manage pricing" },
      {
        value: "installment_plans.manage",
        label: "Manage installment plans",
      },
      {
        value: "discount_codes.manage",
        label: "Manage discount codes",
      },
    ],
  },
  {
    label: "Bookings & Consultations",
    permissions: [
      { value: "bookings.view", label: "View bookings" },
      { value: "bookings.manage", label: "Manage bookings" },
      { value: "consultations.view", label: "View consultations" },
      {
        value: "consultations.manage",
        label: "Manage consultations",
      },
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
    label: "Content Management",
    permissions: [
      {
        value: "testimonials.manage",
        label: "Manage testimonials",
      },
      { value: "blog.manage", label: "Manage blog posts" },
      {
        value: "blog_categories.manage",
        label: "Manage blog categories",
      },
      { value: "cms.manage", label: "Manage CMS" },
    ],
  },
  {
    label: "User Management",
    permissions: [
      { value: "users.manage", label: "Manage users" },
      {
        value: "contact_submissions.manage",
        label: "Manage contact submissions",
      },
    ],
  },
  {
    label: "Reports",
    permissions: [
      { value: "reports.view", label: "View reports" },
    ],
  },
];

const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((permission) => permission.value),
);

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString();
};

const Admins = () => {
  const [showForm, setShowForm] = useState(false);
  const [admins, setAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [listError, setListError] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    permissions: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingAdminId, setUpdatingAdminId] = useState(null);

  const [editingAdmin, setEditingAdmin] = useState(null);
  const [editPermissions, setEditPermissions] = useState([]);
  const [savingPermissions, setSavingPermissions] = useState(false);

  const fetchAdmins = useCallback(async () => {
    try {
      setLoadingAdmins(true);
      setListError("");

      const response = await api.get("/admin/users");
      const result = response.data?.data;

      if (!Array.isArray(result)) {
        throw new Error("Unexpected response from the server.");
      }

      setAdmins(result);
    } catch (err) {
      setListError(
        err.response?.data?.error?.message ||
          err.message ||
          "Unable to load administrators.",
      );
    } finally {
      setLoadingAdmins(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const toggleFormPermission = (permission) => {
    setForm((current) => ({
      ...current,
      permissions: current.permissions.includes(permission)
        ? current.permissions.filter((item) => item !== permission)
        : [...current.permissions, permission],
    }));
  };

  const toggleEditPermission = (permission) => {
    setEditPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission],
    );
  };

  const resetForm = () => {
    setForm({
      full_name: "",
      email: "",
      phone: "",
      password: "",
      permissions: [],
    });

    setError("");
  };

  const openPermissionEditor = (admin) => {
    const currentPermissions = Array.isArray(admin.permissions)
      ? admin.permissions.filter((permission) =>
          ALL_PERMISSIONS.includes(permission),
        )
      : [];

    setEditingAdmin(admin);
    setEditPermissions(currentPermissions);
    setError("");
    setSuccess("");
  };

  const handleSavePermissions = async (event) => {
    event.preventDefault();

    if (!editingAdmin) return;

    try {
      setSavingPermissions(true);
      setError("");
      setSuccess("");

      await api.patch(
        `/admin/users/${editingAdmin.id}/permissions`,
        {
          permissions: editPermissions,
        },
      );

      setSuccess(
        `Permissions for ${
          editingAdmin.fullName || editingAdmin.email
        } were updated successfully.`,
      );

      setEditingAdmin(null);
      setEditPermissions([]);

      await fetchAdmins();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "Unable to update administrator permissions. Please try again.",
      );
    } finally {
      setSavingPermissions(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const response = await api.post("/admin/users", {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        ...(form.phone.trim()
          ? { phone: form.phone.trim() }
          : {}),
        permissions: form.permissions,
      });

      const createdAdmin = response.data?.data;

      setSuccess(
        `Administrator ${
          createdAdmin?.fullName || form.full_name
        } was created successfully.`,
      );

      resetForm();
      setShowForm(false);

      await fetchAdmins();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "Unable to create administrator. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (admin) => {
    const nextStatus =
      admin.status === "ACTIVE" ? "DISABLED" : "ACTIVE";

    const action =
      nextStatus === "DISABLED" ? "deactivate" : "reactivate";

    const adminName = admin.fullName || admin.email;

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${adminName}? ${
        nextStatus === "DISABLED"
          ? "This administrator will immediately lose access to the dashboard."
          : "This administrator will regain access to the dashboard."
      }`,
    );

    if (!confirmed) return;

    try {
      setUpdatingAdminId(admin.id);
      setError("");
      setSuccess("");

      await api.patch(`/admin/users/${admin.id}/status`, {
        status: nextStatus,
      });

      setSuccess(
        `Administrator ${adminName} was ${
          nextStatus === "DISABLED"
            ? "deactivated"
            : "reactivated"
        } successfully.`,
      );

      await fetchAdmins();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          `Unable to ${action} administrator. Please try again.`,
      );
    } finally {
      setUpdatingAdminId(null);
    }
  };

  const renderPermissionGroups = (
    selectedPermissions,
    onToggle,
    disabled = false,
  ) =>
    PERMISSION_GROUPS.map((group) => (
      <div
        key={group.label}
        className="rounded-lg border border-gray-200 p-4"
      >
        <h5 className="mb-3 text-sm font-medium">
          {group.label}
        </h5>

        <div className="space-y-3">
          {group.permissions.map((permission) => (
            <label
              key={permission.value}
              className={`flex items-center gap-3 text-sm text-gray-700 ${
                disabled
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer"
              }`}
            >
              <input
                type="checkbox"
                checked={selectedPermissions.includes(
                  permission.value,
                )}
                onChange={() => onToggle(permission.value)}
                disabled={disabled}
                className="h-4 w-4 accent-current"
              />

              {permission.label}
            </label>
          ))}
        </div>
      </div>
    ));

  return (
    <div className="w-full p-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 text-left sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold">
            Admin Management
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage platform administrators and their access.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={fetchAdmins}
            disabled={loadingAdmins}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 px-5 py-3 text-gray-700 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loadingAdmins ? "animate-spin" : ""}
            />

            Refresh
          </button>

          {!showForm && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setSuccess("");
                setShowForm(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-white"
            >
              <Plus size={18} />
              Add Administrator
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-8 max-w-3xl rounded-xl border border-gray-200 bg-white p-6"
        >
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">
                New Administrator
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                The new administrator must change their password
                after signing in.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              aria-label="Close form"
              className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="full_name"
                className="mb-1 block text-sm text-gray-600"
              >
                Full Name *
              </label>

              <input
                id="full_name"
                name="full_name"
                value={form.full_name}
                onChange={updateField}
                className="input mt-1 w-full"
                placeholder="Enter full name"
                maxLength={200}
                required
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm text-gray-600"
              >
                Email Address *
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={updateField}
                className="input mt-1 w-full"
                placeholder="admin@example.com"
                maxLength={254}
                required
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1 block text-sm text-gray-600"
              >
                Phone Number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={updateField}
                className="input mt-1 w-full"
                placeholder="Enter phone number"
                maxLength={32}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-sm text-gray-600"
              >
                Temporary Password *
              </label>

              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={updateField}
                className="input mt-1 w-full"
                placeholder="At least 8 characters"
                minLength={8}
                maxLength={200}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <div className="mt-8">
            <h4 className="font-semibold">
              Access Permissions
            </h4>

            <p className="mt-1 text-sm text-gray-500">
              Choose the permissions this administrator should have.
            </p>

            <div className="mt-4 space-y-5">
              {renderPermissionGroups(
                form.permissions,
                toggleFormPermission,
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              disabled={loading}
              className="rounded-full border border-gray-300 px-6 py-3 text-gray-700 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ShieldCheck size={18} />

              {loading
                ? "Creating..."
                : "Create Administrator"}
            </button>
          </div>
        </form>
      )}

      {editingAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !savingPermissions
            ) {
              setEditingAdmin(null);
            }
          }}
        >
          <form
            onSubmit={handleSavePermissions}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-permissions-title"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h3
                  id="edit-permissions-title"
                  className="text-lg font-semibold"
                >
                  Edit Administrator Permissions
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {editingAdmin.fullName || editingAdmin.email}
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  Select the access this administrator should have.
                  Unchecked permissions will be removed.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingAdmin(null)}
                disabled={savingPermissions}
                aria-label="Close permissions editor"
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5">
              {renderPermissionGroups(
                editPermissions,
                toggleEditPermission,
                savingPermissions,
              )}
            </div>

            <div className="mt-8 flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setEditingAdmin(null)}
                disabled={savingPermissions}
                className="rounded-full border border-gray-300 px-6 py-3 text-gray-700 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingPermissions}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ShieldCheck size={18} />

                {savingPermissions
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <div>
            <h3 className="font-semibold">
              Administrators
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {loadingAdmins
                ? "Loading administrators..."
                : `${admins.length} administrator${
                    admins.length === 1 ? "" : "s"
                  } found`}
            </p>
          </div>

          <Users size={22} className="text-gray-400" />
        </div>

        {loadingAdmins ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading administrators...
          </div>
        ) : listError ? (
          <div className="p-6 text-sm text-red-600">
            <p>{listError}</p>

            <button
              type="button"
              onClick={fetchAdmins}
              className="mt-3 font-medium underline"
            >
              Try again
            </button>
          </div>
        ) : admins.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium">
              No administrators found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Create an administrator to see them listed here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">
                    Name
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Email
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Role
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Status
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Date Created
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {admins.map((admin) => (
                  <tr
                    key={admin.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {admin.fullName || "Unnamed"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {admin.email}
                    </td>

                    <td className="px-5 py-4 capitalize text-gray-600">
                      {String(admin.role || "").replaceAll(
                        "_",
                        " ",
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          admin.status === "ACTIVE"
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {admin.status || "Unknown"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(admin.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openPermissionEditor(admin)
                          }
                          disabled={
                            updatingAdminId !== null ||
                            savingPermissions
                          }
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-blue-200 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Pencil size={13} />
                          Edit Permissions
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(admin)
                          }
                          disabled={
                            updatingAdminId !== null ||
                            savingPermissions
                          }
                          className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            admin.status === "ACTIVE"
                              ? "border border-red-200 text-red-600 hover:bg-red-50"
                              : "border border-green-200 text-green-700 hover:bg-green-50"
                          }`}
                        >
                          {updatingAdminId === admin.id
                            ? "Updating..."
                            : admin.status === "ACTIVE"
                              ? "Deactivate"
                              : "Reactivate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admins;