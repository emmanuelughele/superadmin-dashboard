import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  CreditCard,
  Settings,
  User,
  Globe,
} from "lucide-react";

const Sidebar = () => {
  const location = useLocation();

  const [openBlog, setOpenBlog] = useState(true);
  const [openUsers, setOpenUsers] = useState(false);
  const [openPricing, setOpenPricing] = useState(true);
  const [openAdmin, setOpenAdmin] = useState(true);

  // ✅ FIX: handles nested routes correctly
  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <aside className="w-[260px] h-screen bg-[#F4F4F4] px-6 py-6 flex flex-col justify-between">

      {/* TOP */}
      <div>
        {/* Logo */}
        <img src="/Logo.svg" alt="logo" className="h-8 mb-10" />

        {/* MAIN MENU */}
        <p className="text-xs text-gray-400 mb-4 tracking-wide">
          MAIN MENU
        </p>

        <div className="space-y-3">

          {/* Overview */}
          <Link
            to="/dashboard"
            className={`sidebar-link ${
              location.pathname === "/dashboard" ? "active" : ""
            }`}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </Link>

          {/* Blog */}
          <div>
            <div
              onClick={() => setOpenBlog(!openBlog)}
              className="sidebar-link flex justify-between items-center cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <MessageSquare size={18} />
                <span>Blog Management</span>
              </div>
              <span>{openBlog ? "▾" : "▸"}</span>
            </div>

            {openBlog && (
              <div className="ml-8 mt-2 space-y-2 border-l border-gray-300 pl-4">
                <Link
                  to="/dashboard/posts"
                  className={`sub-link ${
                    isActive("/dashboard/posts") ? "sub-active" : ""
                  }`}
                >
                  Posts
                </Link>

                <Link
                  to="/dashboard/categories"
                  className={`sub-link ${
                    isActive("/dashboard/categories") ? "sub-active" : ""
                  }`}
                >
                  Blog Categories
                </Link>
              </div>
            )}
          </div>

          {/* Users */}
          <div>
            <div
              onClick={() => setOpenUsers(!openUsers)}
              className="sidebar-link flex justify-between items-center cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Users size={18} />
                <span>Users & Bookings</span>
              </div>
              <span>{openUsers ? "▾" : "▸"}</span>
            </div>

            {openUsers && (
              <div className="ml-8 mt-2 space-y-2 border-l border-gray-300 pl-4">
                <Link
                  to="/dashboard/consultations"
                  className={`sub-link ${
                    isActive("/dashboard/consultations") ? "sub-active" : ""
                  }`}
                >
                  Consultation Bookings
                </Link>

                <Link
                  to="/dashboard/payments-service"
                  className={`sub-link ${
                    isActive("/dashboard/payments-service") ? "sub-active" : ""
                  }`}
                >
                  Service Payments
                </Link>
              </div>
            )}
          </div>

          {/* Payments */}
          <Link
            to="/dashboard/payments"
            className={`sidebar-link ${
              isActive("/dashboard/payments") ? "active" : ""
            }`}
          >
            <CreditCard size={18} />
            <span>Payments</span>
          </Link>

          {/* Pricing */}
          <div>
            <div
              onClick={() => setOpenPricing(!openPricing)}
              className="sidebar-link flex justify-between items-center cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Settings size={18} />
                <span>Pricing Settings</span>
              </div>
              <span>{openPricing ? "▾" : "▸"}</span>
            </div>

            {openPricing && (
              <div className="ml-8 mt-2 space-y-2 border-l border-gray-300 pl-4">
                <Link
                  to="/dashboard/country-services"
                  className={`sub-link ${
                    isActive("/dashboard/country-services") ? "sub-active" : ""
                  }`}
                >
                  Country Services
                </Link>

                <Link
                  to="/dashboard/service-pricing"
                  className={`sub-link ${
                    isActive("/dashboard/service-pricing") ? "sub-active" : ""
                  }`}
                >
                  Service Pricing
                </Link>

                <Link
                  to="/dashboard/installments"
                  className={`sub-link ${
                    isActive("/dashboard/installments") ? "sub-active" : ""
                  }`}
                >
                  Installment Plans
                </Link>

                <Link
                  to="/dashboard/discounts"
                  className={`sub-link ${
                    isActive("/dashboard/discounts") ? "sub-active" : ""
                  }`}
                >
                  Discount Codes
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* BOTTOM */}
      <div>
        <div className="my-6 border-t"></div>

        <p className="text-xs text-gray-400 mb-4 tracking-wide">
          SETTINGS
        </p>

        {/* Admin */}
        <div>
          <div
            onClick={() => setOpenAdmin(!openAdmin)}
            className="sidebar-link flex justify-between items-center cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <User size={18} />
              <span>Admin Management</span>
            </div>
            <span>{openAdmin ? "▾" : "▸"}</span>
          </div>

          {openAdmin && (
            <div className="ml-8 mt-2 space-y-2 border-l border-gray-300 pl-4">
              <Link
                to="/dashboard/admins"
                className={`sub-link ${
                  isActive("/dashboard/admins") ? "sub-active" : ""
                }`}
              >
                Admins
              </Link>

              <Link
                to="/dashboard/roles"
                className={`sub-link ${
                  isActive("/dashboard/roles") ? "sub-active" : ""
                }`}
              >
                Role Management
              </Link>
            </div>
          )}
        </div>

        {/* Website */}
        <Link
          to="/dashboard/settings"
          className={`sidebar-link ${
            isActive("/dashboard/settings") ? "active" : ""
          }`}
        >
          <Globe size={18} />
          <span>Website Settings</span>
        </Link>

        {/* Profile */}
        <Link
          to="/dashboard/profile"
          className={`sidebar-link ${
            isActive("/dashboard/profile") ? "active" : ""
          }`}
        >
          <User size={18} />
          <span>Profile</span>
        </Link>

      </div>

    </aside>
  );
};

export default Sidebar;