// How bookings are described across the site.
export const SUPPORT_TYPE_LABELS = {
  voice: "Voice Call",
  video: "Video Call",
  remote_desktop: "Remote Support",
  visit: "Home/Office Visit",
};

/** "RAM replacement (Home/Office Visit)" or just "Voice Call". */
export function bookingLabel(booking) {
  const type = SUPPORT_TYPE_LABELS[booking.support_type] || booking.support_type;
  return booking.service_name ? `${booking.service_name} (${type})` : type;
}

export const visitAddress = (booking) => [booking.visit_address, booking.visit_area, "Abuja"].filter(Boolean).join(", ");

export const mapsLink = (booking) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(visitAddress(booking))}`;

/** DATE from the API ("2026-12-30" or an ISO timestamp) → "Wed, 30 Dec 2026". */
export function formatBookingDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? String(value)
    : d.toLocaleDateString("en-NG", { timeZone: "Africa/Lagos", weekday: "short", day: "numeric", month: "short", year: "numeric" });
}
