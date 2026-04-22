const Installments = () => {
  return (
    <div className="p-8 w-full text-center">

      {/* Header */}
      <div className="flex justify-between items-center text-left">
        <div>
          <h2 className="text-2xl font-semibold">
            Pricing Settings - Installment Plans
          </h2>
          <p className="text-gray-500 text-sm">
            Installment Plan Configuration
          </p>
        </div>

        <button className="bg-primary text-white px-6 py-2 rounded-full">
          Create Installment Plan
        </button>
      </div>

      {/* Empty State */}
      <div className="mt-20 flex flex-col items-center">
         <img
    src="/installment-icon.png"
    alt="admin illustration"
    className="w-40 h-auto mb-6"
  />

        <h3 className="font-semibold text-lg">
          No Installment Plans Yet
        </h3>

        <p className="text-gray-500 text-sm max-w-md">
          Installment plans allow you to split service payments into multiple stages for clients.
        </p>
      </div>

    </div>
  );
};

export default Installments;