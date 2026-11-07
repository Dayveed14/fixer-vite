import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

vi.mock("../../api/auth.api", () => ({
  forgotPassword: vi.fn(),
  verifyResetToken: vi.fn(),
  resetPassword: vi.fn(),
}));
import { forgotPassword, verifyResetToken, resetPassword } from "../../api/auth.api";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";

const TOKEN = "t".repeat(43);

function Where() {
  const location = useLocation();
  return <output data-testid="where">{location.pathname + location.search}</output>;
}

function renderAt(path) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/login" element={<p>sign in page</p>} />
        </Routes>
        <Where />
      </MemoryRouter>
    </HelmetProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

describe("forgot password", () => {
  it("sends the link and shows what to do next", async () => {
    forgotPassword.mockResolvedValueOnce({ message: "ok" });
    const user = userEvent.setup();
    renderAt("/forgot-password");
    await user.type(screen.getByLabelText("Email Address"), " ada@example.com ");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(forgotPassword).toHaveBeenCalledWith("ada@example.com");
    expect(await screen.findByText("Check your email 📬")).toBeInTheDocument();
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
  });

  it("checks the email before sending", async () => {
    const user = userEvent.setup();
    renderAt("/forgot-password");
    await user.type(screen.getByLabelText("Email Address"), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter the email address you signed up with.");
    expect(forgotPassword).not.toHaveBeenCalled();
  });

  it("shows server errors (e.g. too many requests)", async () => {
    forgotPassword.mockRejectedValueOnce(new Error("Too many reset requests. Please try again in a little while."));
    const user = userEvent.setup();
    renderAt("/forgot-password");
    await user.type(screen.getByLabelText("Email Address"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Too many reset requests/);
  });
});

describe("reset password", () => {
  it("takes the token out of the address bar, then sets the new password", async () => {
    verifyResetToken.mockResolvedValueOnce({ valid: true, email: "ad•••@example.com" });
    resetPassword.mockResolvedValueOnce({ message: "done" });
    localStorage.setItem("user", JSON.stringify({ id: 3, role: "user" }));
    const user = userEvent.setup();
    renderAt(`/reset-password?token=${TOKEN}`);

    expect(await screen.findByText("ad•••@example.com")).toBeInTheDocument();
    expect(screen.getByTestId("where")).toHaveTextContent(/^\/reset-password$/);
    expect(verifyResetToken).toHaveBeenCalledWith(TOKEN);

    await user.type(screen.getByLabelText("New password"), "brand-new-pass");
    await user.type(screen.getByLabelText("Confirm new password"), "brand-new-pass");
    await user.click(screen.getByRole("button", { name: "Reset password" }));

    expect(resetPassword).toHaveBeenCalledWith({ token: TOKEN, password: "brand-new-pass" });
    expect(await screen.findByText("Password reset ✅")).toBeInTheDocument();
    expect(localStorage.getItem("user")).toBeNull();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
  });

  it("catches mismatched or short passwords before sending", async () => {
    verifyResetToken.mockResolvedValueOnce({ valid: true, email: "a•@x.co" });
    const user = userEvent.setup();
    renderAt(`/reset-password?token=${TOKEN}`);
    await user.type(await screen.findByLabelText("New password"), "short");
    await user.type(screen.getByLabelText("Confirm new password"), "short");
    await user.click(screen.getByRole("button", { name: "Reset password" }));
    expect(screen.getByRole("alert")).toHaveTextContent("8 to 72 characters");

    await user.clear(screen.getByLabelText("New password"));
    await user.type(screen.getByLabelText("New password"), "long-enough-1");
    await user.clear(screen.getByLabelText("Confirm new password"));
    await user.type(screen.getByLabelText("Confirm new password"), "long-enough-2");
    await user.click(screen.getByRole("button", { name: "Reset password" }));
    expect(screen.getByRole("alert")).toHaveTextContent("don't match");
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("an expired or used link offers a new one", async () => {
    verifyResetToken.mockRejectedValueOnce(Object.assign(new Error("expired"), { status: 400, code: "INVALID_LINK" }));
    renderAt(`/reset-password?token=${TOKEN}`);
    expect(await screen.findByText("This link doesn't work")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Send me a new link" })).toHaveAttribute("href", "/forgot-password");
  });

  it("no token at all is treated as a broken link", async () => {
    renderAt("/reset-password");
    expect(await screen.findByText("This link doesn't work")).toBeInTheDocument();
    expect(verifyResetToken).not.toHaveBeenCalled();
  });

  it("a link that expires while the form is open", async () => {
    verifyResetToken.mockResolvedValueOnce({ valid: true, email: "a•@x.co" });
    resetPassword.mockRejectedValueOnce(Object.assign(new Error("expired"), { status: 400, code: "INVALID_LINK" }));
    const user = userEvent.setup();
    renderAt(`/reset-password?token=${TOKEN}`);
    await user.type(await screen.findByLabelText("New password"), "brand-new-pass");
    await user.type(screen.getByLabelText("Confirm new password"), "brand-new-pass");
    await user.click(screen.getByRole("button", { name: "Reset password" }));
    expect(await screen.findByText("This link doesn't work")).toBeInTheDocument();
  });
});
