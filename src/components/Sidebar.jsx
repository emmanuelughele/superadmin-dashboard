import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  CreditCard,
  Settings,
  User,
  Globe,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
  const location = useLocation();
  const { hasPermission, loading, logout } = useAuth();

  useEffect(() => {
    onClose();
  }, [location.pathname]);

  const [openBlog, setOpenBlog] = useState(true);
  const [openUsers, setOpenUsers] = useState(false);
  const [openPricing, setOpenPricing] = useState(true);
  const [openAdmin, setOpenAdmin] = useState(true);

  const isActive = (path) => location.pathname.startsWith(path);

  // Avoid showing incomplete navigation while permissions are loading.
  if (loading) {
    return (
      <aside className={`fixed inset-y-0 left-0 z-50 w-[260px] overflow-y-auto bg-[#F4F4F4] px-6 py-6 transition-transform duration-200 lg:static lg:z-auto lg:h-screen lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <img src="/Logo.svg" alt="logo" className="h-8 mb-10" />
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-24 rounded bg-gray-200" />
          <div className="h-9 rounded bg-gray-200" />
          <div className="h-9 rounded bg-gray-200" />
          <div className="h-9 rounded bg-gray-200" />
        </div>
      </aside>
    );
  }

  const canView = (permission) => hasPermission(permission);

  const blogLinks = [
    { label: "Posts", path: "/dashboard/posts", permission: "blog.manage" },
    { label: "Blog Categories", path: "/dashboard/categories", permission: "blog_categories.manage" },
  ].filter((item) => canView(item.permission));

  const userLinks = [
    { label: "Consultation Bookings", path: "/dashboard/consultations", permission: "consultations.view" },
    { label: "Service Payments", path: "/dashboard/payments-service", permission: "payments.view" },
  ].filter((item) => canView(item.permission));

  const pricingLinks = [
    { label: "Country Services", path: "/dashboard/country-services", permission: "services.manage" },
    { label: "Service Pricing", path: "/dashboard/service-pricing", permission: "pricing.manage" },
    { label: "Consultation Pricing", path: "/dashboard/consultation-pricing", permission: "cms.manage" },
    { label: "Installment Plans", path: "/dashboard/installments", permission: "installment_plans.manage" },
    { label: "Discount Codes", path: "/dashboard/discounts", permission: "discount_codes.manage" },
  ].filter((item) => canView(item.permission));

  const adminLinks = [
    { label: "Admins", path: "/dashboard/admins", permission: "users.manage" },
    { label: "Role Management", path: "/dashboard/roles", permission: "users.manage" },
  ].filter((item) => canView(item.permission));

  const renderSubLinks = (links) => (
    <div className="ml-8 mt-2 space-y-2 border-l border-gray-300 pl-4">
      {links.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`sub-link ${
            isActive(item.path) ? "sub-active" : ""
          }`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 flex h-dvh min-h-0 w-[260px] flex-col justify-between overflow-y-auto overscroll-contain bg-[#F4F4F4] px-6 py-6 transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div>
        <img src="/Logo.svg" alt="logo" className="h-8 mb-10" />

        <p className="text-xs text-gray-400 mb-4 tracking-wide">
          MAIN MENU
        </p>

        <div className="space-y-3">
          {canView("reports.view") && (
            <Link
              to="/dashboard"
              className={`sidebar-link ${
                location.pathname === "/dashboard" ? "active" : ""
              }`}
            >
              <LayoutDashboard size={18} />
              <span>Overview</span>
            </Link>
          )}

          {blogLinks.length > 0 && (
            <div>
              <div
                onClick={() => setOpenBlog(!openBlog)}
                className="sidebar-link flex justify-between items-center cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <MessageSquare size={18} />
                  <span>Blog Management</span>
                </div>
                <ChevronDown size={16} className={`transition-transform ${openBlog ? "" : "-rotate-90"}`} />
              </div>
              {openBlog && renderSubLinks(blogLinks)}
            </div>
          )}

          {userLinks.length > 0 && (
            <div>
              <div
                onClick={() => setOpenUsers(!openUsers)}
                className="sidebar-link flex justify-between items-center cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Users size={18} />
                  <span>Users & Bookings</span>
                </div>
                <ChevronDown size={16} className={`transition-transform ${openUsers ? "" : "-rotate-90"}`} />
              </div>
              {openUsers && renderSubLinks(userLinks)}
            </div>
          )}

          {canView("payments.view") && (
            <Link
              to="/dashboard/payments"
              className={`sidebar-link ${
                isActive("/dashboard/payments") ? "active" : ""
              }`}
            >
              <CreditCard size={18} />
              <span>Payments</span>
            </Link>
          )}

          {pricingLinks.length > 0 && (
            <div>
              <div
                onClick={() => setOpenPricing(!openPricing)}
                className="sidebar-link flex justify-between items-center cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Settings size={18} />
                  <span>Pricing Settings</span>
                </div>
                <ChevronDown size={16} className={`transition-transform ${openPricing ? "" : "-rotate-90"}`} />
              </div>
              {openPricing && renderSubLinks(pricingLinks)}
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="my-6 border-t" />

        <p className="text-xs text-gray-400 mb-4 tracking-wide">
          SETTINGS
        </p>

        {adminLinks.length > 0 && (
          <div>
            <div
              onClick={() => setOpenAdmin(!openAdmin)}
              className="sidebar-link flex justify-between items-center cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <User size={18} />
                <span>Admin Management</span>
              </div>
              <ChevronDown size={16} className={`transition-transform ${openAdmin ? "" : "-rotate-90"}`} />
            </div>
            {openAdmin && renderSubLinks(adminLinks)}
          </div>
        )}

        {canView("cms.manage") && (
          <Link
            to="/dashboard/settings"
            className={`sidebar-link ${
              isActive("/dashboard/settings") ? "active" : ""
            }`}
          >
            <Globe size={18} />
            <span>Website Settings</span>
          </Link>
        )}

        <Link
          to="/dashboard/profile"
          className={`sidebar-link ${
            isActive("/dashboard/profile") ? "active" : ""
          }`}
        >
          <User size={18} />
          <span>Profile</span>
        </Link>

        <button
          type="button"
          onClick={logout}
          className="sidebar-link mt-4 min-h-12 w-full justify-start px-4 py-3 text-left text-red-600 hover:bg-red-50 active:bg-red-100"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;


