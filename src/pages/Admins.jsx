const Admins = () => {
  return (
    <div className="p-8 w-full text-center">

      {/* Header */}
      <div className="flex justify-between items-center text-left">
        <div>
          <h2 className="text-2xl font-semibold">
            Admin Management
          </h2>
          <p className="text-gray-500 text-sm">
            Manage platform admins and their access
          </p>
        </div>

        <button className="bg-primary text-white px-6 py-2 rounded-full">
          Add Administrator
        </button>
      </div>

      {/* Empty State */}
      <div className="mt-20 flex flex-col items-center">

  <img
    src="/admin-icon.png"
    alt="role illustration"
    className="w-40 h-auto mb-6"
  />

        <h3 className="text-lg font-semibold">
          Add Administrator
        </h3>

        <p className="text-gray-500 text-sm max-w-md">
          Your administrators will have access to the dashboard and will be able to perform certain tasks on the admin dashboard
        </p>
      </div>

    </div>
  );
};

export default Admins;