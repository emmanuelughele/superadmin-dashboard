
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

const statusStyles = {
  PENDING: "bg-orange-100 text-orange-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const formatDate = (value) => {
  if (!value) return { date: "—", time: "" };

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { date: "—", time: "" };
  }

  return {
    date: date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
};

const csvValue = (value) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

const ConsultationBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({});
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [status, setStatus] = useState("");
  const [consultationType, setConsultationType] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Booking details modal state
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // Fetch consultation bookings from the backend.
  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/bookings", {
        params: {
          page,
          limit,
          status: status || undefined,
          consultationType: consultationType || undefined,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
        },
      });

      const data = response.data?.data ?? response.data;

      setBookings(Array.isArray(data.items) ? data.items : []);

      setPagination(
        data.pagination ?? {
          page,
          limit,
          total: 0,
          pages: 0,
        }
      );

      setStats(data.stats ?? {});
      setSelected([]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not load consultation bookings."
      );

      setBookings([]);

      setPagination({
        page,
        limit,
        total: 0,
        pages: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [
    page,
    limit,
    status,
    consultationType,
    dateFrom,
    dateTo,
  ]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  // Fetch the complete details of one booking.
  const openBooking = async (id) => {
    setSelectedBooking(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const response = await api.get(`/admin/bookings/${id}`);
      const data = response.data?.data ?? response.data;

      setSelectedBooking(data);
    } catch (err) {
      setDetailsError(
        err.response?.data?.message ||
          err.message ||
          "Could not load booking details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Update booking or payment status independently.
  const updateBookingField = async (field, value) => {
    if (!selectedBooking || actionLoading) return;

    const endpoint =
      field === "status"
        ? `/admin/bookings/${selectedBooking.id}/status`
        : `/admin/bookings/${selectedBooking.id}/payment-status`;

    setActionLoading(true);
    setDetailsError("");

    try {
      const response = await api.patch(endpoint, {
        [field]: value,
      });

      const updated = response.data?.data ?? response.data;

      setSelectedBooking((current) => ({
        ...current,
        ...updated,
      }));

      await loadBookings();
    } catch (err) {
      setDetailsError(
        err.response?.data?.message ||
          err.message ||
          "Could not update booking."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const closeBooking = () => {
    if (actionLoading) return;

    setSelectedBooking(null);
    setDetailsError("");
    setDetailsLoading(false);
  };

  const updateFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  // Export selected bookings, or all bookings on the current page.
  const exportCSV = () => {
    const rows = selected.length
      ? bookings.filter((booking) => selected.includes(booking.id))
      : bookings;

    if (!rows.length) {
      window.alert("There are no bookings to export.");
      return;
    }

    const header = [
      "Booking ID",
      "Client",
      "Email",
      "Phone Number",
      "Country",
      "Consultation Type",
      "Scheduled At",
      "Payment Status",
      "Booking Status",
    ];

    const body = rows.map((booking) => [
      booking.bookingId,
      booking.clientName,
      booking.clientEmail,
      booking.phoneNumber,
      booking.countryCode,
      booking.consultationType,
      booking.scheduledAt,
      booking.paymentStatus,
      booking.status,
    ]);

    const csv = [
      header.map(csvValue).join(","),
      ...body.map((row) => row.map(csvValue).join(",")),
    ].join("\r\n");

    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8;",
      })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "consultation-bookings.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setStatus("");
    setConsultationType("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const visibleIds = bookings.map((booking) => booking.id);

  const allSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selected.includes(id));

  const statCards = [
    ["Total Bookings", stats.total ?? 0],
    ["Pending", stats.pending ?? 0],
    ["Confirmed", stats.confirmed ?? 0],
    ["Completed", stats.completed ?? 0],
    ["Cancelled", stats.cancelled ?? 0],
  ];

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            Consultation Bookings
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage and track all scheduled consultation appointments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadBookings}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            onClick={exportCSV}
            disabled={!bookings.length || loading}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Export CSV{selected.length ? ` (${selected.length})` : ""}
          </button>
        </div>
      </div>

      {/* Booking statistics */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{label}</p>

            <p className="mt-2 text-2xl font-semibold text-gray-900">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-gray-600">
            Filter bookings
          </span>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:underline"
          >
            Clear filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Filter by booking status"
            value={status}
            onChange={(event) =>
              updateFilter(setStatus, event.target.value)
            }
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <input
            type="text"
            value={consultationType}
            onChange={(event) =>
              updateFilter(setConsultationType, event.target.value)
            }
            placeholder="Search consultation type"
            aria-label="Search consultation type"
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

          <input
            type="date"
            aria-label="Start date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(event) =>
              updateFilter(setDateFrom, event.target.value)
            }
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

          <input
            type="date"
            aria-label="End date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(event) =>
              updateFilter(setDateTo, event.target.value)
            }
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={loadBookings}
            disabled={loading}
            className="rounded border border-red-300 px-3 py-1.5 hover:bg-red-100 disabled:opacity-50"
          >
            Retry
          </button>
        </div>
      )}

      {/* Bookings table */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full min-w-[1250px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">
                <input
                  type="checkbox"
                  aria-label="Select all visible bookings"
                  checked={allSelected}
                  disabled={loading || bookings.length === 0}
                  onChange={() => {
                    setSelected((current) =>
                      allSelected
                        ? current.filter((id) => !visibleIds.includes(id))
                        : [...new Set([...current, ...visibleIds])]
                    );
                  }}
                />
              </th>

              <th className="p-4">Booking ID</th>
              <th className="p-4">Client</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Country</th>
              <th className="p-4">Consultation Type</th>
              <th className="p-4">Date &amp; Time</th>
              <th className="p-4">Payment</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td
                  colSpan={10}
                  className="p-10 text-center text-gray-500"
                >
                  Loading consultation bookings...
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="p-10 text-center text-gray-500"
                >
                  {error
                    ? "Bookings could not be loaded. Please retry."
                    : "No consultation bookings found."}
                </td>
              </tr>
            ) : (
              bookings.map((booking) => {
                const scheduled = formatDate(booking.scheduledAt);

                const bookingStatus = String(
                  booking.status ?? ""
                ).toUpperCase();

                const paymentStatus = String(
                  booking.paymentStatus ?? ""
                ).toUpperCase();

                return (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <input
                        type="checkbox"
                        aria-label={`Select ${booking.bookingId}`}
                        checked={selected.includes(booking.id)}
                        onChange={() =>
                          setSelected((current) =>
                            current.includes(booking.id)
                              ? current.filter(
                                  (id) => id !== booking.id
                                )
                              : [...current, booking.id]
                          )
                        }
                      />
                    </td>

                    <td className="whitespace-nowrap p-4 font-medium text-gray-900">
                      {booking.bookingId || "—"}
                    </td>

                    <td className="p-4">
                      <div className="font-medium text-gray-800">
                        {booking.clientName || "Unknown client"}
                      </div>

                      {booking.clientEmail && (
                        <div className="mt-1 text-xs text-gray-500">
                          {booking.clientEmail}
                        </div>
                      )}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {booking.phoneNumber || "—"}
                    </td>

                    <td className="p-4">
                      {booking.countryCode || "—"}
                    </td>

                    <td className="p-4">
                      {booking.consultationType || "—"}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {scheduled.date}
                      <div className="mt-1 text-xs text-gray-400">
                        {scheduled.time}
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={
                          paymentStatus === "PAID"
                            ? "font-medium text-green-600"
                            : paymentStatus === "REFUNDED"
                              ? "font-medium text-purple-600"
                              : "font-medium text-red-600"
                        }
                      >
                        {paymentStatus || "UNPAID"}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyles[bookingStatus] ??
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {bookingStatus
                          ? bookingStatus.charAt(0) +
                            bookingStatus.slice(1).toLowerCase()
                          : "Unknown"}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => openBooking(booking.id)}
                        className="whitespace-nowrap rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
                      >
                        View details
                      </button>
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
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="booking-page-size">Show results:</label>

          <select
            id="booking-page-size"
            value={limit}
            onChange={(event) => {
              setLimit(Number(event.target.value));
              setPage(1);
            }}
            className="rounded border border-gray-200 bg-white px-2 py-1.5"
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

          <span>
            {pagination.total
              ? `${(page - 1) * limit + 1}-${Math.min(
                  page * limit,
                  pagination.total
                )} of ${pagination.total}`
              : "0 results"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() =>
              setPage((current) => Math.max(1, current - 1))
            }
            className="rounded border border-gray-200 px-3 py-1.5 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <span className="rounded bg-gray-100 px-3 py-1.5 text-gray-800">
            {pagination.pages ? page : 0} / {pagination.pages}
          </span>

          <button
            type="button"
            disabled={
              page >= pagination.pages || loading || !pagination.pages
            }
            onClick={() =>
              setPage((current) =>
                Math.min(pagination.pages, current + 1)
              )
            }
            className="rounded border border-gray-200 px-3 py-1.5 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Booking details modal */}
      {(detailsLoading || selectedBooking || detailsError) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeBooking}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3
                id="booking-details-title"
                className="text-xl font-semibold text-gray-900"
              >
                Booking details
              </h3>

              <button
                type="button"
                disabled={actionLoading}
                onClick={closeBooking}
                className="rounded-lg px-3 py-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                Close
              </button>
            </div>

            {detailsLoading ? (
              <p className="py-10 text-center text-gray-500">
                Loading booking details...
              </p>
            ) : (
              <>
                {detailsError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                  >
                    {detailsError}
                  </div>
                )}

                {selectedBooking && (
                  <div className="mt-6 space-y-6">
                    <div>
                      <p className="text-xs font-medium uppercase text-gray-400">
                        Booking reference
                      </p>

                      <p className="mt-1 text-lg font-semibold text-gray-900">
                        {selectedBooking.bookingId || "—"}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-500">
                          Client name
                        </p>

                        <p className="mt-1 font-medium text-gray-900">
                          {selectedBooking.clientName || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Email</p>

                        <p className="mt-1 break-all font-medium text-gray-900">
                          {selectedBooking.clientEmail || "Not provided"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Phone number</p>

                        <p className="mt-1 font-medium text-gray-900">
                          {selectedBooking.phoneNumber || "Not provided"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Country</p>

                        <p className="mt-1 font-medium text-gray-900">
                          {selectedBooking.countryCode || "Not provided"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Consultation type
                        </p>

                        <p className="mt-1 font-medium text-gray-900">
                          {selectedBooking.consultationType || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Scheduled date and time
                        </p>

                        <p className="mt-1 font-medium text-gray-900">
                          {formatDate(selectedBooking.scheduledAt).date}{" "}
                          {formatDate(selectedBooking.scheduledAt).time}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Customer message
                      </p>

                      <div className="mt-2 min-h-20 whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
                        {selectedBooking.notes || "No message provided."}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="booking-status"
                          className="text-sm font-medium text-gray-700"
                        >
                          Booking status
                        </label>

                        <select
                          id="booking-status"
                          value={selectedBooking.status || "PENDING"}
                          disabled={actionLoading}
                          onChange={(event) =>
                            updateBookingField(
                              "status",
                              event.target.value
                            )
                          }
                          className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                        >
                          <option value="PENDING">Pending</option>
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="booking-payment-status"
                          className="text-sm font-medium text-gray-700"
                        >
                          Payment status
                        </label>

                        <select
                          id="booking-payment-status"
                          value={selectedBooking.paymentStatus || "UNPAID"}
                          disabled={actionLoading}
                          onChange={(event) =>
                            updateBookingField(
                              "paymentStatus",
                              event.target.value
                            )
                          }
                          className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                        >
                          <option value="UNPAID">Unpaid</option>
                          <option value="PAID">Paid</option>
                          <option value="REFUNDED">Refunded</option>
                        </select>
                      </div>
                    </div>

                    {actionLoading && (
                      <p className="text-sm text-blue-600">
                        Saving changes...
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultationBookings;
