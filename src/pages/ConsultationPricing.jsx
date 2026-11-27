import { useEffect, useState } from "react";
import api from "../services/api";

const COUNTRIES = [
  { code: "NG", name: "Nigeria", currency: "NGN", symbol: "₦" },
  { code: "GB", name: "United Kingdom", currency: "GBP", symbol: "£" },
  { code: "US", name: "United States", currency: "USD", symbol: "$" },
  { code: "CA", name: "Canada", currency: "CAD", symbol: "CA$" },
  { code: "AU", name: "Australia", currency: "AUD", symbol: "A$" },
];

const ConsultationPricing = () => {
  const [fee, setFee] = useState("");
  const [countryPrices, setCountryPrices] = useState({});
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

        if (data?.baseFeeUsdMinor != null) {
          setFee((Number(data.baseFeeUsdMinor) / 100).toFixed(2));
        }

        const savedPrices = data?.countryPrices ?? {};
        const displayPrices = {};

        for (const country of COUNTRIES) {
          const minorUnits = savedPrices[country.code];

          if (minorUnits != null) {
            displayPrices[country.code] = (Number(minorUnits) / 100).toFixed(2);
          } else {
            displayPrices[country.code] = "";
          }
        }

        setCountryPrices(displayPrices);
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

    try {
      const pricesInMinorUnits = {};

      for (const country of COUNTRIES) {
        const value = (countryPrices[country.code] ?? "").trim();

        if (!value) continue;

        if (!/^\d+(\.\d{1,2})?$/.test(value)) {
          throw new Error(`Enter a valid ${country.currency} price for ${country.name}.`);
        }

        const localAmount = Number(value);
        const minorUnits = Math.round(localAmount * 100);

        if (
          !Number.isFinite(localAmount) ||
          localAmount <= 0 ||
          !Number.isSafeInteger(minorUnits) ||
          minorUnits <= 0
        ) {
          throw new Error(`Enter a valid positive price for ${country.name}.`);
        }

        pricesInMinorUnits[country.code] = minorUnits;
      }

      setSaving(true);

      const response = await api.put("/consultations/admin/pricing", {
        baseFeeUsd: normalizedFee,
        countryPrices: pricesInMinorUnits,
      });

      const data = response.data?.data ?? response.data;

      if (data?.baseFeeUsdMinor != null) {
        setFee((Number(data.baseFeeUsdMinor) / 100).toFixed(2));
      } else {
        setFee(amount.toFixed(2));
      }

      const savedPrices = data?.countryPrices ?? pricesInMinorUnits;
      const displayPrices = {};

      for (const country of COUNTRIES) {
        const minorUnits = savedPrices[country.code];
        displayPrices[country.code] =
          minorUnits != null ? (Number(minorUnits) / 100).toFixed(2) : "";
      }

      setCountryPrices(displayPrices);
      setSuccess(response.data?.message || "Consultation pricing saved successfully.");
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
          Configure the base consultation fee and optional country-specific prices.
        </p>
      </div>

      <div className="mt-6 max-w-3xl rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        {loading ? (
          <p className="py-6 text-sm text-gray-500">
            Loading consultation pricing...
          </p>
        ) : (
          <form onSubmit={handleSave}>
            <div className="mb-8">
              <h3 className="font-semibold text-gray-900">
                Base consultation fee
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                This is the USD base price. International Stripe payments use
                this amount.
              </p>

              <label
                htmlFor="consultation-fee"
                className="mb-2 mt-5 block text-sm font-medium text-gray-700"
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
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="font-semibold text-gray-900">
                Country-specific prices
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Optional. Enter a local price to override automatic currency
                conversion for that country. Leave it blank to use the
                exchange-rate conversion.
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {COUNTRIES.map((country) => (
                  <div key={country.code}>
                    <label
                      htmlFor={`consultation-price-${country.code}`}
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      {country.name} ({country.currency})
                    </label>

                    <div className="flex items-center rounded-lg border border-gray-200 focus-within:border-blue-500">
                      <span className="border-r border-gray-200 px-4 py-3 text-gray-500">
                        {country.symbol}
                      </span>
                      <input
                        id={`consultation-price-${country.code}`}
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={countryPrices[country.code] ?? ""}
                        onChange={(event) => {
                          setCountryPrices((current) => ({
                            ...current,
                            [country.code]: event.target.value,
                          }));
                          setSuccess("");
                          setError("");
                        }}
                        placeholder="Automatic conversion"
                        className="w-full rounded-r-lg px-4 py-3 text-gray-900 outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mt-6 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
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
                {saving ? "Saving..." : "Save consultation pricing"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ConsultationPricing;
