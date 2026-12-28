import { it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

vi.mock("../api/client", () => ({ getStoredUser: () => null, default: { get: vi.fn() } }));
import api from "../api/client";
import Blog from "./Blog";

const ARTICLES = [
  { id: 1, slug: "surges", title: "Protect Your Laptop From Power Surges", category: "Hardware", excerpt: "x", author: "Fixer Team", created_at: "2026-12-01" },
  { id: 2, slug: "phishing", title: "Spot a Phishing Message", category: "Security", excerpt: "y", author: "Fixer Team", created_at: "2026-11-24" },
];
const VIDEOS = [
  { id: 7, slug: "clean-fan", title: "Clean a Dusty Laptop Fan", category: "Maintenance", excerpt: "z", first_name: "Fixer", last_name: "Team", thumbnail_url: "https://i.ytimg.com/vi/x/hq.jpg", created_at: "2026-12-02" },
];

function Where() {
  const l = useLocation();
  return <output data-testid="where">{l.pathname + l.search}</output>;
}

const renderAt = (path) =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/blog" element={<Blog />} />
        </Routes>
        <Where />
      </MemoryRouter>
    </HelmetProvider>,
  );

beforeEach(() => {
  api.get.mockReset();
  api.get.mockImplementation(async (url) => ({ data: url.includes("diy-videos") ? VIDEOS : ARTICLES }));
});

it("category buttons match the article categories and filter the list", async () => {
  const user = userEvent.setup();
  renderAt("/blog");
  expect(await screen.findByText("Protect Your Laptop From Power Surges")).toBeInTheDocument();
  for (const c of ["Hardware", "Software", "Networking", "Security", "Maintenance"]) {
    expect(screen.getByRole("button", { name: c })).toBeInTheDocument();
  }
  await user.click(screen.getByRole("button", { name: "Security" }));
  expect(screen.getByText("Spot a Phishing Message")).toBeInTheDocument();
  expect(screen.queryByText("Protect Your Laptop From Power Surges")).not.toBeInTheDocument();
});

it("Videos tab lists DIY videos, linked to the video page, and is in the address", async () => {
  const user = userEvent.setup();
  renderAt("/blog");
  await screen.findByText("Protect Your Laptop From Power Surges");
  await user.click(screen.getByRole("tab", { name: "Videos" }));

  expect(await screen.findByText("Clean a Dusty Laptop Fan")).toBeInTheDocument();
  expect(screen.getByText("Clean a Dusty Laptop Fan").closest("a")).toHaveAttribute("href", "/uservideo/clean-fan");
  expect(screen.getByText("Fixer Team")).toBeInTheDocument();
  expect(screen.getByTestId("where")).toHaveTextContent("/blog?tab=videos");
  expect(screen.getByPlaceholderText("Search videos...")).toBeInTheDocument();

  // Back to articles uses the already-loaded list.
  await user.click(screen.getByRole("tab", { name: "Articles" }));
  expect(screen.getByText("Spot a Phishing Message")).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledTimes(2);
});

it("/blog?tab=videos opens straight on videos (the DIY section's link)", async () => {
  renderAt("/blog?tab=videos");
  expect(await screen.findByText("Clean a Dusty Laptop Fan")).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: "Videos" })).toHaveAttribute("aria-selected", "true");
  expect(api.get).toHaveBeenCalledWith("/api/diy-videos/published");
});

it("says so when there are no videos yet", async () => {
  api.get.mockImplementation(async (url) => ({ data: url.includes("diy-videos") ? [] : ARTICLES }));
  renderAt("/blog?tab=videos");
  expect(await screen.findByText("No videos yet.")).toBeInTheDocument();
});
