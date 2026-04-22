import { useState } from "react";

const payments = Array(6).fill({
  id: "TXN-839210",
  name: "Sarah Musa",
  service: "Visa Processing",
  booking: "#CB10267",
  amount: "$20",
  method: "Stripe",
  date: "May 25, 2025",
});

const Payments = () => {
  const [openMenu, setOpenMenu] = useState(null);

  return (
    <div className="p-8 w-full">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Payments</h2>
          <p className="text-gray-500 text-sm">
            Manage and track all financial transactions across the platform.
          </p>
        </div>

        <button className="border px-5 py-2 rounded-lg text-sm">
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6 mt-6">
        <div className="card">
          Total Revenue <br />
          <b>$85,320</b>
        </div>

        <div className="card">
          Successful Payments <br />
          <b>430</b>
        </div>

        <div className="card">
          Pending <br />
          <b>21</b>
        </div>

        <div className="card">
          Refunded <br />
          <b>5</b>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mt-6 items-center">
        <span className="text-sm text-gray-500">Filter by :</span>

        <button className="filter-btn">Payment Type</button>
        <button className="filter-btn">Status</button>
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
                <tr key={i} className="border-t relative">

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

                  {/* Status */}
                  <td>
                    <span className={`px-3 py-1 rounded-full text-xs ${style}`}>
                      • {status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="relative">
                    <button
                      onClick={() =>
                        setOpenMenu(openMenu === i ? null : i)
                      }
                      className="text-xl"
                    >
                      ⋮
                    </button>

                    {/* Dropdown */}
                    {openMenu === i && (
                      <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg border z-50">

                        <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                          View
                        </button>

                        <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                          Issue Refund
                        </button>

                        <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                          Download Receipt
                        </button>

                      </div>
                    )}
                  </td>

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

export default Payments;