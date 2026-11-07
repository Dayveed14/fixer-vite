import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

// LiveKit needs real media devices and WebRTC; stand-ins show what the
// page passes to it.
vi.mock("@livekit/components-styles", () => ({}));
vi.mock("@livekit/components-react", () => ({
  PreJoin: ({ defaults, joinLabel, onSubmit }) => (
    <div data-testid="prejoin" data-username={defaults.username}>
      <button onClick={() => onSubmit({ videoEnabled: true, audioEnabled: false, videoDeviceId: "cam-1", username: defaults.username })}>
        {joinLabel}
      </button>
    </div>
  ),
  LiveKitRoom: ({ serverUrl, token, video, audio, onDisconnected, children }) => (
    <div data-testid="room" data-url={serverUrl} data-token={token} data-video={JSON.stringify(video)} data-audio={JSON.stringify(audio)}>
      {children}
      <button onClick={() => onDisconnected()}>Leave</button>
    </div>
  ),
  VideoConference: () => <div>conference</div>,
}));
vi.mock("../../api/video.api", () => ({ getVideoCallToken: vi.fn() }));
import { getVideoCallToken } from "../../api/video.api";
import VideoCall from "./VideoCall";

const pass = (o = {}) => ({
  token: "jwt-1",
  url: "wss://fixer.livekit.cloud",
  name: "Ada Lovelace",
  role: "customer",
  booking_reference: "#BK1044",
  ...o,
});

function renderCall(role = "user") {
  localStorage.setItem("user", JSON.stringify({ id: 3, role }));
  return render(
    <MemoryRouter initialEntries={["/call/44"]}>
      <Routes>
        <Route path="/call/:bookingId" element={<VideoCall />} />
        <Route path="/userappointment/:id" element={<p>appointment page</p>} />
        <Route path="/technician/appointments" element={<p>technician appointments</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => getVideoCallToken.mockReset());

describe("in-app video call", () => {
  it("checks the call, shows the lobby, then joins with a fresh pass and the chosen devices", async () => {
    getVideoCallToken.mockResolvedValueOnce(pass()).mockResolvedValueOnce(pass({ token: "jwt-2" }));
    const user = userEvent.setup();
    renderCall();

    expect(await screen.findByTestId("prejoin")).toHaveAttribute("data-username", "Ada Lovelace");
    expect(screen.getByRole("heading", { name: "Video call · #BK1044" })).toBeInTheDocument();
    expect(getVideoCallToken).toHaveBeenCalledWith("44");

    await user.click(screen.getByRole("button", { name: "Join call" }));
    const room = await screen.findByTestId("room");
    expect(room).toHaveAttribute("data-token", "jwt-2");
    expect(room).toHaveAttribute("data-url", "wss://fixer.livekit.cloud");
    expect(JSON.parse(room.dataset.video)).toEqual({ deviceId: "cam-1" });
    expect(JSON.parse(room.dataset.audio)).toBe(false);
    expect(screen.getByText("conference")).toBeInTheDocument();
  });

  it("leaving offers rejoin, and Done goes back to the appointment", async () => {
    getVideoCallToken.mockResolvedValue(pass());
    const user = userEvent.setup();
    renderCall();
    await user.click(await screen.findByRole("button", { name: "Join call" }));
    await user.click(await screen.findByRole("button", { name: "Leave" }));
    expect(screen.getByText("You've left the call")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.getByText("appointment page")).toBeInTheDocument();
  });

  it("too early: shows when it opens and lets you check again", async () => {
    const early = Object.assign(new Error("Your call is on Tue 3 Nov at 10:00am. You can join from 9:45am."), {
      code: "TOO_EARLY",
      status: 409,
    });
    getVideoCallToken.mockRejectedValueOnce(early).mockResolvedValueOnce(pass());
    const user = userEvent.setup();
    renderCall();
    expect(await screen.findByText("It's not time yet")).toBeInTheDocument();
    expect(screen.getByText(/You can join from 9:45am/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Check again" }));
    expect(await screen.findByTestId("prejoin")).toBeInTheDocument();
  });

  it.each(["NOT_PAID", "CANCELLED", "FORBIDDEN"])("%s: explains and offers no retry", async (code) => {
    getVideoCallToken.mockRejectedValueOnce(Object.assign(new Error(`message for ${code}`), { code, status: 403 }));
    renderCall();
    expect(await screen.findByText("You can't join this call")).toBeInTheDocument();
    expect(screen.getByText(`message for ${code}`)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Check again" })).not.toBeInTheDocument();
  });

  it("a technician's back link goes to their appointments", async () => {
    getVideoCallToken.mockResolvedValueOnce(pass({ role: "technician" }));
    renderCall("technician");
    await screen.findByTestId("prejoin");
    expect(screen.getByRole("link", { name: /back/i })).toHaveAttribute("href", "/technician/appointments");
  });
});
