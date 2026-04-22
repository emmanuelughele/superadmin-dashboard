const Table = () => {
  return (
    <div className="bg-white mt-6 p-6 rounded-lg border">

      <h3 className="mb-4 font-semibold">Recent Bookings</h3>

      <table className="w-full text-left">

        <thead className="text-gray-400 text-sm">
          <tr>
            <th>Booking ID</th>
            <th>Client</th>
            <th>Type</th>
            <th>Date</th>
            <th>Payment</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody className="text-sm">

          <tr className="border-t">
            <td>#CB10267</td>
            <td>Sarah Musa</td>
            <td>Visa Consultation</td>
            <td>May 25</td>
            <td className="text-green-600">PAID</td>
            <td className="text-yellow-500">Pending</td>
          </tr>

        </tbody>

      </table>
    </div>
  );
};

export default Table;