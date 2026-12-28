import { lazy, Suspense } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import "./components/css/App.css";
import AdminRoutes from "./components/AdminRoutes";
import UserPrivateRoutes from "./components/UserPrivateRoutes";
import TechnicianPrivateRoutes from "./components/TechnicianPrivateRoutes";
import BookCall from "./components/BookCall";
import BookService from "./components/BookService";
import ServicePrices from "./components/ServicePrices";
import MailIn from "./components/MailIn";
import Shipment from "./components/Shipment";
import Home from "./components/Home";
import Diagnosis from "./components/Diagnosis";
import AdminDiagnosis from "./components/AdminDiagnosis";
import ScrollToHash from "./components/components/ScrollToHash";
import Login from "./components/Login";
import Register from "./components/Register";
import UserArticle from "./components/UserArticle";
import UserVideo from "./components/UserVideo";
import UserDashboard from "./dashboard/UserDashboard";
import AdminDashboard from "./dashboard/AdminDashboard";
import TechnicianDashboard from "./dashboard/TechnicianDashboard";
import TechnicianJobs from "./dashboard/TechnicianJobs";
import TechnicianAppointments from "./dashboard/TechnicianAppointments";
import TechnicianRepairs from "./dashboard/TechnicianRepairs";
import TechnicianHistory from "./dashboard/TechnicianHistory";
import TechnicianSettings from "./dashboard/TechnicianSettings";
import UserSettings from "./dashboard/UserSettings";
import AdminSettings from "./dashboard/AdminSettings";
import AdminPricing from "./dashboard/AdminPricing";
import AdminMyJobs from "./dashboard/AdminMyJobs";
import AdminArticles from "./dashboard/AdminArticles";
import UserLayout from "./dashboard/UserLayout";
import AdminLayout from "./dashboard/AdminLayout";
import TechnicianLayout from "./dashboard/TechnicianLayout";
import RegisterDevice from "./dashboard/RegisterDevice";
import AdminBookings from "./dashboard/AdminBookings";
import AdminTechnicians from "./dashboard/AdminTechnicians";
import AdminUsers from "./dashboard/AdminUsers";
import AdminTickets from "./dashboard/AdminTickets";
import AdminTicketDetail from "./dashboard/AdminTicketDetail";
import AdminTicketEdit from "./dashboard/AdminTicketEdit";
import AddArticle from "./dashboard/AddArticle";
import AddUsers from "./dashboard/AddUsers";
import EditUser from "./dashboard/EditUser";
import AdminPayments from "./dashboard/AdminPayments";
import Article from "./dashboard/Article";
import EditArticle from "./dashboard/EditArticle";
import AdminVideos from "./dashboard/AdminVideos";
import AdminShipments from "./dashboard/AdminShipments";
import AddVideo from "./dashboard/AddVideo";
import EditVideo from "./dashboard/EditVideo";
import AboutFixer from "./components/AboutFixer"
import Blog from "./components/Blog"
import ContactUs from "./components/ContactUs"
import ShipmentPolicy from "./components/ShipmentPolicy"
import Help from "./components/Help"
import PrivacyPolicy from "./components/PrivacyPolicy"
import Cookies from "./components/Cookies"
import UserAppointments from "./dashboard/UserAppointments"
import UserAppointmentDetail from "./dashboard/UserAppointmentDetail"
import UserJobDetail from "./dashboard/UserJobDetail"
import UserShipments from "./dashboard/UserShipments"
import SignedInRoutes from "./components/SignedInRoutes"
import ForgotPassword from "./components/auth/ForgotPassword"
import ResetPassword from "./components/auth/ResetPassword"

// The video call (LiveKit) is only downloaded when someone opens a call.
const VideoCall = lazy(() => import("./components/call/VideoCall"));
const callFallback = <div className="fixer-call-loading">Opening your call…</div>;
function App() {
  return (
    <>
      <ScrollToHash />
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
        </Routes>
      </>
  );
}
export default App;
