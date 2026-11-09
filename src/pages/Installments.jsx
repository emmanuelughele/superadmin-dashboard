
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

const ENDPOINT = "/admin/installment-plans";

const initialForm = {
  name: "",
  description: "",
  installmentCount: "3",
  depositType: "PERCENTAGE",
  depositPercent: "20",
  depositAmountUsd: "",
  appliesTo: "ALL",
  status: "ACTIVE",
};

const getPlans = (responseData) => {
  const data = responseData?.data ?? responseData;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.plans)) return data.plans;

  return [];
};

const Installments = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(ENDPOINT, {
        params: { page: 1, limit: 100 },
      });

      setPlans(getPlans(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load installment plans. Check your access and try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const closeModal = () => {
    if (saving) return;

    setShowCreateModal(false);
    setForm(initialForm);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const count = Number(form.installmentCount);

    if (!Number.isInteger(count) || count < 2 || count > 24) {
      setError("Installment count must be between 2 and 24.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      installmentCount: count,
      status: form.status,
      appliesTo: form.appliesTo,
      ...(form.depositType === "PERCENTAGE"
        ? {
            depositType: "PERCENTAGE",
            depositPercentBps: Math.round(
              Number(form.depositPercent) * 100
            ),
            depositAmountUsd: null,
          }
        : {
            depositType: "FIXED",
            depositAmountUsd: form.depositAmountUsd.trim(),
            depositPercentBps: null,
          }),
    };

    if (form.depositType === "PERCENTAGE") {
      const percent = Number(form.depositPercent);

      if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
        setError("Deposit percentage must be greater than 0 and at most 100.");
        return;
      }
    }

    if (form.depositType === "FIXED") {
      if (!/^[1-9]\d*$/.test(form.depositAmountUsd.trim())) {
        setError(
          "Enter the fixed deposit as a positive whole number in USD minor units (cents)."
        );
        return;
      }
    }

    setSaving(true);

    try {
      await api.post(ENDPOINT, payload);

      setShowCreateModal(false);
      setForm(initialForm);
      setSuccess("Installment plan created successfully.");

      await fetchPlans();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create the installment plan. Check the form and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleDateString();
  };

  return (
    <div className="w-full p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 text-left sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">
            Pricing Settings - Installment Plans
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Installment Plan Configuration
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowCreateModal(true);
          }}
          className="rounded-full bg-primary px-6 py-3 text-white transition hover:opacity-90"
        >
          Create Installment Plan
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-left text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="font-semibold"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-left text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="mt-20 text-center text-sm text-gray-500">
          Loading installment plans...
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && plans.length === 0 && (
        <div className="mt-20 flex flex-col items-center text-center">
          <img
            src="/installment-icon.png"
            alt="Installment plans illustration"
            className="mb-6 h-auto w-40"
          />

          <h3 className="text-lg font-semibold">
            No Installment Plans Yet
          </h3>

          <p className="mt-2 max-w-md text-sm text-gray-500">
            Installment plans allow you to split service payments into
            multiple stages for clients.
          </p>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="mt-6 rounded-full bg-primary px-6 py-3 text-white transition hover:opacity-90"
          >
            Create Your First Plan
          </button>
        </div>
      )}

      {/* Plans list */}
      {!loading && plans.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Plan Name</th>
                <th className="px-5 py-4 font-medium">Installments</th>
                <th className="px-5 py-4 font-medium">Deposit</th>
                <th className="px-5 py-4 font-medium">Applies To</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Created</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {plans.map((plan) => (
                <tr key={plan.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-900">
                      {plan.name}
                    </p>
                    {plan.description && (
                      <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                        {plan.description}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    {plan.installmentCount ?? "—"}
                  </td>

                  <td className="px-5 py-4">
                    {plan.depositType === "PERCENTAGE"
                      ? `${((plan.depositPercentBps ?? 0) / 100).toFixed(2)}%`
                      : plan.depositType === "FIXED"
                        ? "Fixed amount"
                        : "—"}
                  </td>

                  <td className="px-5 py-4">
                    {plan.appliesTo === "ALL"
                      ? "All services"
                      : "Specific services"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        plan.status === "ACTIVE"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {plan.status ?? "UNKNOWN"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-gray-500">
                    {formatDate(plan.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-plan-title"
            className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 text-left shadow-xl sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h3
                  id="create-plan-title"
                  className="text-xl font-semibold"
                >
                  Create Installment Plan
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Configure how clients can pay for services in stages.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
                className="text-2xl leading-none text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label
                  htmlFor="plan-name"
                  className="mb-2 block text-sm font-medium"
                >
                  Plan name *
                </label>
                <input
                  id="plan-name"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  required
                  maxLength={120}
                  placeholder="e.g. Standard Payment Plan"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="plan-description"
                  className="mb-2 block text-sm font-medium"
                >
                  Description
                </label>
                <textarea
                  id="plan-description"
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  maxLength={1000}
                  rows={3}
                  placeholder="Describe this plan"
                  className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="installment-count"
                  className="mb-2 block text-sm font-medium"
                >
                  Number of installments *
                </label>
                <input
                  id="installment-count"
                  type="number"
                  name="installmentCount"
                  value={form.installmentCount}
                  onChange={updateField}
                  min={2}
                  max={24}
                  step={1}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Allowed range is 2 to 24, based on the current form limits.
                </p>
              </div>

              <div>
                <label
                  htmlFor="deposit-type"
                  className="mb-2 block text-sm font-medium"
                >
                  Deposit type *
                </label>
                <select
                  id="deposit-type"
                  name="depositType"
                  value={form.depositType}
                  onChange={updateField}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-primary"
                >
                  <option value="PERCENTAGE">Percentage</option>
                  <option value="FIXED">Fixed USD amount</option>
                </select>
              </div>

              {form.depositType === "PERCENTAGE" ? (
                <div>
                  <label
                    htmlFor="deposit-percent"
                    className="mb-2 block text-sm font-medium"
                  >
                    Deposit percentage *
                  </label>
                  <div className="relative">
                    <input
                      id="deposit-percent"
                      type="number"
                      name="depositPercent"
                      value={form.depositPercent}
                      onChange={updateField}
                      min="0.01"
                      max="100"
                      step="0.01"
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-12 outline-none focus:border-primary"
                    />
                    <span className="absolute right-4 top-3 text-gray-500">
                      %
                    </span>
                  </div>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="deposit-amount"
                    className="mb-2 block text-sm font-medium"
                  >
                    Deposit amount in USD minor units (cents) *
                  </label>
                  <input
                    id="deposit-amount"
                    type="text"
                    inputMode="numeric"
                    name="depositAmountUsd"
                    value={form.depositAmountUsd}
                    onChange={updateField}
                    required
                    pattern="[1-9][0-9]*"
                    placeholder="e.g. 2500 for $25.00"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Enter cents as a whole number. For example, 2500 means
                    $25.00.
                  </p>
                </div>
              )}

              <div>
                <label
                  htmlFor="applies-to"
                  className="mb-2 block text-sm font-medium"
                >
                  Applies to *
                </label>
                <select
                  id="applies-to"
                  name="appliesTo"
                  value={form.appliesTo}
                  onChange={updateField}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-primary"
                >
                  <option value="ALL">All services</option>
                  <option value="SPECIFIC" disabled>
                    Specific services (service selection not connected yet)
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="plan-status"
                  className="mb-2 block text-sm font-medium"
                >
                  Status *
                </label>
                <select
                  id="plan-status"
                  name="status"
                  value={form.status}
                  onChange={updateField}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-primary"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-full border border-gray-300 px-6 py-3 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-primary px-6 py-3 text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Creating..." : "Create Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Installments;
