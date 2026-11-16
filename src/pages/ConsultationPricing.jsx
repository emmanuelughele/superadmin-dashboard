import { useEffect, useState } from "react";
import api from "../services/api";

const ConsultationPricing = () => {
  const [fee, setFee] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadPricing = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/consultations/admin/pricing");
        const data = response.data?.data ?? response.data;
        const minorUnits = data?.baseFeeUsdMinor;

        if (minorUnits !== undefined && minorUnits !== null) {
          setFee((Number(minorUnits) / 100).toFixed(2));
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Could not load consultation pricing."
        );
      } finally {
        setLoading(false);
      }
    };

    loadPricing();
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedFee = fee.trim();

    if (!/^\d+(\.\d{1,2})?$/.test(normalizedFee)) {
      setError("Enter a valid USD amount with up to 2 decimal places.");
      return;
    }

    const amount = Number(normalizedFee);

    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) {
      setError("Enter an amount greater than zero and no more than $1,000,000.");
      return;
    }

    setSaving(true);

    try {
      const response = await api.put("/consultations/admin/pricing", {
        baseFeeUsd: normalizedFee,
      });

      const data = response.data?.data ?? response.data;

      if (data?.baseFeeUsdMinor !== undefined && data?.baseFeeUsdMinor !== null) {
        setFee((Number(data.baseFeeUsdMinor) / 100).toFixed(2));
      } else {
        setFee(amount.toFixed(2));
      }

      setSuccess(
        response.data?.message || "Consultation fee saved successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not save consultation pricing."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">
          Consultation Pricing
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Configure the base consultation fee charged to customers worldwide.
        </p>
      </div>

      <div className="mt-6 max-w-2xl rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-500">
            Base consultation fee
          </p>
          <p className="mt-1 text-sm text-gray-400">
            This amount is maintained in US dollars. Local currency estimates
            are calculated automatically for customers based on their country.
          </p>
        </div>

        {loading ? (
          <p className="py-6 text-sm text-gray-500">
            Loading consultation pricing...
          </p>
        ) : (
          <form onSubmit={handleSave}>
            <label
              htmlFor="consultation-fee"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Consultation fee (USD)
            </label>

            <div className="flex items-center rounded-lg border border-gray-200 focus-within:border-blue-500">
              <span className="border-r border-gray-200 px-4 py-3 text-gray-500">
                $
              </span>
              <input
                id="consultation-fee"
                type="number"
                min="0.01"
                max="1000000"
                step="0.01"
                required
                value={fee}
                onChange={(event) => {
                  setFee(event.target.value);
                  setSuccess("");
                  setError("");
                }}
                placeholder="150.00"
                className="w-full rounded-r-lg px-4 py-3 text-gray-900 outline-none"
              />
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Enter the amount in USD. Maximum two decimal places.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
              >
                {success}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-5">
              <p className="text-xs text-gray-500">
                Changes apply to new consultation bookings.
              </p>

              <button
                type="submit"
                disabled={saving || !fee.trim()}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save consultation fee"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ConsultationPricing;