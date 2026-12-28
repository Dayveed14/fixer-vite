import { useState } from "react";
import { Link } from "react-router-dom";
import { setAppointmentStatus, startRemoteSession, takeDeviceIn } from "../../api/technician.api";
import { callPath } from "../../api/video.api";
import { whatsappNumber } from "./jobs";
import { mapsLink, visitAddress } from "../../utils/bookingTypes";

const MESHCENTRAL_WEB_URL = import.meta.env.VITE_MESHCENTRAL_WEB_URL || "";

/**
 * The right "start" for each kind of call:
 *  - remote support → MeshCentral invite (emailed to the customer)
 *  - voice          → the technician calls the customer (phone / WhatsApp)
 *  - video          → join the in-app video call (the customer is notified)
 *  - visit          → address, map and phone; take the device away if needed
 * Plus "Mark completed" / "Mark missed" — no amount needed.
 */
export default function AppointmentActions({ booking, onChanged }) {
  const [panel, setPanel] = useState(null); // "call" | "remote" | "visit" | "takein" | null
  const [device, setDevice] = useState({ device: "Laptop", brand: booking.device || "", fault: booking.issue_summary || "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (booking.status !== "confirmed") return <span className="cell-sub">—</span>;

  const run = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const startRemote = () =>
    run(async () => {
      await startRemoteSession(booking.id);
      setPanel("remote");
    });

  const finish = (status) =>
    run(async () => {
      await setAppointmentStatus(booking.id, status);
      onChanged?.();
    });

  const takeIn = (e) => {
    e.preventDefault();
    run(async () => {
      await takeDeviceIn(booking.id, device);
      onChanged?.();
    });
  };

  const isVisit = booking.support_type === "visit";
  const wa = whatsappNumber(booking.customer_phone);

  return (
    <div className="tj-actions">
      <div className="row-actions">
        {booking.support_type === "remote_desktop" && (
          <button className="tech-action-btn primary" disabled={busy} onClick={startRemote}>
            {busy && !panel ? "Starting…" : "Start remote session"}
          </button>
        )}
        {booking.support_type === "voice" && (
          <button
            className="tech-action-btn primary"
            onClick={() => setPanel(panel === "call" ? null : "call")}>
            Call customer
          </button>
        )}
        {booking.support_type === "video" && (
          <Link className="tech-action-btn primary" to={callPath(booking.id)}>
            Join video call
          </Link>
        )}
        {isVisit && (
          <>
            <button className="tech-action-btn primary" onClick={() => setPanel(panel === "visit" ? null : "visit")}>
              Address and phone
            </button>
            <button className="tech-action-btn" onClick={() => setPanel(panel === "takein" ? null : "takein")}>
              Take device for repair
            </button>
          </>
        )}
        <button className="tech-action-btn" disabled={busy} onClick={() => finish("completed")}>
          Mark completed
        </button>
        <button className="tech-action-btn danger" disabled={busy} onClick={() => finish("missed")}>
          Mark missed
        </button>
      </div>

      {panel === "takein" && (
        <form className="tj-panel tj-panel--column" onSubmit={takeIn} aria-label="Take device for repair">
          <span>
            Use this if the device must leave with you. It's added to Shipments with no pickup fee, and this visit is
            completed.
          </span>
          <label htmlFor={`ti-type-${booking.id}`}>Device type</label>
          <select id={`ti-type-${booking.id}`} value={device.device} onChange={(e) => setDevice((d) => ({ ...d, device: e.target.value }))}>
            {["Laptop", "Desktop PC", "Smartphone", "Tablet", "Other"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <label htmlFor={`ti-brand-${booking.id}`}>Brand and model</label>
          <input id={`ti-brand-${booking.id}`} maxLength={120} value={device.brand} onChange={(e) => setDevice((d) => ({ ...d, brand: e.target.value }))} />
          <label htmlFor={`ti-fault-${booking.id}`}>What's wrong</label>
          <textarea id={`ti-fault-${booking.id}`} rows={2} maxLength={500} value={device.fault} onChange={(e) => setDevice((d) => ({ ...d, fault: e.target.value }))} />
          <button className="tech-action-btn primary" disabled={busy || !device.brand.trim() || !device.fault.trim()}>
            {busy ? "Saving…" : "Take device"}
          </button>
        </form>
      )}

      {isVisit && panel === "visit" && (
        <div className="tj-panel">
          <span>{visitAddress(booking)}</span>
          <a className="tech-action-btn" href={mapsLink(booking)} target="_blank" rel="noreferrer">
            Open map
          </a>
        </div>
      )}

      {(panel === "call" || panel === "visit") && (
        <div className="tj-panel" role="region" aria-label="Call the customer">
          {booking.customer_phone ? (
            <>
              <span className="tj-phone">{booking.customer_phone}</span>
              <a className="tech-action-btn primary" href={`tel:${booking.customer_phone.replace(/\s+/g, "")}`}>
                Call now
              </a>
              {wa && (
                <a className="tech-action-btn" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
              )}
            </>
          ) : (
            <span>No phone number on file. Ask the admin for the customer's contact.</span>
          )}
        </div>
      )}

      {panel === "remote" && (
        <div className="tj-panel" role="status">
          <span>Invite sent — the customer has the link by email.</span>
          {MESHCENTRAL_WEB_URL && (
            <a href={MESHCENTRAL_WEB_URL} target="_blank" rel="noreferrer" className="tech-action-btn primary">
              Open MeshCentral
            </a>
          )}
        </div>
      )}

      {error && <p className="manage-error">{error}</p>}
    </div>
  );
}
