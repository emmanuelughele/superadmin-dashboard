import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Overview from "./pages/Overview";
import DashboardLayout from "./layout/DashboardLayout";

import BlogPosts from "./pages/BlogPosts";
import CreatePost from "./pages/CreatePost";
import BlogCategories from "./pages/BlogCategories";
import ConsultationBookings from "./pages/ConsultationBookings";
import ServicePayments from "./pages/ServicePayments";
import Payments from "./pages/Payments";
import CountryServices from "./pages/CountryServices";
import ServicePricing from "./pages/ServicePricing";
import Installments from "./pages/Installments";
import DiscountCodes from "./pages/DiscountCodes";
import Admins from "./pages/Admins";
import Roles from "./pages/Roles";
import WebsiteSettings from "./pages/WebsiteSettings";
import Profile from "./pages/Profile"; // ✅ IMPORTANT
import ForgotPassword from "./pages/ForgotPassword";
import OTPVerification from "./pages/OTPVerification";
import ResetPassword from "./pages/ResetPassword";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= AUTH ================= */}
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<OTPVerification />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ================= DASHBOARD ================= */}
        <Route path="/dashboard" element={<DashboardLayout />}>

          {/* Default */}
          <Route index element={<Overview />} />

          {/* Blog */}
          <Route path="posts" element={<BlogPosts />} />
          <Route path="create-post" element={<CreatePost />} />   {/* ✅ THIS WAS MISSING */}
          <Route path="categories" element={<BlogCategories />} />
 {/* NEW */}
  <Route path="consultations" element={<ConsultationBookings />} />
 {/* ✅ ADD THIS */}
  <Route path="payments-service" element={<ServicePayments />} />
{/* ADD THIS */}
  <Route path="payments" element={<Payments />} />
{/* ADD THESE */}
  <Route path="country-services" element={<CountryServices />} />
  <Route path="service-pricing" element={<ServicePricing />} />
<Route path="installments" element={<Installments />} />
<Route path="discounts" element={<DiscountCodes />} />
<Route path="admins" element={<Admins />} />
<Route path="roles" element={<Roles />} />
<Route path="settings" element={<WebsiteSettings />} />
 <Route path="profile" element={<Profile />} /> {/* ✅ THIS WAS MISSING */}
</Route>
        {/* ================= FALLBACK ================= */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;