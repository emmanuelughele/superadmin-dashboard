import { Link } from "react-router-dom";

const data = [
  {
    service: "Visa – Study",
    country: "Canada",
    initial: 500,
    final: 1500,
    total: 2000,
    currency: "CAD",
    range: "Jan–Mar 2026",
  },
];

const ServicePricing = () => {
  return (
    <div className="p-8 w-full">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">
            Pricing Settings - Service Pricing
          </h2>
          <p className="text-gray-500 text-sm">
            Configure pricing for services across countries
          </p>
        </div>

        <button className="bg-primary text-white px-6 py-2 rounded-full">
          + Add Service Pricing
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mt-6">
        <button className="filter-btn">Country</button>
        <button className="filter-btn">Service Type</button>
        <button className="filter-btn">Country</button>
      </div>

      {/* Table */}
      <div className="mt-6 bg-white rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-500">
            <tr>
              <th className="p-4 text-left">Service Type</th>
              <th>Country</th>
              <th>Initial</th>
              <th>Final</th>
              <th>Total</th>
              <th>Currency</th>
              <th>Date Range</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {data.map((item, i) => (
              <tr key={i} className="border-t">
                <td className="p-4">{item.service}</td>
                <td>{item.country}</td>
                <td>{item.initial}</td>
                <td>{item.final}</td>
                <td>{item.total}</td>
                <td>{item.currency}</td>
                <td>{item.range}</td>
                <td>⋮</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default ServicePricing;