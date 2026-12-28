// UserAppointmentDetail.jsx
// Detail view for a single booking, linked from UserAppointments' "View" button.

import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { callPath } from "../api/video.api";
import api from "../api/client";
import { bookingLabel, cancelWarning, formatBookingDate, visitAddress } from "../utils/bookingTypes";
import { naira } from "../utils/shipmentStatus";
import "./TechnicianShared.css";
import "./UserAppointmentDetail.css";



function badgeClass(status) {
  switch (status?.toLowerCase()) {
    case "pending":
      return "badge pending";
    case "confirmed":
      return "badge confirmed";
    case "completed":
      return "badge completed";
    case "cancelled":
    case "missed":
      return "badge cancelled";
    default:
      return "badge";
  }
}

const UserAppointmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await api.get(`/api/bookings/${id}`);
      setBooking(res.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 404) {
        setError("Appointment not found.");
      } else {
        setError("Failed to load this appointment. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm(cancelWarning(booking))) return;

    setCancelling(true);

    try {
      await api.patch(`/api/bookings/${id}/status`, {
        status: "cancelled",
      });
      setBooking((prev) => ({ ...prev, status: "cancelled" }));
    } catch (err) {
      window.alert(`We couldn't cancel this: ${err.message}`);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="tech-page">
        <p className="dashboard-loading">Loading appointment...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tech-page">
        <p className="dashboard-error">{error}</p>
        <Link to="/user/appointments" className="tech-action-btn">
          Back to Appointments
        </Link>
      </div>
    );
  }

  const canCancel =
    booking.status === "pending" || booking.status === "confirmed";
  const isOwner = user?.id === booking.user_id;

  return (
    <div className="tech-page">
      <div className="tech-page-header">
        <div>
          <button
            className="back-link"
            onClick={() => navigate("/user/appointments")}>
            ← Back to Appointments
          </button>
          <h1>{booking.booking_reference}</h1>
          <p>Booked {new Date(booking.created_at).toLocaleDateString()}</p>
        </div>
        <span className={badgeClass(booking.status)}>{booking.status}</span>
      </div>

      <div className="detail-grid">
        <div className="tech-panel detail-card">
          <h3>Appointment</h3>

          <div className="detail-row">
            <span>Type</span>
            <strong>
              {bookingLabel(booking)}
            </strong>
          </div>

          <div className="detail-row">
            <span>Date</span>
            <strong>{formatBookingDate(booking.booking_date)}</strong>
          </div>

          {booking.support_type === "visit" && (
            <div className="detail-row">
              <span>We'll come to</span>
              <strong>{visitAddress(booking)}</strong>
            </div>
          )}

          {booking.support_type === "remote_desktop" && (
            <div className="detail-row">
              <span>How it works</span>
              <strong>We'll email you a link to start the session</strong>
            </div>
          )}

          {booking.support_type === "video" && (
            <div className="detail-row">
              <span>Video call</span>
              {booking.status === "confirmed" ? (
                <span className="video-join">
                  <Link to={callPath(booking.id)} className="tech-action-btn primary">
                    Join video call
                  </Link>
                  <small>In the app. Opens 15 minutes before your time.</small>
                </span>
              ) : (
                <strong>{booking.status === "pending" ? "Available once confirmed" : "Closed"}</strong>
              )}
            </div>
          )}

          {booking.support_type === "voice" && (
            <div className="detail-row">
              <span>How it works</span>
              <strong>Your technician will call you</strong>
            </div>
          )}

          <div className="detail-row">
            <span>Time</span>
            <strong>{booking.booking_time?.slice(0, 5)}</strong>
          </div>

          <div className="detail-row">
            <span>Duration</span>
            <strong>{booking.support_type === "visit" ? "Up to 2 hours" : `${booking.duration} min`}</strong>
          </div>

          <div className="detail-row">
            <span>Device</span>
            <strong>{booking.device || "—"}</strong>
          </div>

          <div className="detail-row">
            <span>Issue</span>
            <strong>{booking.issue_summary || "—"}</strong>
          </div>
        </div>

        <div className="tech-panel detail-card">
          <h3>Technician</h3>

          {booking.technician_name ? (
            <>
              <div className="detail-row">
                <span>Name</span>
                <strong>{booking.technician_name}</strong>
              </div>

              {booking.technician_email && (
                <div className="detail-row">
                  <span>Email</span>
                  <strong>
                    <a href={`mailto:${booking.technician_email}`}>
                      {booking.technician_email}
                    </a>
                  </strong>
                </div>
              )}

              {booking.technician_phone && (
                <div className="detail-row">
                  <span>Phone</span>
                  <strong>{booking.technician_phone}</strong>
                </div>
              )}
            </>
          ) : (
            <p className="dashboard-empty">
              Not assigned yet. We'll notify you once a technician is confirmed.
            </p>
          )}

          <h3 className="section-gap">Payment</h3>

          <div className="detail-row">
            <span>Amount</span>
            <strong>{naira(booking.amount)}</strong>
          </div>

          {booking.support_type === "visit" && (
            <div className="detail-row">
              <span>Made up of</span>
              <strong>
                {naira(booking.labour_amount)} labour + {naira(booking.transport_fee)} transport
              </strong>
            </div>
          )}

          <div className="detail-row">
            <span>Status</span>
            <strong className="capitalize">{booking.payment_status}</strong>
          </div>
        </div>
      </div>

      {isOwner && canCancel && (
        <div className="detail-actions">
          <button
            className="tech-action-btn danger"
            disabled={cancelling}
            onClick={handleCancel}>
            {cancelling ? "Cancelling..." : "Cancel Appointment"}
          </button>
        </div>
      )}

      {booking.ticket_id && (
        <div className="detail-actions">
          <Link
            to={`/userjob/${booking.ticket_id}`}
            className="tech-action-btn primary">
            View Linked Repair Job
          </Link>
        </div>
      )}
    </div>
  );
};

export default UserAppointmentDetail;
