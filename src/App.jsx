import { lazy, Suspense } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import "./components/css/App.css";
import AdminRoutes from "./components/AdminRoutes";
import UserPrivateRoutes from "./components/UserPrivateRoutes";
import TechnicianPrivateRoutes from "./components/TechnicianPrivateRoutes";
import ServicePrices from "./components/ServicePrices";
import Shipment from "./components/Shipment";
import Home from "./components/Home";
import NotFound from "./components/NotFound";
import ScrollToHash from "./components/components/ScrollToHash";
import Login from "./components/Login";
import Register from "./components/Register";
import UserArticle from "./components/UserArticle";
import UserVideo from "./components/UserVideo";
import AboutFixer from "./components/AboutFixer"
import Blog from "./components/Blog"
import ContactUs from "./components/ContactUs"
import ShipmentPolicy from "./components/ShipmentPolicy"
import Help from "./components/Help"
import PrivacyPolicy from "./components/PrivacyPolicy"
import Cookies from "./components/Cookies"
import SignedInRoutes from "./components/SignedInRoutes"
import ForgotPassword from "./components/auth/ForgotPassword"
import ResetPassword from "./components/auth/ResetPassword"

// Signed-in pages are downloaded when they're opened, so visitors to the
// public pages don't wait for the dashboards.
const BookCall = lazy(() => import("./components/BookCall"));
const BookService = lazy(() => import("./components/BookService"));
const MailIn = lazy(() => import("./components/MailIn"));
const Diagnosis = lazy(() => import("./components/Diagnosis"));
const AdminDiagnosis = lazy(() => import("./components/AdminDiagnosis"));
const UserDashboard = lazy(() => import("./dashboard/UserDashboard"));
const AdminDashboard = lazy(() => import("./dashboard/AdminDashboard"));
const TechnicianDashboard = lazy(() => import("./dashboard/TechnicianDashboard"));
const TechnicianJobs = lazy(() => import("./dashboard/TechnicianJobs"));
const TechnicianAppointments = lazy(() => import("./dashboard/TechnicianAppointments"));
const TechnicianRepairs = lazy(() => import("./dashboard/TechnicianRepairs"));
const TechnicianHistory = lazy(() => import("./dashboard/TechnicianHistory"));
const TechnicianSettings = lazy(() => import("./dashboard/TechnicianSettings"));
const UserSettings = lazy(() => import("./dashboard/UserSettings"));
const AdminSettings = lazy(() => import("./dashboard/AdminSettings"));
const AdminPricing = lazy(() => import("./dashboard/AdminPricing"));
const AdminMyJobs = lazy(() => import("./dashboard/AdminMyJobs"));
const AdminArticles = lazy(() => import("./dashboard/AdminArticles"));
const UserLayout = lazy(() => import("./dashboard/UserLayout"));
const AdminLayout = lazy(() => import("./dashboard/AdminLayout"));
const TechnicianLayout = lazy(() => import("./dashboard/TechnicianLayout"));
const RegisterDevice = lazy(() => import("./dashboard/RegisterDevice"));
const AdminBookings = lazy(() => import("./dashboard/AdminBookings"));
const AdminTechnicians = lazy(() => import("./dashboard/AdminTechnicians"));
const AdminUsers = lazy(() => import("./dashboard/AdminUsers"));
const AdminTickets = lazy(() => import("./dashboard/AdminTickets"));
const AdminTicketDetail = lazy(() => import("./dashboard/AdminTicketDetail"));
const AdminTicketEdit = lazy(() => import("./dashboard/AdminTicketEdit"));
const AddArticle = lazy(() => import("./dashboard/AddArticle"));
const AddUsers = lazy(() => import("./dashboard/AddUsers"));
const EditUser = lazy(() => import("./dashboard/EditUser"));
const AdminPayments = lazy(() => import("./dashboard/AdminPayments"));
const Article = lazy(() => import("./dashboard/Article"));
const EditArticle = lazy(() => import("./dashboard/EditArticle"));
const AdminVideos = lazy(() => import("./dashboard/AdminVideos"));
const AdminShipments = lazy(() => import("./dashboard/AdminShipments"));
const AddVideo = lazy(() => import("./dashboard/AddVideo"));
const EditVideo = lazy(() => import("./dashboard/EditVideo"));
const UserAppointments = lazy(() => import("./dashboard/UserAppointments"));
const UserAppointmentDetail = lazy(() => import("./dashboard/UserAppointmentDetail"));
const UserJobDetail = lazy(() => import("./dashboard/UserJobDetail"));
const UserShipments = lazy(() => import("./dashboard/UserShipments"));

// The video call (LiveKit) is only downloaded when someone opens a call.
const VideoCall = lazy(() => import("./components/call/VideoCall"));
const callFallback = <div className="fixer-call-loading">Opening your call…</div>;
function App() {
  return (
    <>
      <ScrollToHash />
      <Suspense fallback={<div style={{ minHeight: "100vh" }} aria-busy="true" />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<ServicePrices />} />
        <Route path="/shipment" element={<Shipment />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/userarticle/:slug" element={<UserArticle />} />
        <Route path="/uservideo/:slug" element={<UserVideo />} />
        <Route path="/about"    element={<AboutFixer />} />
        <Route path="/blog"     element={<Blog />} />
        <Route path="/contact"  element={<ContactUs />} />
        {/* Community is hidden until it has real discussions (components/Community.jsx). */}
        <Route path="/community" element={<Navigate to="/" replace />} />
        <Route path="/shipment-policy" element={<ShipmentPolicy />} />
        <Route path="/help"     element={<Help />} />
        <Route path="/privacy"  element={<PrivacyPolicy />} />
        <Route path="/cookies"  element={<Cookies />} />

        {/* User Layout */}
        {/* In-app video call: customer, technician or admin */}
        <Route element={<SignedInRoutes />}>
          <Route
            path="/call/:bookingId"
            element={
              <Suspense fallback={callFallback}>
                <VideoCall />
              </Suspense>
            }
          />
        </Route>

        <Route element={<UserPrivateRoutes />}>
        <Route element={<UserLayout />}>
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/book" element={<BookCall />} />
          <Route path="/bookservice" element={<BookService />} />
          <Route path="/mailin" element={<MailIn />} />
          <Route path="/diagnosis" element={<Diagnosis />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/registerdevice" element={<RegisterDevice />} />
          <Route path="/user/settings" element={<UserSettings />} />
          <Route path="/user/appointments" element={<UserAppointments />} />
          <Route path="/userappointment/:id" element={<UserAppointmentDetail />} />
          <Route path="/userjob/:id" element={<UserJobDetail />} />
          <Route path="/usershipments" element={<UserShipments />} />
          
        </Route>
        </Route>
        {/* Technician Layout */}
          <Route element={<TechnicianPrivateRoutes />}>
          <Route element={<TechnicianLayout />}>
              <Route path="/techniciandashboard" element={<TechnicianDashboard />} />
              <Route path="/technician/jobs" element={<TechnicianJobs />} />
              <Route path="/technician/appointments" element={<TechnicianAppointments />} />
              <Route path="/technician/repairs" element={<TechnicianRepairs />} />
              <Route path="/technician/history" element={<TechnicianHistory />} />
              <Route path="/technician/settings" element={<TechnicianSettings />} />
          </Route>
          </Route>
          {/* Admin Layout */}
          <Route element={<AdminRoutes />}>
          <Route element={<AdminLayout />}>
              <Route path="/admindashboard" element={<AdminDashboard />} />
              <Route path="/adminarticles" element={<AdminArticles />} />
              <Route path="/admin/bookings" element={<AdminBookings />} />
              <Route path="/admin/myjobs" element={<AdminMyJobs />} />
              <Route path="/admin/technicians" element={<AdminTechnicians />} />
              <Route path="/admin/diagnosis" element={<AdminDiagnosis />} />
              <Route path="/admintickets" element={<AdminTickets />} />
              <Route path="/admin/tickets/:id" element={<AdminTicketDetail />} />
              <Route path="/admin/tickets/edit/:id" element={<AdminTicketEdit />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/dashboard/admin/articles/new" element={<AddArticle />} />
              <Route path="/admin/users/new" element={<AddUsers />} />
              <Route path="/admin/users/edit/:id" element={<EditUser />} />
              <Route path="/admin/technicians/edit/:id" element={<EditUser />} />
              <Route path="/admin/payments" element={<AdminPayments />} />
              <Route path="/article/:slug" element={<Article />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
              <Route path="/adminpricing" element={<AdminPricing />} />
              <Route path="/admin/editarticle/:slug" element={<EditArticle />} />
              <Route path="/adminvideos" element={<AdminVideos />} />
              <Route path="/adminshipments" element={<AdminShipments />} />
              <Route path="/adminvideos/new" element={<AddVideo />} />
              <Route path="/admin/editvideo/:id" element={<EditVideo />} />
          </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      </>
  );
}
export default App;
