import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const DashboardLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#F7F7F7]">

      {/* Sidebar (fixed width like your design) */}
      <div className="w-[260px] shrink-0 border-r bg-white">
        <Sidebar />
      </div>

      {/* Main Section */}
      <div className="flex flex-1 flex-col">

        {/* Topbar (fixed at top of content area) */}
        <div className="sticky top-0 z-10 bg-white border-b">
          <Topbar />
        </div>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default DashboardLayout;