const CountryServices = () => {
  return (
    <div className="p-8 w-full">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">
            Pricing Settings - Country Services
          </h2>
          <p className="text-gray-500 text-sm">
            This page controls which services are available in each country.
          </p>
        </div>

        <button className="bg-primary text-white px-6 py-2 rounded-full">
          + Add Country Service
        </button>
      </div>

      {/* Empty State */}
      <div className="flex flex-col items-center justify-center mt-24 text-center">

        {/* Illustration Box */}
        <div className="w-40 h-40 bg-[#F4EAEA] rounded-full flex items-center justify-center mb-6">
          <div className="w-20 h-24 bg-white rounded shadow flex flex-col items-center justify-center gap-2">
            <div className="w-10 h-2 bg-primary rounded"></div>
            <div className="w-8 h-2 bg-gray-300 rounded"></div>
            <div className="w-6 h-2 bg-gray-300 rounded"></div>
          </div>
        </div>

        <h3 className="text-lg font-medium">
          No Country Services Added Yet
        </h3>

        <p className="text-gray-500 text-sm mt-2 max-w-md">
          Add country services to control which services are available in each country.
        </p>

      </div>

    </div>
  );
};

export default CountryServices;