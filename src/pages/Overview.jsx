import StatsCard from "../components/StatsCard";
import Table from "../components/Table";

const Overview = () => {
  return (
    <div>

      {/* Welcome */}
      <h2 className="text-2xl font-semibold">
        Welcome back, Ehi
      </h2>

      <p className="text-gray-500 mb-6">
        Here's what's happening today
      </p>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">

        <StatsCard title="Total Bookings" value="124" />
        <StatsCard title="Pending Bookings" value="18" />
        <StatsCard title="Total Revenue" value="$32,450" />
        <StatsCard title="Active Users" value="32" />
        <StatsCard title="Active Discounts" value="2" />

      </div>

      {/* Chart Placeholder */}
      <div className="bg-white rounded-lg p-6 mt-6 h-[300px]">
        Yearly Revenue Chart (we’ll plug chart later)
      </div>

      {/* Table */}
      <Table />

    </div>
  );
};

export default Overview;