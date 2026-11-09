
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const ENDPOINT = "/admin/payments";

const statusStyles = {
  SUCCESSFUL: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  REFUNDED: "bg-purple-100 text-purple-700",
  FAILED: "bg-red-100 text-red-700",
};

const formatMoney = (minor, currency = "USD") => {
  const amount = Number(minor ?? 0) / 100;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(Number.isFinite(amount) ? amount : 0);
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString();
};

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [openMenu, setOpenMenu] = useState(null);
  const [selected, setSelected] = useState([]);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(ENDPOINT, {
        params: {
          page,
          limit,
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(methodFilter ? { method: methodFilter } : {}),
        },
      });

      const data = response.data?.data ?? response.data;
      const items = Array.isArray(data?.items) ? data.items : [];

      setPayments(items);
      setPagination(
        data?.pagination ?? { total: items.length, pages: 1 }
      );
      setSelected([]);
      setOpenMenu(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load payments. Check your access and try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, methodFilter]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const stats = useMemo(() => {
    const allStatuses = payments.reduce((result, payment) => {
      const status = String(payment.status ?? "").toUpperCase();
      result[status] = (result[status] ?? 0) + 1;
      return result;
    }, {});

    const revenue = payments.reduce((sum, payment) => {
      return String(payment.status).toUpperCase() === "SUCCESSFUL"
        ? sum + Number(payment.amountMinor ?? 0)
        : sum;
    }, 0);

    return {
      revenue,
      successful: allStatuses.SUCCESSFUL ?? 0,
      pending: allStatuses.PENDING ?? 0,
      refunded: allStatuses.REFUNDED ?? 0,
    };
  }, [payments]);

  const exportCsv = () => {
    const columns = [
      ["Transaction ID", "transactionId"],
      ["Client", "customerName"],
      ["Email", "customerEmail"],
      ["Service", "serviceName"],
      ["Booking ID", "bookingId"],
      ["Amount", "amountMinor"],
      ["Currency", "currency"],
      ["Method", "method"],
      ["Status", "status"],
      ["Date", "createdAt"],
    ];

    const escapeCsv = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = [
      columns.map(([label]) => escapeCsv(label)).join(","),
      ...payments.map((payment) =>
        columns
          .map(([, key]) =>
            escapeCsv(
              key === "amountMinor"
                ? formatMoney(payment[key], payment.currency)
                : payment[key]
            )
          )
          .join(",")
      ),
    ];

    const blob = new Blob([rows.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `payments-page-${page}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const toggleSelected = (id) => {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const pages = pagination.pages ?? 0;

  return (
    <div className="w-full p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold">Payments</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track financial transactions across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={!payments.length}
          className="rounded-lg border px-5 py-2 text-sm disabled:opacity-50"
        >
          Export CSV
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span>{error}</span>
          <button type="button" onClick={fetchPayments} className="font-semibold">
            Retry
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Successful revenue (current page)</p>
          <b className="mt-2 block text-2xl">
            {formatMoney(stats.revenue)}
          </b>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Successful payments (current page)</p>
          <b className="mt-2 block text-2xl">{stats.successful}</b>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Pending (current page)</p>
          <b className="mt-2 block text-2xl">{stats.pending}</b>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Refunded (current page)</p>
          <b className="mt-2 block text-2xl">{stats.refunded}</b>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="text-sm text-gray-500">Filter by:</span>

        <select
          value={statusFilter}
          onChange={(event) => {
            setPage(1);
            setStatusFilter(event.target.value);
          }}
          className="rounded-lg border bg-white px-3 py-2 text-sm"
          aria-label="Filter by payment status"
        >
          <option value="">All statuses</option>
          <option value="SUCCESSFUL">Successful</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>

        <select
          value={methodFilter}
          onChange={(event) => {
            setPage(1);
            setMethodFilter(event.target.value);
          }}
          className="rounded-lg border bg-white px-3 py-2 text-sm"
          aria-label="Filter by payment method"
        >
          <option value="">All methods</option>
          <option value="Stripe">Stripe</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="Paystack">Paystack</option>
        </select>

        <button
          type="button"
          onClick={fetchPayments}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          Refresh
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="p-4">
                <input
                  type="checkbox"
                  aria-label="Select all payments on this page"
                  checked={payments.length > 0 && selected.length === payments.length}
                  onChange={(event) =>
                    setSelected(
                      event.target.checked ? payments.map((p) => p.id) : []
                    )
                  }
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
                <td colSpan={10} className="p-10 text-center text-gray-500">
                  Loading payments...
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={10} className="p-10 text-center text-gray-500">
                  No payment transactions found.
                </td>
              </tr>
            ) : (
              payments.map((payment) => {
                const status = String(payment.status ?? "").toUpperCase();

                return (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        aria-label={`Select ${payment.transactionId}`}
                        checked={selected.includes(payment.id)}
                        onChange={() => toggleSelected(payment.id)}
                      />
                    </td>
                    <td className="p-4 font-medium">
                      {payment.transactionId}
                    </td>
                    <td className="p-4">
                      <div>{payment.customerName}</div>
                      {payment.customerEmail && (
                        <div className="mt-1 text-xs text-gray-500">
                          {payment.customerEmail}
                        </div>
                      )}
                    </td>
                    <td className="p-4">{payment.serviceName}</td>
                    <td className="p-4">{payment.bookingId || "—"}</td>
                    <td className="p-4">
                      {formatMoney(payment.amountMinor, payment.currency)}
                    </td>
                    <td className="p-4">{payment.method}</td>
                    <td className="p-4">{formatDate(payment.createdAt)}</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs ${
                          statusStyles[status] ?? "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {status || "UNKNOWN"}
                      </span>
                    </td>
                    <td className="relative p-4">
                      <button
                        type="button"
                        aria-label={`Actions for ${payment.transactionId}`}
                        aria-expanded={openMenu === payment.id}
                        onClick={() =>
                          setOpenMenu(
                            openMenu === payment.id ? null : payment.id
                          )
                        }
                        className="rounded px-2 py-1 text-xl hover:bg-gray-100"
                      >
                        ⋮
                      </button>

                      {openMenu === payment.id && (
                        <div className="absolute right-4 top-12 z-20 w-44 rounded-lg border bg-white py-1 shadow-lg">
                          <button
                            type="button"
                            className="block w-full px-4 py-2 text-left hover:bg-gray-50"
                            onClick={() => {
                              window.alert(
                                `Transaction: ${payment.transactionId}\nCustomer: ${payment.customerName}\nStatus: ${status}\nAmount: ${formatMoney(payment.amountMinor, payment.currency)}`
                              );
                              setOpenMenu(null);
                            }}
                          >
                            View details
                          </button>
                          <button
                            type="button"
                            disabled
                            title="Refund processing is not connected to a payment provider yet."
                            className="block w-full cursor-not-allowed px-4 py-2 text-left text-gray-400"
                          >
                            Issue Refund
                          </button>
                          <button
                            type="button"
                            className="block w-full px-4 py-2 text-left hover:bg-gray-50"
                            onClick={() => {
                              const receipt = [
                                `Transaction: ${payment.transactionId}`,
                                `Customer: ${payment.customerName}`,
                                `Service: ${payment.serviceName}`,
                                `Amount: ${formatMoney(payment.amountMinor, payment.currency)}`,
                                `Method: ${payment.method}`,
                                `Status: ${status}`,
                                `Date: ${formatDate(payment.createdAt)}`,
                              ].join("\n");

                              const blob = new Blob([receipt], {
                                type: "text/plain;charset=utf-8",
                              });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = `${payment.transactionId}-receipt.txt`;
                              link.click();
                              URL.revokeObjectURL(url);
                              setOpenMenu(null);
                            }}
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

      <div className="mt-5 flex flex-col justify-between gap-4 text-sm text-gray-500 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <span>Show results:</span>
          <select
            value={limit}
            onChange={(event) => {
              setPage(1);
              setLimit(Number(event.target.value));
            }}
            className="rounded border bg-white px-2 py-1"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span>of {pagination.total ?? 0}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="rounded border px-3 py-1 disabled:opacity-40"
          >
            Previous
          </button>
          <span>
            Page {pages === 0 ? 0 : page} of {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="rounded border px-3 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default Payments;
