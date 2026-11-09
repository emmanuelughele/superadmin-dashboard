
import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Search, X, Pencil } from "lucide-react";
import api from "../services/api";

const emptyForm = {
  code: "",
  discountType: "PERCENTAGE",
  percent: "10",
  amountUsd: "",
  appliesTo: "ALL",
  serviceIds: [],
  usageLimit: "",
  startsAt: "",
  expiresAt: "",
  status: "ACTIVE",
};

const formatDate = (value) => {
  if (!value) return "No expiry";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Invalid date"
    : date.toLocaleDateString();
};

const formatValue = (item) => {
  if (item.discountType === "PERCENTAGE") {
    return `${Number(item.percentBps || 0) / 100}%`;
  }

  const amount = Number(item.amountUsd || 0) / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

const DiscountCodes = () => {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadDiscounts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;

      const response = await api.get("/admin/discount-codes", { params });
      const result = response.data?.data;

      const items = Array.isArray(result)
        ? result
        : result?.items || [];

      setDiscounts(items);
      setPagination({
        page: result?.pagination?.page || result?.page || page,
        limit: result?.pagination?.limit || result?.limit || 20,
        total: result?.pagination?.total || result?.total || items.length,
      });
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.message ||
          "Could not load discount codes. Check that the backend endpoint is available.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadDiscounts();
  }, [loadDiscounts]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      code: item.code || "",
      discountType: item.discountType || "PERCENTAGE",
      percent: String(Number(item.percentBps || 1000) / 100),
      amountUsd:
        item.amountUsd == null ? "" : String(Number(item.amountUsd) / 100),
      appliesTo: item.appliesTo || "ALL",
      serviceIds: item.serviceIds || [],
      usageLimit: item.usageLimit ?? "",
      startsAt: item.startsAt
        ? new Date(item.startsAt).toISOString().slice(0, 16)
        : "",
      expiresAt: item.expiresAt
        ? new Date(item.expiresAt).toISOString().slice(0, 16)
        : "",
      status: item.status || "ACTIVE",
    });
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      code: form.code.trim().toUpperCase(),
      discountType: form.discountType,
      appliesTo: form.appliesTo,
      status: form.status,
      usageLimit:
        form.usageLimit === "" ? null : Number(form.usageLimit),
      startsAt: form.startsAt
        ? new Date(form.startsAt).toISOString()
        : null,
      expiresAt: form.expiresAt
        ? new Date(form.expiresAt).toISOString()
        : null,
    };

    if (form.appliesTo === "SPECIFIC") {
      payload.serviceIds = form.serviceIds;
    }

    if (form.discountType === "PERCENTAGE") {
      payload.percentBps = Math.round(Number(form.percent) * 100);
      payload.capUsd = null;
      payload.capPrices = {};
    } else {
      payload.amountUsd = Math.round(Number(form.amountUsd) * 100);
      payload.amountPrices = {};
      payload.percentBps = null;
    }

    try {
      if (editing) {
        // The backend freezes most fields after a code has been redeemed.
        await api.patch(`/admin/discount-codes/${editing.id}`, payload);
        setNotice("Discount code updated.");
      } else {
        await api.post("/admin/discount-codes", payload);
        setNotice("Discount code created.");
      }

      setModalOpen(false);
      setEditing(null);
      setForm(emptyForm);
      await loadDiscounts();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.message ||
          "Could not save the discount code.",
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item) => {
    const nextStatus = item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    setError("");
    setNotice("");

    try {
      await api.patch(`/admin/discount-codes/${item.id}`, {
        status: nextStatus,
      });
      setNotice(`${item.code} is now ${nextStatus.toLowerCase()}.`);
      await loadDiscounts();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.message ||
          "Could not update the discount status.",
      );
    }
  };

  const filteredDiscounts = discounts.filter((item) =>
    [item.code, item.discountType, item.appliesTo]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const totalPages = Math.max(
    1,
    Math.ceil(pagination.total / pagination.limit),
  );

  return (
    <div className="w-full p-4 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">
            Pricing Settings - Discount Codes
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Create and manage promotional discounts for services.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-white"
        >
          <Plus size={18} />
          Create Discount
        </button>
      </div>

      {error && (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex items-center gap-2 rounded-lg border bg-white px-3">
          <Search size={18} className="text-gray-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search discount codes"
            className="w-full py-3 text-sm outline-none sm:w-64"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          className="rounded-lg border bg-white px-3 py-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        <button
          onClick={loadDiscounts}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border bg-white px-4 py-3 text-sm disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Discount Type</th>
              <th className="p-4">Value</th>
              <th className="p-4">Applies To</th>
              <th className="p-4">Usage Limit</th>
              <th className="p-4">Expiry</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="p-10 text-center text-gray-500">
                  Loading discount codes...
                </td>
              </tr>
            ) : filteredDiscounts.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-10 text-center text-gray-500">
                  No discount codes found.
                </td>
              </tr>
            ) : (
              filteredDiscounts.map((item) => (
                <tr key={item.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-semibold">{item.code}</td>
                  <td className="p-4">
                    {item.discountType === "PERCENTAGE"
                      ? "Percentage"
                      : "Fixed amount"}
                  </td>
                  <td className="p-4">{formatValue(item)}</td>
                  <td className="p-4">
                    {item.appliesTo === "ALL"
                      ? "All services"
                      : "Selected services"}
                  </td>
                  <td className="p-4">{item.usageLimit ?? "Unlimited"}</td>
                  <td className="p-4">{formatDate(item.expiresAt)}</td>
                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        item.status === "ACTIVE"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => openEdit(item)}
                        title="Edit discount"
                        className="text-gray-600 hover:text-black"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => toggleStatus(item)}
                        className="whitespace-nowrap text-xs font-medium text-primary"
                      >
                        {item.status === "ACTIVE" ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <span>{pagination.total} discount code(s)</span>
        <div className="flex items-center gap-3">
          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border px-3 py-2 disabled:opacity-40"
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border px-3 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-semibold">
                {editing ? "Edit Discount Code" : "Create Discount Code"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 hover:bg-gray-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={submitForm} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm">
                  Code
                  <input
                    name="code"
                    value={form.code}
                    onChange={updateField}
                    required
                    maxLength={100}
                    disabled={Boolean(editing)}
                    placeholder="e.g. STUDY10"
                    className="mt-1 w-full rounded-lg border p-3 disabled:bg-gray-100"
                  />
                </label>

                <label className="text-sm">
                  Discount type
                  <select
                    name="discountType"
                    value={form.discountType}
                    onChange={updateField}
                    disabled={Boolean(editing)}
                    className="mt-1 w-full rounded-lg border p-3 disabled:bg-gray-100"
                  >
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED">Fixed amount (USD)</option>
                  </select>
                </label>

                {form.discountType === "PERCENTAGE" ? (
                  <label className="text-sm">
                    Percentage (%)
                    <input
                      name="percent"
                      type="number"
                      min="0.01"
                      max="100"
                      step="0.01"
                      value={form.percent}
                      onChange={updateField}
                      required
                      disabled={Boolean(editing)}
                      className="mt-1 w-full rounded-lg border p-3 disabled:bg-gray-100"
                    />
                  </label>
                ) : (
                  <label className="text-sm">
                    Amount (USD)
                    <input
                      name="amountUsd"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.amountUsd}
                      onChange={updateField}
                      required
                      disabled={Boolean(editing)}
                      className="mt-1 w-full rounded-lg border p-3 disabled:bg-gray-100"
                    />
                  </label>
                )}

                <label className="text-sm">
                  Applies to
                  <select
                    name="appliesTo"
                    value={form.appliesTo}
                    onChange={updateField}
                    disabled={Boolean(editing)}
                    className="mt-1 w-full rounded-lg border p-3 disabled:bg-gray-100"
                  >
                    <option value="ALL">All services</option>
                    <option value="SPECIFIC">Selected services</option>
                  </select>
                </label>

                <label className="text-sm">
                  Usage limit
                  <input
                    name="usageLimit"
                    type="number"
                    min="1"
                    value={form.usageLimit}
                    onChange={updateField}
                    placeholder="Leave empty for unlimited"
                    className="mt-1 w-full rounded-lg border p-3"
                  />
                </label>

                <label className="text-sm">
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={updateField}
                    className="mt-1 w-full rounded-lg border p-3"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </label>

                <label className="text-sm">
                  Start date
                  <input
                    name="startsAt"
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={updateField}
                    className="mt-1 w-full rounded-lg border p-3"
                  />
                </label>

                <label className="text-sm">
                  Expiry date
                  <input
                    name="expiresAt"
                    type="datetime-local"
                    value={form.expiresAt}
                    onChange={updateField}
                    className="mt-1 w-full rounded-lg border p-3"
                  />
                </label>
              </div>

              {form.appliesTo === "SPECIFIC" && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  This discount requires service IDs. The current form does not
                  load the service selector yet, so choose All services unless
                  you have added a service selector.
                </p>
              )}

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border px-5 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-primary px-6 py-2 text-white disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Create Discount"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscountCodes;
