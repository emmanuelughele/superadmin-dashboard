const payments = Array(6).fill({
  id: "TXN-839210",
  name: "Sarah Musa",
  service: "Visa Processing",
  booking: "#CB10267",
  amount: "$20",
  method: "Stripe",
  date: "May 25, 2025",
});

const ServicePayments = () => {
  return (
    <div className="p-8 w-full">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Service Payments</h2>
          <p className="text-gray-500 text-sm">
            Track payments made for travel services
          </p>
        </div>

        <button className="border px-5 py-2 rounded-lg text-sm">
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6 mt-6">
        <div className="card">
          Total Service Payments<br />
          <b>$32,450</b>
        </div>

        <div className="card">
          Successful<br />
          <b>210</b>
        </div>

        <div className="card">
          Pending<br />
          <b>14</b>
        </div>

        <div className="card">
          Refunded<br />
          <b>5</b>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mt-6 items-center">
        <span className="text-sm text-gray-500">Filter by :</span>

        <button className="filter-btn">Service Type</button>
        <button className="filter-btn">Payment Status</button>
        <button className="filter-btn">Payment Method</button>
        <button className="filter-btn">Date</button>
      </div>

      {/* Table */}
      <div className="mt-6 bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">

          <thead className="bg-gray-100 text-gray-500">
            <tr>
              <th className="p-4"></th>
              <th>Transaction ID</th>
              <th>Client</th>
              <th>Service</th>
              <th>Booking ID</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Date</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {payments.map((p, i) => {
              let status = "Successful";
              let style = "bg-green-100 text-green-600";

              if (i === 1) {
                status = "Refunded";
                style = "bg-purple-100 text-purple-600";
              }

              if (i === 2) {
                status = "Failed";
                style = "bg-red-100 text-red-600";
              }

              return (
                <tr key={i} className="border-t">

                  <td className="p-4">
                    <input type="checkbox" />
                  </td>

                  <td>{p.id}</td>
                  <td>{p.name}</td>
                  <td>{p.service}</td>
                  <td>{p.booking}</td>
                  <td>{p.amount}</td>
                  <td>{p.method}</td>
                  <td>{p.date}</td>

                  <td>
                    <span className={`px-3 py-1 rounded-full text-xs ${style}`}>
                      • {status}
                    </span>
                  </td>

                  <td>⋮</td>

                </tr>
              );
            })}
          </tbody>

        </table>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center mt-6 text-sm text-gray-500">
        <div>
          Show result:
          <select className="ml-2 border rounded px-2 py-1">
            <option>1</option>
          </select>
        </div>

        <div className="flex gap-2 items-center">
          <span>‹</span>
          <span className="bg-gray-200 px-2 py-1 rounded">1</span>
          <span>2</span>
          <span>3</span>
          <span>…</span>
          <span>20</span>
          <span>›</span>
        </div>
      </div>

    </div>
  );
};

export default ServicePayments;