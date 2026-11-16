import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Overview from "./pages/Overview";
import DashboardLayout from "./layout/DashboardLayout";

import BlogPosts from "./pages/BlogPosts";
import CreatePost from "./pages/CreatePost";
import BlogCategories from "./pages/BlogCategories";
import ConsultationBookings from "./pages/ConsultationBookings";
import ConsultationPricing from "./pages/ConsultationPricing";
import ServicePayments from "./pages/ServicePayments";
import Payments from "./pages/Payments";
import CountryServices from "./pages/CountryServices";
import ServicePricing from "./pages/ServicePricing";
import Installments from "./pages/Installments";
import DiscountCodes from "./pages/DiscountCodes";
import Admins from "./pages/Admins";
import Roles from "./pages/Roles";
import WebsiteSettings from "./pages/WebsiteSettings";
import Profile from "./pages/Profile";

import ForgotPassword from "./pages/ForgotPassword";
import OTPVerification from "./pages/OTPVerification";
import ResetPassword from "./pages/ResetPassword";

import PermissionGate from "./components/PermissionGate";

const ProtectedPage = ({ permission, title, children }) => (
  <PermissionGate permission={permission} title={title}>
    {children}
  </PermissionGate>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<OTPVerification />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route
            index
            element={
              <ProtectedPage permission="reports.view" title="Dashboard overview">
                <Overview />
              </ProtectedPage>
            }
          />

          <Route
            path="posts"
            element={
              <ProtectedPage permission="blog.manage" title="Blog posts">
                <BlogPosts />
              </ProtectedPage>
            }
          />

          <Route
            path="create-post"
            element={
              <ProtectedPage permission="blog.manage" title="Create blog post">
                <CreatePost />
              </ProtectedPage>
            }
          />

          <Route
            path="categories"
            element={
              <ProtectedPage permission="blog_categories.manage" title="Blog categories">
                <BlogCategories />
              </ProtectedPage>
            }
          />

          <Route
            path="consultations"
            element={
              <ProtectedPage permission="consultations.view" title="Consultation bookings">
                <ConsultationBookings />
              </ProtectedPage>
            }
          />
          <Route
            path="consultation-pricing"
            element={
              <ProtectedPage permission="cms.manage" title="Consultation pricing">
                <ConsultationPricing />
              </ProtectedPage>
            }
          />


          <Route
            path="payments-service"
            element={
              <ProtectedPage permission="payments.view" title="Service payments">
                <ServicePayments />
              </ProtectedPage>
            }
          />

          <Route
            path="payments"
            element={
              <ProtectedPage permission="payments.view" title="Payments">
                <Payments />
              </ProtectedPage>
            }
          />

          <Route
            path="country-services"
            element={
              <ProtectedPage permission="services.manage" title="Country services">
                <CountryServices />
              </ProtectedPage>
            }
          />

          <Route
            path="service-pricing"
            element={
              <ProtectedPage permission="pricing.manage" title="Service pricing">
                <ServicePricing />
              </ProtectedPage>
            }
          />

          <Route
            path="installments"
            element={
              <ProtectedPage permission="installment_plans.manage" title="Installment plans">
                <Installments />
              </ProtectedPage>
            }
          />

          <Route
            path="discounts"
            element={
              <ProtectedPage permission="discount_codes.manage" title="Discount codes">
                <DiscountCodes />
              </ProtectedPage>
            }
          />

          <Route
            path="admins"
            element={
              <ProtectedPage permission="users.manage" title="Admin management">
                <Admins />
              </ProtectedPage>
            }
          />

          <Route
            path="roles"
            element={
              <ProtectedPage permission="users.manage" title="Role management">
                <Roles />
              </ProtectedPage>
            }
          />

          <Route
            path="settings"
            element={
              <ProtectedPage permission="cms.manage" title="Website settings">
                <WebsiteSettings />
              </ProtectedPage>
            }
          />

          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
