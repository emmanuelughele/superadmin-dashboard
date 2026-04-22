const Topbar = () => {
  return (
    <div className="flex items-center justify-between bg-white px-6 py-4 border-b">

      {/* Search */}
      <input
        type="text"
        placeholder="Search"
        className="w-[300px] rounded-md border px-4 py-2"
      />

      {/* Right */}
      <div className="flex items-center gap-4">

        <div className="relative">
          🔔
          <span className="absolute -top-1 -right-1 h-2 w-2 bg-red-500 rounded-full"></span>
        </div>

        <img
          src="/profile.jpg"
          className="h-10 w-10 rounded-full object-cover"
        />

      </div>
    </div>
  );
};

export default Topbar;