import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { AuthProvider } from "../context/AuthContext";

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AuthProvider>
      <div className="flex min-h-screen bg-[#F7F7F7]">
        <div className="hidden w-[260px] shrink-0 border-r bg-white lg:block">
          <Sidebar />
        </div>

        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}

        <div className="min-w-0 flex-1">
          <div className="sticky top-0 z-30 border-b bg-white">
            <Topbar onMenuClick={() => setSidebarOpen(true)} />
          </div>

          <main className="min-w-0 overflow-x-hidden p-4 sm:p-6">
            <Outlet />
          </main>
        </div>

        <div className="lg:hidden">
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        </div>
      </div>
    </AuthProvider>
  );
};

export default DashboardLayout;
