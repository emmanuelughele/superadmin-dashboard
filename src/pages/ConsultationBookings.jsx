const bookings = Array(8).fill({
  id: "#CB10267",
  name: "Sarah Musa",
  type: "Visa Consultation",
  date: "May 25, 2025",
  time: "05:43 PM",
});

const ConsultationBookings = () => {
  return (
    <div className="p-8 w-full">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">
            Consultation Bookings
          </h2>
          <p className="text-gray-500 text-sm">
            Manage and track all scheduled consultation appointments
          </p>
        </div>

        <button className="border px-5 py-2 rounded-lg text-sm">
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4 mt-6">
        <div className="card">Total Bookings<br /><b>124</b></div>
        <div className="card">Pending<br /><b>18</b></div>
        <div className="card">Confirmed<br /><b>67</b></div>
        <div className="card">Completed<br /><b>32</b></div>
        <div className="card">Cancelled<br /><b>7</b></div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mt-6 items-center">
        <span className="text-sm text-gray-500">Filter by :</span>

        <button className="filter-btn">Status</button>
        <button className="filter-btn">Consultation Type</button>
        <button className="filter-btn">Date</button>
      </div>

      {/* Table */}
      <div className="mt-6 bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">

          <thead className="bg-gray-100 text-gray-500">
            <tr>
              <th className="p-4"></th>
              <th>Booking ID</th>
              <th>Client</th>
              <th>Consultation Type</th>
              <th>Date & Time</th>
              <th>Payment</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {bookings.map((b, i) => (
              <tr key={i} className="border-t">

                <td className="p-4">
                  <input type="checkbox" />
                </td>

                <td>{b.id}</td>
                <td>{b.name}</td>
                <td>{b.type}</td>

                <td>
                  {b.date}
                  <br />
                  <span className="text-gray-400 text-xs">{b.time}</span>
                </td>

                <td className="text-red-600 font-medium">
                  {i % 2 === 0 ? "PAID" : "UNPAID"}
                </td>

                <td>
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      i === 3
                        ? "bg-green-100 text-green-600"
                        : "bg-orange-100 text-orange-600"
                    }`}
                  >
                    {i === 3 ? "Confirmed" : "Pending"}
                  </span>
                </td>

                <td>⋮</td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
};

export default ConsultationBookings;