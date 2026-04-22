const discounts = [
  {
    code: "STUDY10",
    type: "Percentage",
    value: "10%",
    applies: "Study Visa",
    name: "Nil",
    expiry: "March 13, 2026",
  },
];

const DiscountCodes = () => {
  return (
    <div className="p-8 w-full">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">
            Pricing Settings - Discount Codes
          </h2>
          <p className="text-gray-500 text-sm">
            Create promotional discounts for services
          </p>
        </div>

        <button className="bg-primary text-white px-6 py-2 rounded-full">
          Create Discount
        </button>
      </div>

      {/* Table */}
      <div className="mt-6 bg-white rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-500">
            <tr>
              <th className="p-4 text-left">Code</th>
              <th>Discount Type</th>
              <th>Value</th>
              <th>Applies To</th>
              <th>Individual’s Name</th>
              <th>Expiry</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {discounts.map((item, i) => (
              <tr key={i} className="border-t">
                <td className="p-4">{item.code}</td>
                <td>{item.type}</td>
                <td>{item.value}</td>
                <td>{item.applies}</td>
                <td>{item.name}</td>
                <td>{item.expiry}</td>
                <td>
                  <span className="toggle on"></span>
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

export default DiscountCodes;