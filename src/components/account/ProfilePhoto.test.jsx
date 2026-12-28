import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, it, vi } from "vitest";
import AccountSettings from "./AccountSettings";
import { getMe, removeAvatar, uploadAvatar } from "../../api/auth.api";
import { shrinkPhoto } from "../../utils/avatarImage";

vi.mock("../../api/auth.api", () => ({ getMe: vi.fn(), uploadAvatar: vi.fn(), removeAvatar: vi.fn(), changePassword: vi.fn() }));
vi.mock("../../utils/avatarImage", () => ({ shrinkPhoto: vi.fn(async () => "small") }));

const ADA = { id: 7, first_name: "Ada", last_name: "Obi", email: "a@b.c", role: "user" };
const URL_1 = "https://res.cloudinary.com/x/1.jpg";
const stored = () => JSON.parse(localStorage.getItem("user"));
const show = () => render(<MemoryRouter><AccountSettings /></MemoryRouter>);
const pick = () => fireEvent.change(screen.getByLabelText("Profile photo"), { target: { files: [new File(["x"], "me.jpg", { type: "image/jpeg" })] } });

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.setItem("user", JSON.stringify(ADA));
  getMe.mockRejectedValue(new Error("offline"));
});

it("shows initials, then the photo once it's added", async () => {
  uploadAvatar.mockResolvedValue({ avatar_url: URL_1 });
  const { container } = show();
  expect(screen.getByText("AO")).toBeInTheDocument();
  pick();
  await waitFor(() => expect(container.querySelector(".user-avatar img")).toHaveAttribute("src", URL_1));
  expect(uploadAvatar).toHaveBeenCalledWith("small");
  expect(stored().avatar_url).toBe(URL_1);
  expect(screen.getByRole("button", { name: "Change photo" })).toBeEnabled();
});

it("removes a photo", async () => {
  localStorage.setItem("user", JSON.stringify({ ...ADA, avatar_url: URL_1 }));
  removeAvatar.mockResolvedValue({ avatar_url: null });
  show();
  fireEvent.click(screen.getByRole("button", { name: "Remove" }));
  expect(await screen.findByText("AO")).toBeInTheDocument();
  expect(stored().avatar_url).toBeNull();
});

it("says what went wrong and keeps things as they were", async () => {
  shrinkPhoto.mockRejectedValueOnce(new Error("We couldn't read that photo."));
  show();
  pick();
  expect(await screen.findByRole("alert")).toHaveTextContent("couldn't read that photo");
  expect(uploadAvatar).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Add photo" })).toBeEnabled();
});

it("picks up a photo added on another device", async () => {
  getMe.mockResolvedValue({ ...ADA, avatar_url: URL_1 });
  const { container } = show();
  await waitFor(() => expect(container.querySelector(".user-avatar img")).toHaveAttribute("src", URL_1));
});
