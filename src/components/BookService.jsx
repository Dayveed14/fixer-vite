import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { usePaystackPayment } from "react-paystack";
import "./css/BookCall.css";
import "./css/ServiceList.css";
import ServiceList from "./ServiceList";
import { getStoredUser } from "../api/client";
import { getServices } from "../api/services.api";
import { getDispatchZones } from "../api/shipments.api";
import { initializePayment as initializeServerPayment } from "../api/payments.api";
import { createBooking, getBookingSlots } from "../api/bookings.api";
import { naira } from "../utils/shipmentStatus";
import { formatBookingDate, VISIT_REFUND_RULE } from "../utils/bookingTypes";
import { addDays, firstBookableDate, formatSlot, hoursLabel, MAX_DAYS_AHEAD, nowInBusinessTz } from "../utils/schedule";
import useOpenSlots from "../utils/useOpenSlots";

const PAYSTACK_PUBLIC_KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;

const MODES = {
  remote: { title: "Remote", desc: "We connect to your computer over the internet. It must be able to go online." },
  visit: { title: "We come to you", desc: "At your home or office in Abuja. Allow up to 2 hours." },
  pickup: { title: "We collect it", desc: "Pay the pickup fee now. You approve a quote before any repair starts." },
};
const STEPS = ["How", "Details", "Time", "Review & Pay"];

/**
 * Book a named service (/bookservice?service=ram): how, where, when, pay.
 * The server sets the price; the amounts here are for display.
 */
export default function BookService() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const serviceId = params.get("service");
  const user = getStoredUser();

  const [services, setServices] = useState(null);
  const [zones, setZones] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const [step, setStep] = useState(1);
  const [mode, setMode] = useState("");
  const [form, setForm] = useState({ device: "", issue: "", phone: user?.phone || "", zone: "", address: "" });
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [now, setNow] = useState(() => new Date());

  const [paying, setPaying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [paymentReference, setPaymentReference] = useState(null);
  const [booked, setBooked] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getServices(), getDispatchZones()])
      .then(([list, areas]) => {
        if (cancelled) return;
        setServices(Array.isArray(list) ? list : []);
        setZones(areas?.zones || []);
      })
      .catch((err) => !cancelled && setLoadError(err.message));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const service = services?.find((s) => s.id === serviceId) || null;
  const isVisit = mode === "visit";
  const kind = isVisit ? "visit" : "booking";
  const fetchSlots = useCallback((day) => getBookingSlots(day, kind), [kind]);
  const { slots, loading: loadingSlots, refresh: refreshSlots } = useOpenSlots(date, kind, fetchSlots, now);

  // Drop a time that has just passed or been taken.
  useEffect(() => {
    if (step === 3 && time && !loadingSlots && !slots.includes(time)) setTime("");
  }, [slots, loadingSlots, time, step]);

  const openPaystack = usePaystackPayment({ publicKey: PAYSTACK_PUBLIC_KEY });

  const zone = zones.find((z) => z.id === form.zone) || null;
  const transport = isVisit && zone ? Number(zone.fee) : 0;
  const total = Number(service?.labour || 0) + transport;
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const chooseService = (s) => {
    setParams({ service: s.id });
    setMode("");
    setStep(1);
    setError(null);
  };

  const today = nowInBusinessTz(now).date;
  const minDate = firstBookableDate(kind, now) || today;
  const maxDate = addDays(today, MAX_DAYS_AHEAD);

  const detailsReady =
    form.device.trim() &&
    form.phone.replace(/\D/g, "").length >= 10 &&
    (!isVisit || (zone && form.address.trim().length >= 5));

  const go = (next) => {
    setError(null);
    setStep(next);
  };

  const fromStepOne = () => {
    if (mode === "pickup") {
      navigate("/mailin", { state: { fault: service.name } });
      return;
    }
    go(2);
  };

  const confirm = async (reference) => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await createBooking({
        support_type: mode,
        booking_date: date,
        booking_time: time,
        device: form.device.trim(),
        issue_summary: form.issue.trim() || null,
        payment_reference: reference,
      });
      setBooked(result);
    } catch (err) {
      // Safe to retry: the same payment can only ever make one booking.
      setError(`${err.message} Your payment reference is ${reference}. You can retry below, or contact support with it.`);
    } finally {
      setSubmitting(false);
    }
  };

  const pay = async () => {
    setError(null);
    setPaying(true);
    let intent;
    try {
      intent = await initializeServerPayment({
        purpose: "booking",
        service_id: service.id,
        mode,
        booking_date: date,
        booking_time: time,
        phone: form.phone.trim(),
        ...(isVisit && { zone: form.zone, address: form.address.trim() }),
      });
    } catch (err) {
      setPaying(false);
      setError(err.message);
      if (err.code === "SLOT_TAKEN") {
        setTime("");
        refreshSlots();
        setStep(3);
      }
      return;
    }

    openPaystack({
      config: {
        email: intent.email,
        amount: intent.amount_kobo,
        currency: intent.currency,
        reference: intent.reference,
        metadata: { service: service.name, mode },
      },
      onSuccess: (response) => {
        const reference = response.reference || intent.reference;
        setPaying(false);
        setPaymentReference(reference);
        confirm(reference);
      },
      onClose: () => setPaying(false),
    });
  };

  if (loadError) {
    return (
      <div className="book">
        <p className="bookcall__error" role="alert">
          We couldn't load the services: {loadError}
        </p>
        <button
          className="bookcall__btn bookcall__btn--primary"
          onClick={() => {
            setLoadError(null);
            setAttempt((n) => n + 1);
          }}>
          Try again
        </button>
      </div>
    );
  }
  if (!services) return <p>Loading services…</p>;

  if (booked) {
    return (
      <div className="bookcall__success">
        <div className="bookcall__success-icon">✓</div>
        <h2>Booking Confirmed!</h2>
        <p className="bookcall__reference">
          Reference: <strong>{booked.booking_reference}</strong>
        </p>
        <p>
          <strong>{service?.name}</strong> on <strong>{formatBookingDate(date)}</strong> at{" "}
          <strong>{formatSlot(time)}</strong> (Abuja time).
        </p>
        <p>
          {isVisit
            ? `We'll come to ${form.address}, ${zone?.name}. If your job needs a part, we'll call you on ${form.phone} to agree its price first.`
            : "Please have your computer on and connected to the internet. We'll email you a link to start the session."}
        </p>
        <Link className="bookcall__btn bookcall__btn--primary" to={`/userappointment/${booked.id}`}>
          View booking
        </Link>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="book">
        <div className="bookcall">
          <div className="bookcall__header">
            <h1 className="bookcall__title">Book a Service</h1>
          </div>
          <p className="svc-help">
            Prices are for our work. Parts, software licences and transport are extra. Not sure what's wrong? Choose
            "Diagnosis at your home or office", or <Link to="/book">talk to a technician</Link>.
          </p>
          <ServiceList services={services} onChoose={chooseService} />
        </div>
      </div>
    );
  }

  const locked = paying || submitting || Boolean(paymentReference);
  const errorBox = error && (
    <p className="bookcall__error" role="alert">
      {error}
    </p>
  );

  return (
    <div className="book">
      <div className="bookcall">
        <div className="bookcall__header">
          <h1 className="bookcall__title">{service.name}</h1>
          <div className="bookcall__steps">
            {STEPS.map((label, i) => (
              <span key={label} style={{ display: "contents" }}>
                {i > 0 && <span className="bookcall__step-line" />}
                <span className={`bookcall__step ${step >= i + 1 ? "active" : ""}`}>
                  <span className="bookcall__step-num">{i + 1}</span>
                  <span className="bookcall__step-label">{label}</span>
                </span>
              </span>
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="bookcall__body bookcall__body--form">
            <div className="bookcall__form">
              {service.note && <p className="svc-help">{service.note}</p>}
              <h3>How should we do it?</h3>
              <div className="bookcall__support-list" role="radiogroup" aria-label="How should we do it?">
                {Object.entries(MODES)
                  .filter(([key]) => service[key])
                  .map(([key, m]) => (
                    <button
                      type="button"
                      key={key}
                      role="radio"
                      aria-checked={mode === key}
                      className={`bookcall__support-card ${mode === key ? "selected" : ""}`}
                      style={{ font: "inherit", textAlign: "left", width: "100%" }}
                      onClick={() => {
                        setMode(key);
                        setTime("");
                      }}>
                      <span className="support-card__info">
                        <strong style={{ display: "block" }}>{m.title}</strong>
                        <span>{m.desc}</span>
                      </span>
                      <span className="support-card__cost">
                        {key === "pickup" ? "Pickup fee" : `${naira(service.labour)}${key === "visit" ? " + transport" : ""}`}
                      </span>
                    </button>
                  ))}
              </div>
              <div className="bookcall__form-actions">
                <button className="bookcall__btn bookcall__btn--ghost" onClick={() => setParams({})}>
                  All services
                </button>
                <button className="bookcall__btn bookcall__btn--primary" disabled={!mode} onClick={fromStepOne}>
                  {mode === "pickup" ? "Continue to pickup" : "Continue"}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="bookcall__body bookcall__body--form">
            <div className="bookcall__form">
              <div className="bookcall__field">
                <label className="bookcall__label" htmlFor="svc-device">Device brand and model</label>
                <input id="svc-device" className="bookcall__input" maxLength={60} placeholder="e.g. HP EliteBook 840 G5"
                  value={form.device} onChange={set("device")} />
              </div>
              <div className="bookcall__field">
                <label className="bookcall__label" htmlFor="svc-phone">Phone number</label>
                <input id="svc-phone" className="bookcall__input" type="tel" maxLength={30} placeholder="e.g. 0803 000 0000"
                  value={form.phone} onChange={set("phone")} />
              </div>
              {isVisit && (
                <>
                  <div className="bookcall__field">
                    <label className="bookcall__label" htmlFor="svc-zone">Your area in Abuja</label>
                    <select id="svc-zone" className="bookcall__input" value={form.zone} onChange={set("zone")}>
                      <option value="">Choose your area</option>
                      {[...new Set(zones.map((z) => z.group))].map((group) => (
                        <optgroup key={group} label={group}>
                          {zones.filter((z) => z.group === group).map((z) => (
                            <option key={z.id} value={z.id}>
                              {z.name} — {naira(z.fee)} transport
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div className="bookcall__field">
                    <label className="bookcall__label" htmlFor="svc-address">Address we should come to</label>
                    <input id="svc-address" className="bookcall__input" maxLength={300}
                      placeholder="e.g. Flat 3, 14 Aminu Kano Crescent" value={form.address} onChange={set("address")} />
                  </div>
                </>
              )}
              <div className="bookcall__field">
                <label className="bookcall__label" htmlFor="svc-issue">Anything we should know? (optional)</label>
                <textarea id="svc-issue" className="bookcall__textarea" rows={3} maxLength={2000}
                  value={form.issue} onChange={set("issue")} />
              </div>
              <div className="bookcall__form-actions">
                <button className="bookcall__btn bookcall__btn--ghost" onClick={() => go(1)}>Back</button>
                <button className="bookcall__btn bookcall__btn--primary" disabled={!detailsReady} onClick={() => go(3)}>
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bookcall__body bookcall__body--form">
            <div className="bookcall__form">
              {errorBox}
              <div className="bookcall__field">
                <label className="bookcall__label" htmlFor="svc-date">Date</label>
                <input id="svc-date" className="bookcall__input" type="date" min={minDate} max={maxDate} value={date}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value && (value < minDate || value > maxDate)) return;
                    setDate(value);
                    setTime("");
                  }} />
              </div>
              {date && (
                <>
                  <h3 className="bookcall__time-title">
                    {isVisit ? "When should we arrive?" : "Start time"} (open {hoursLabel(date)}, Abuja time)
                  </h3>
                  {loadingSlots ? (
                    <p className="bookcall__no-slots">Checking times…</p>
                  ) : slots.length === 0 ? (
                    <p className="bookcall__no-slots">No times left on this day. Please choose another date.</p>
                  ) : (
                    <div className="bookcall__time-grid">
                      {slots.map((t) => (
                        <button key={t} type="button" className={`bookcall__time-slot ${time === t ? "selected" : ""}`}
                          aria-pressed={time === t} onClick={() => setTime(t)}>
                          {formatSlot(t)}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
              <div className="bookcall__form-actions" style={{ marginTop: 20 }}>
                <button className="bookcall__btn bookcall__btn--ghost" onClick={() => go(2)}>Back</button>
                <button className="bookcall__btn bookcall__btn--primary" disabled={!date || !time} onClick={() => go(4)}>
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="bookcall__body bookcall__body--form">
            <div className="bookcall__form">
              <h3>Review & Pay</h3>
              <div className="bookcall__review-panel">
                <div className="review-item"><strong>Service:</strong> {service.name} ({MODES[mode].title.toLowerCase()})</div>
                <div className="review-item"><strong>Device:</strong> {form.device}</div>
                <div className="review-item"><strong>When:</strong> {formatBookingDate(date)} at {formatSlot(time)}</div>
                {isVisit && <div className="review-item"><strong>Address:</strong> {form.address}, {zone?.name}</div>}
                <div className="review-item"><strong>Phone:</strong> {form.phone}</div>
              </div>
              <ul className="svc-breakdown">
                <li><span>Labour</span><span>{naira(service.labour)}</span></li>
                {isVisit && <li><span>Transport to {zone?.name}</span><span>{naira(transport)}</span></li>}
                <li><span>Pay now</span><span>{naira(total)}</span></li>
              </ul>
              {service.note && <p className="bookcall__payment-note">{service.note}</p>}
              <p className="bookcall__payment-note">
                {isVisit && `${VISIT_REFUND_RULE} `}
                To change the time, <Link to="/contact">contact us</Link> as early as you can.
              </p>
              {errorBox}
              <div className="bookcall__form-actions">
                <button className="bookcall__btn bookcall__btn--ghost" disabled={locked} onClick={() => go(3)}>Back</button>
                {paymentReference ? (
                  <button className="bookcall__btn bookcall__btn--primary" disabled={submitting} onClick={() => confirm(paymentReference)}>
                    {submitting ? "Confirming..." : "Retry confirmation"}
                  </button>
                ) : (
                  <button className="bookcall__btn bookcall__btn--primary" disabled={locked} onClick={pay}>
                    {paying ? "Processing..." : `Pay ${naira(total)} with Paystack`}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
