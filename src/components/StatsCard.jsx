const StatsCard = ({ title, value }) => {
  return (
    <div className="bg-white p-4 rounded-lg border">
      <p className="text-gray-500 text-sm">{title}</p>
      <h3 className="text-xl font-semibold mt-2">{value}</h3>
    </div>
  );
};

export default StatsCard;