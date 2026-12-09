import { it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

vi.mock("../../api/client", () => ({ default: { get: vi.fn() } }));
import api from "../../api/client";
import DIYSection from "./DIYSection";

// Articles come with `author`; videos with first_name / last_name.
const articles = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1, slug: `a-${i + 1}`, title: `article ${i + 1}`, category: "Hardware",
  author: `Writer ${i + 1}`, created_at: `2026-11-${String(20 - i).padStart(2, "0")}T10:00:00Z`,
}));
const videos = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1, slug: `v-${i + 1}`, title: `video ${i + 1}`, category: "Maintenance",
  first_name: "Tech", last_name: `${i + 1}`, created_at: "2026-11-10T10:00:00Z",
}));

it("featured + at most 4 related, each with its own author, and see-all links to the right tab", async () => {
  api.get.mockImplementation(async (url) => ({ data: url.includes("diy-videos") ? videos : articles }));
  const user = userEvent.setup();
  const { container } = render(<MemoryRouter><DIYSection /></MemoryRouter>);

  expect(await screen.findByText("article 1")).toBeInTheDocument();
  const related = container.querySelectorAll(".diy__related-item");
  expect(related).toHaveLength(4);
  expect(within(related[0]).getByText("Writer 2")).toBeInTheDocument(); // its own author, not the featured one's
  expect(within(related[3]).getByText("Writer 5")).toBeInTheDocument();
  expect(screen.queryByText("article 6")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "See all articles →" })).toHaveAttribute("href", "/blog");

  await user.click(screen.getByTitle("Videos"));
  expect(await screen.findByText("video 1")).toBeInTheDocument();
  expect(screen.getByText("Tech 1")).toBeInTheDocument(); // videos have no `author` field
  expect(screen.getByText("Tech 2")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "See all videos →" })).toHaveAttribute("href", "/blog?tab=videos");
});
