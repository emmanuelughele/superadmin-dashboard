import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { AuthProvider } from "../context/AuthContext";

const DashboardLayout = () => {
  return (
    <AuthProvider>
      <div className="flex min-h-screen bg-[#F7F7F7]">
        <div className="w-[260px] shrink-0 border-r bg-white">
          <Sidebar />
        </div>

        <div className="flex flex-1 flex-col">
          <div className="sticky top-0 z-10 bg-white border-b">
            <Topbar />
          </div>

          <main className="flex-1 p-6 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </AuthProvider>
  );
};

export default DashboardLayout;
