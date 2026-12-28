# Production hardening (28 Dec 2026)

Includes the income feature.

- Page for unknown addresses instead of a blank screen.
- Dashboards and booking pages download only when opened; large images shrunk (2.4 MB → 67 KB).
- A failed read is tried once more. Bookings, payments and saves are never repeated.
- Clear message if the browser blocks the sign-in cookie.
- Security headers and long caching for assets (`vercel.json`). A tab left open across a release reloads itself.
- Shorter feature cards on phones; menu shadow no longer shows at the page edge.

Delete these old files: `src/components/img/imgg.png`, `Rectangle1.png`, `Rectangle2.png` (same folder).
