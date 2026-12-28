import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import BookService from "./BookService";
import ServicePrices from "./ServicePrices";

vi.mock("react-paystack", () => ({
  usePaystackPayment: () => (options) => options.onSuccess({ reference: options.config.reference }),
}));
vi.mock("./components/Navbar", () => ({ default: () => null }));
vi.mock("./components/Footer", () => ({ default: () => null }));
vi.mock("./SEO", () => ({ default: () => null }));
vi.mock("../api/services.api", () => ({ getServices: vi.fn() }));
vi.mock("../api/shipments.api", () => ({ getDispatchZones: vi.fn() }));
vi.mock("../api/payments.api", () => ({ initializePayment: vi.fn() }));
vi.mock("../api/bookings.api", () => ({ createBooking: vi.fn(), getBookingSlots: vi.fn() }));
import { getServices } from "../api/services.api";
import { getDispatchZones } from "../api/shipments.api";
import { initializePayment } from "../api/payments.api";
import { createBooking, getBookingSlots } from "../api/bookings.api";

const SERVICES = [
  { id: "office_install", name: "Microsoft Office installation", category: "Software", labour: 10000, remote: true, visit: true, pickup: false, note: "Office licence not included." },
  { id: "ram", name: "RAM replacement", category: "Hardware", labour: 7000, remote: false, visit: true, pickup: true, note: "The part is extra." },
  { id: "screen", name: "Screen replacement", category: "Specialist repairs", labour: null, remote: false, visit: false, pickup: true, note: "" },
];

function Where() {
  const location = useLocation();
  return <p data-testid="where">{JSON.stringify([location.pathname + location.search, location.state])}</p>;
}
const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/bookservice" element={<BookService />} />
        <Route path="/services" element={<ServicePrices />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-02T09:00:00Z")); // Mon 10:00 Abuja
  localStorage.setItem("user", JSON.stringify({ id: 3, first_name: "Ada", email: "ada@example.com", phone: "08031112222", role: "user" }));
  [getServices, getDispatchZones, initializePayment, createBooking, getBookingSlots].forEach((m) => m.mockReset());
  getServices.mockResolvedValue(SERVICES);
  getDispatchZones.mockResolvedValue({ zones: [{ id: "lugbe", name: "Lugbe", group: "Satellite towns", fee: 4000 }] });
  getBookingSlots.mockResolvedValue({ available: ["09:00", "11:00"] });
});
afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

async function toReview(user) {
  await user.click(await screen.findByRole("radio", { name: /we come to you/i }));
  await user.click(screen.getByRole("button", { name: "Continue" }));
  await user.type(screen.getByLabelText(/brand and model/i), "HP 840");
  expect(screen.getByLabelText(/phone number/i)).toHaveValue("08031112222");
  expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled(); // no area or address yet
  await user.selectOptions(screen.getByLabelText(/your area/i), "lugbe");
  await user.type(screen.getByLabelText(/address we should come to/i), "12 Test Street");
  await user.click(screen.getByRole("button", { name: "Continue" }));
  await user.type(screen.getByLabelText("Date"), "2026-11-03");
  await user.click(await screen.findByRole("button", { name: "11:00 AM" }));
  await user.click(screen.getByRole("button", { name: "Continue" }));
}

describe("booking a service", () => {
  it("visit: shows labour + transport, pays the server's amount and confirms", async () => {
    initializePayment.mockResolvedValueOnce({ reference: "FXB_v", amount_kobo: 1100000, currency: "NGN", email: "ada@example.com" });
    createBooking.mockResolvedValueOnce({ id: 9, booking_reference: "#BK1009" });
    const user = userEvent.setup();
    renderAt("/bookservice?service=ram");
    await toReview(user);

    expect(getBookingSlots).toHaveBeenCalledWith("2026-11-03", "visit");
    expect(screen.getByText("Transport to Lugbe").parentElement).toHaveTextContent("₦4,000");
    await user.click(screen.getByRole("button", { name: /pay ₦11,000/i }));

    expect(initializePayment).toHaveBeenCalledWith({
      purpose: "booking", service_id: "ram", mode: "visit", booking_date: "2026-11-03", booking_time: "11:00",
      phone: "08031112222", zone: "lugbe", address: "12 Test Street",
    });
    expect(createBooking).toHaveBeenCalledWith(expect.objectContaining({ support_type: "visit", payment_reference: "FXB_v", device: "HP 840" }));
    expect(await screen.findByText("#BK1009")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view booking/i })).toHaveAttribute("href", "/userappointment/9");
  });

  it("goes back to the times if the slot was just taken", async () => {
    initializePayment.mockRejectedValueOnce(Object.assign(new Error("Someone has just taken that time."), { code: "SLOT_TAKEN" }));
    const user = userEvent.setup();
    renderAt("/bookservice?service=ram");
    await toReview(user);
    await user.click(screen.getByRole("button", { name: /pay/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/just taken/);
    expect(screen.getByLabelText("Date")).toHaveValue("2026-11-03");
    expect(createBooking).not.toHaveBeenCalled();
  });

  it("if confirming fails after payment, retries with the same payment", async () => {
    initializePayment.mockResolvedValueOnce({ reference: "FXB_r", amount_kobo: 1100000, currency: "NGN", email: "a@b.c" });
    createBooking.mockRejectedValueOnce(new Error("Try again.")).mockResolvedValueOnce({ id: 9, booking_reference: "#BK1009" });
    const user = userEvent.setup();
    renderAt("/bookservice?service=ram");
    await toReview(user);
    await user.click(screen.getByRole("button", { name: /pay/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("FXB_r");
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /retry confirmation/i }));
    expect(await screen.findByText("#BK1009")).toBeInTheDocument();
    expect(initializePayment).toHaveBeenCalledTimes(1);
  });

  it("remote: no address asked, labour only", async () => {
    const user = userEvent.setup();
    renderAt("/bookservice?service=office_install");
    await user.click(await screen.findByRole("radio", { name: /remote/i }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.queryByLabelText(/your area/i)).not.toBeInTheDocument();
    await user.type(screen.getByLabelText(/brand and model/i), "Dell");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.type(screen.getByLabelText("Date"), "2026-11-03");
    await user.click(await screen.findByRole("button", { name: "9:00 AM" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("button", { name: /pay ₦10,000/i })).toBeInTheDocument();
  });

  it("pickup hands over to the pickup form with the fault filled in", async () => {
    const user = userEvent.setup();
    renderAt("/bookservice?service=screen");
    await user.click(await screen.findByRole("radio", { name: /we collect it/i }));
    await user.click(screen.getByRole("button", { name: /continue to pickup/i }));
    expect(JSON.parse(screen.getByTestId("where").textContent)).toEqual(["/mailin", { fault: "Screen replacement" }]);
  });

  it("without a service, lists them all", async () => {
    const user = userEvent.setup();
    renderAt("/bookservice");
    await user.click(await screen.findByRole("button", { name: "Book RAM replacement" }));
    expect(await screen.findByRole("heading", { level: 1, name: "RAM replacement" })).toBeInTheDocument();
  });
});

describe("public price list", () => {
  it("shows prices, and sends signed-out visitors to sign in and back", async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderAt("/services");
    expect(await screen.findByText("₦7,000")).toBeInTheDocument();
    expect(screen.getByText("Quote after diagnosis")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Book RAM replacement" }));
    expect(JSON.parse(screen.getByTestId("where").textContent)).toEqual(["/login", { from: "/bookservice?service=ram" }]);
  });

  it("offers a retry if prices don't load", async () => {
    getServices.mockRejectedValueOnce(new Error("offline"));
    const user = userEvent.setup();
    renderAt("/services");
    expect(await screen.findByRole("alert")).toHaveTextContent(/offline/);
    await user.click(screen.getByRole("button", { name: /try again/i }));
    await waitFor(() => expect(screen.getByText("₦7,000")).toBeInTheDocument());
  });
});
