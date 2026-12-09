import { it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

vi.mock("../api/client", () => ({ default: { get: vi.fn() } }));
import api from "../api/client";
import Blog from "./Blog";

it("category buttons match the article categories and filter the list", async () => {
  api.get.mockResolvedValueOnce({
    data: [
      { id: 1, slug: "surges", title: "Protect Your Laptop From Power Surges", category: "Hardware", excerpt: "x", created_at: "2026-12-01" },
      { id: 2, slug: "phishing", title: "Spot a Phishing Message", category: "Security", excerpt: "y", created_at: "2026-11-24" },
    ],
  });
  const user = userEvent.setup();
  render(
    <HelmetProvider>
      <MemoryRouter>
        <Blog />
      </MemoryRouter>
    </HelmetProvider>,
  );
  expect(await screen.findByText("Protect Your Laptop From Power Surges")).toBeInTheDocument();
  for (const c of ["Hardware", "Software", "Networking", "Security", "Maintenance"]) {
    expect(screen.getByRole("button", { name: c })).toBeInTheDocument();
  }
  await user.click(screen.getByRole("button", { name: "Security" }));
  expect(screen.getByText("Spot a Phishing Message")).toBeInTheDocument();
  expect(screen.queryByText("Protect Your Laptop From Power Surges")).not.toBeInTheDocument();
});
