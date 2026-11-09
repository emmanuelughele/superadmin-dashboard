
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

const STATUS_STYLES = {
  SUCCESSFUL: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-purple-100 text-purple-700",
};

const formatMoney = (amountMinor, currency = "USD") => {
  const amount = Number(amountMinor ?? 0) / 100;

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(amount);
  } catch {
    return `${currency || "USD"} ${amount.toFixed(2)}`;
  }
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const normalizeStatus = (status) =>
  String(status ?? "").toUpperCase();

const getStatusStyle = (status) =>
  STATUS_STYLES[normalizeStatus(status)] ??
  "bg-gray-100 text-gray-600";

const escapeCSV = (value) => {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
};

const ServicePayments = () => {
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const [stats, setStats] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuId, setMenuId] = useState(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/payments", {
        params: {
          page,
          limit,
          status: status || undefined,
          method: method || undefined,
          serviceName: serviceType || undefined,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
        },
      });

      const data = response.data?.data ?? response.data;

      setPayments(Array.isArray(data.items) ? data.items : []);
      setPagination(
        data.pagination ?? {
          page,
          limit,
          total: 0,
          pages: 0,
        },
      );
      setStats(Array.isArray(data.stats) ? data.stats : []);
      setSelectedIds([]);
      setMenuId(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load service payments.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit, status, method, serviceType, dateFrom, dateTo]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const statFor = (statusName) =>
    stats.find(
      (item) => normalizeStatus(item.status) === statusName,
    ) ?? { count: 0, amountMinor: "0" };

  const successful = statFor("SUCCESSFUL");
  const pending = statFor("PENDING");
  const refunded = statFor("REFUNDED");

  const totalRevenue = Number(successful.amountMinor ?? 0);

  const toggleSelected = (id) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id],
    );
  };

  const toggleAll = () => {
    const visibleIds = payments.map((payment) => payment.id);

    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedIds.includes(id));

    setSelectedIds((current) =>
      allSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [
            ...new Set([
              ...current,
              ...visibleIds.filter((id) => !current.includes(id)),
            ]),
          ],
    );
  };

  const exportCSV = () => {
    const rowsToExport =
      selectedIds.length > 0
        ? payments.filter((payment) =>
            selectedIds.includes(payment.id),
          )
        : payments;

    if (!rowsToExport.length) {
      window.alert("There are no payments to export.");
      return;
    }

    const headers = [
      "Transaction ID",
      "Client",
      "Email",
      "Service",
      "Booking ID",
      "Amount",
      "Currency",
      "Method",
      "Date",
      "Status",
    ];

    const rows = rowsToExport.map((payment) => [
      payment.transactionId,
      payment.customerName,
      payment.customerEmail,
      payment.serviceName,
      payment.bookingId,
      (Number(payment.amountMinor ?? 0) / 100).toFixed(2),
      payment.currency || "USD",
      payment.method,
      payment.createdAt,
      payment.status,
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "service-payments.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setStatus("");
    setMethod("");
    setServiceType("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const totalPages = pagination.pages ?? 0;
  const totalRecords = pagination.total ?? 0;

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            Service Payments
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Track payments made for travel services
          </p>
        </div>

        <button
          type="button"
          onClick={exportCSV}
          disabled={payments.length === 0}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Export CSV
          {selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
        </button>
      </div>

      {/* Statistics */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Service Payments
          </p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {formatMoney(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Successful payments, all records
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Successful</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {successful.count}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            All records
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {pending.count}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Awaiting payment confirmation
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Refunded</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {refunded.count}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            All records
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-gray-600">
            Filter by
          </span>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:underline"
          >
            Clear filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            value={serviceType}
            onChange={(event) =>
              changeFilter(setServiceType, event.target.value)
            }
            placeholder="Search service type"
            className="min-w-0 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={status}
            onChange={(event) =>
              changeFilter(setStatus, event.target.value)
            }
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="">All statuses</option>
            <option value="SUCCESSFUL">Successful</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>

          <input
            type="text"
            value={method}
            onChange={(event) =>
              changeFilter(setMethod, event.target.value)
            }
            placeholder="Payment method"
            className="min-w-0 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

          <input
            type="date"
            aria-label="Start date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(event) =>
              changeFilter(setDateFrom, event.target.value)
            }
            className="min-w-0 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

          <input
            type="date"
            aria-label="End date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(event) =>
              changeFilter(setDateTo, event.target.value)
            }
            className="min-w-0 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-6 flex flex-col justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={loadPayments}
            className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Table */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">
                <input
                  type="checkbox"
                  aria-label="Select all visible payments"
                  checked={
                    payments.length > 0 &&
                    payments.every((payment) =>
                      selectedIds.includes(payment.id),
                    )
                  }
                  onChange={toggleAll}
                />
              </th>
              <th className="p-4">Transaction ID</th>
              <th className="p-4">Client</th>
              <th className="p-4">Service</th>
              <th className="p-4">Booking ID</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Method</th>
              <th className="p-4">Date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td
                  colSpan={10}
                  className="p-10 text-center text-gray-500"
                >
                  Loading service payments...
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="p-10 text-center text-gray-500"
                >
                  {error
                    ? "Payments could not be loaded."
                    : "No service payments found."}
                </td>
              </tr>
            ) : (
              payments.map((payment) => {
                const paymentStatus = normalizeStatus(payment.status);

                return (
                  <tr
                    key={payment.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <input
                        type="checkbox"
                        aria-label={`Select ${payment.transactionId}`}
                        checked={selectedIds.includes(payment.id)}
                        onChange={() => toggleSelected(payment.id)}
                      />
                    </td>

                    <td className="whitespace-nowrap p-4 font-medium text-gray-900">
                      {payment.transactionId || "—"}
                    </td>

                    <td className="p-4">
                      <div className="font-medium text-gray-800">
                        {payment.customerName || "—"}
                      </div>
                      {payment.customerEmail && (
                        <div className="mt-1 text-xs text-gray-500">
                          {payment.customerEmail}
                        </div>
                      )}
                    </td>

                    <td className="p-4">
                      {payment.serviceName || "—"}
                    </td>

                    <td className="p-4">
                      {payment.bookingId || "—"}
                    </td>

                    <td className="whitespace-nowrap p-4 font-medium text-gray-900">
                      {formatMoney(
                        payment.amountMinor,
                        payment.currency,
                      )}
                    </td>

                    <td className="p-4">{payment.method || "—"}</td>

                    <td className="whitespace-nowrap p-4">
                      {formatDate(payment.createdAt)}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(payment.status)}`}
                      >
                        <span className="mr-1">•</span>
                        {paymentStatus
                          ? paymentStatus.charAt(0) +
                            paymentStatus.slice(1).toLowerCase()
                          : "Unknown"}
                      </span>
                    </td>

                    <td className="relative p-4">
                      <button
                        type="button"
                        aria-label={`Actions for ${payment.transactionId}`}
                        aria-expanded={menuId === payment.id}
                        onClick={() =>
                          setMenuId((current) =>
                            current === payment.id ? null : payment.id,
                          )
                        }
                        className="rounded-lg px-3 py-1 text-lg hover:bg-gray-100"
                      >
                        ⋮
                      </button>

                      {menuId === payment.id && (
                        <div className="absolute right-4 top-12 z-10 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                          <button
                            type="button"
                            onClick={() => {
                              window.alert(
                                [
                                  `Transaction: ${payment.transactionId || "—"}`,
                                  `Client: ${payment.customerName || "—"}`,
                                  `Service: ${payment.serviceName || "—"}`,
                                  `Booking: ${payment.bookingId || "—"}`,
                                  `Amount: ${formatMoney(payment.amountMinor, payment.currency)}`,
                                  `Method: ${payment.method || "—"}`,
                                  `Status: ${payment.status || "—"}`,
                                  `Date: ${formatDate(payment.createdAt)}`,
                                  `Provider reference: ${payment.providerReference || "—"}`,
                                ].join("\n"),
                              );
                              setMenuId(null);
                            }}
                            className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
                          >
                            View details
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const receipt = [
                                "SERVICE PAYMENT RECEIPT",
                                "-----------------------",
                                `Transaction ID: ${payment.transactionId || "—"}`,
                                `Client: ${payment.customerName || "—"}`,
                                `Email: ${payment.customerEmail || "—"}`,
                                `Service: ${payment.serviceName || "—"}`,
                                `Booking ID: ${payment.bookingId || "—"}`,
                                `Amount: ${formatMoney(payment.amountMinor, payment.currency)}`,
                                `Method: ${payment.method || "—"}`,
                                `Status: ${payment.status || "—"}`,
                                `Date: ${formatDate(payment.createdAt)}`,
                              ].join("\n");

                              const blob = new Blob([receipt], {
                                type: "text/plain;charset=utf-8",
                              });

                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");

                              link.href = url;
                              link.download = `${payment.transactionId || "payment"}-receipt.txt`;
                              document.body.appendChild(link);
                              link.click();
                              link.remove();
                              URL.revokeObjectURL(url);
                              setMenuId(null);
                            }}
                            className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
                          >
                            Download receipt
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-5 flex flex-col justify-between gap-4 text-sm text-gray-500 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <span>Show results:</span>

          <select
            value={limit}
            onChange={(event) => {
              setLimit(Number(event.target.value));
              setPage(1);
            }}
            className="rounded border border-gray-200 bg-white px-2 py-1.5"
          >
            {PAGE_SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <span>
            {totalRecords === 0
              ? "0 results"
              : `${(page - 1) * limit + 1}-${Math.min(
                  page * limit,
                  totalRecords,
                )} of ${totalRecords}`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="rounded border border-gray-200 px-3 py-1.5 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <span className="rounded bg-gray-100 px-3 py-1.5 text-gray-800">
            {totalPages > 0 ? page : 0} / {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
            className="rounded border border-gray-200 px-3 py-1.5 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServicePayments;
