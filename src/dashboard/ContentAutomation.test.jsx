import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

vi.mock("../api/client", () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));
import api from "../api/client";
import { youtubeId } from "../api/automation.api";
import ContentAutomationPanel from "./ContentAutomationPanel";
import AdminVideos from "./AdminVideos";
import AdminArticles from "./AdminArticles";
import VideoPlayer from "../components/VideoPlayer";

const status = (o = {}) => ({
  ai: true,
  photos: true,
  youtube: true,
  scheduled: true,
  article_status: "published",
  every_days: 7,
  videos_per_run: 2,
  runs: [
    { id: 2, kind: "article", status: "success", detail: 'Published "Keep Cool" (800 words)', created_at: "2026-11-30T05:40:00Z" },
    { id: 1, kind: "videos", status: "failed", detail: "No suitable YouTube videos found this time.", created_at: "2026-11-30T05:41:00Z" },
  ],
  ...o,
});

beforeEach(() => vi.clearAllMocks());

describe("youtubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?t=3", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://res.cloudinary.com/x/video/upload/v1/fixer/diy/a.mp4", null],
    ["https://evil.example/watch?v=dQw4w9WgXcQ", null],
    [null, null],
  ])("%s → %s", (url, id) => expect(youtubeId(url)).toBe(id));
});

describe("VideoPlayer", () => {
  it("YouTube → privacy-enhanced embed; uploads → video element", () => {
    const { container, rerender } = render(<VideoPlayer url="https://www.youtube.com/watch?v=dQw4w9WgXcQ" title="Fan" />);
    expect(screen.getByTitle("Fan")).toHaveAttribute("src", expect.stringMatching(/^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/));
    rerender(<VideoPlayer url="https://res.cloudinary.com/x/video/upload/a.mp4" />);
    expect(container.querySelector("video")).toHaveAttribute("src", "https://res.cloudinary.com/x/video/upload/a.mp4");
  });
});

describe("automatic content panel", () => {
  it("explains the schedule and shows this kind's recent runs only", async () => {
    api.get.mockResolvedValueOnce({ data: status() });
    render(<ContentAutomationPanel kind="article" />);
    expect(await screen.findByText(/published automatically/)).toBeInTheDocument();
    expect(screen.getByText(/Published "Keep Cool"/)).toBeInTheDocument();
    expect(screen.queryByText(/No suitable YouTube/)).not.toBeInTheDocument();
  });

  it("names the Pixabay key when cover photos aren't set up", async () => {
    api.get.mockResolvedValueOnce({ data: status({ photos: false, runs: [] }) });
    render(<ContentAutomationPanel kind="article" />);
    expect(await screen.findByText(/PIXABAY_API_KEY \(cover photos\)/)).toBeInTheDocument();
  });

  it("lists what isn't set up yet", async () => {
    api.get.mockResolvedValueOnce({ data: status({ youtube: false, scheduled: false, runs: [] }) });
    render(<ContentAutomationPanel kind="videos" />);
    expect(await screen.findByText(/Not set up yet on the server: YOUTUBE_API_KEY, CONTENT_AUTOMATION_KEY/)).toBeInTheDocument();
  });

  it("write now: shows the result and refreshes the list", async () => {
    api.get.mockResolvedValue({ data: status() });
    api.post.mockResolvedValueOnce({ data: { title: "Back Up Your Phone", visibility: "published" } });
    const onCreated = vi.fn();
    const user = userEvent.setup();
    render(<ContentAutomationPanel kind="article" onCreated={onCreated} />);
    await user.click(await screen.findByRole("button", { name: "Write an article now" }));
    expect(api.post).toHaveBeenCalledWith("/api/automation/article", {}, { timeout: 180000 });
    expect(await screen.findByText("Published “Back Up Your Phone”.")).toBeInTheDocument();
    expect(onCreated).toHaveBeenCalled();
  });

  it("offers the starter articles until they're added", async () => {
    api.get.mockResolvedValueOnce({ data: status({ starter_remaining: 10 }) }).mockResolvedValue({ data: status({ starter_remaining: 0 }) });
    api.post.mockResolvedValueOnce({ data: { added: 10, skipped: 0, photos: true } });
    const onCreated = vi.fn();
    const user = userEvent.setup();
    render(<ContentAutomationPanel kind="article" onCreated={onCreated} />);
    await user.click(await screen.findByRole("button", { name: "Add 10 starter articles" }));
    expect(api.post).toHaveBeenCalledWith("/api/automation/starter-articles", {}, { timeout: 180000 });
    expect(await screen.findByText("Published 10 starter articles with cover photos.")).toBeInTheDocument();
    expect(onCreated).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /starter articles/ })).not.toBeInTheDocument();
  });

  it("no starter offer on the videos page", async () => {
    api.get.mockResolvedValueOnce({ data: status({ starter_remaining: 10 }) });
    render(<ContentAutomationPanel kind="videos" />);
    await screen.findByRole("button", { name: "Find videos now" });
    expect(screen.queryByRole("button", { name: /starter/ })).not.toBeInTheDocument();
  });

  it("shows server errors", async () => {
    api.get.mockResolvedValue({ data: status() });
    api.post.mockRejectedValueOnce(new Error("YOUTUBE_API_KEY isn't set, so videos can't be searched."));
    const user = userEvent.setup();
    render(<ContentAutomationPanel kind="videos" />);
    await user.click(await screen.findByRole("button", { name: "Find videos now" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("YOUTUBE_API_KEY");
  });

  it("button is off without the AI key; panel hidden on an older backend", async () => {
    api.get.mockResolvedValueOnce({ data: status({ ai: false }) });
    const { unmount } = render(<ContentAutomationPanel kind="article" />);
    expect(await screen.findByRole("button", { name: "Write an article now" })).toBeDisabled();
    unmount();
    api.get.mockRejectedValueOnce(new Error("Not found"));
    const { container } = render(<ContentAutomationPanel kind="article" />);
    await new Promise((r) => setTimeout(r, 0));
    expect(container).toBeEmptyDOMElement();
  });
});

describe("admin lists", () => {
  it("AI-found videos are marked and can be watched on YouTube before publishing", async () => {
    api.get.mockImplementation(async (url) =>
      url === "/api/diy-videos"
        ? { data: [{ id: 4, title: "Clean a Fan", slug: "clean-a-fan", status: "draft", source: "ai", youtube_id: "dQw4w9WgXcQ", created_at: "2026-12-01" }] }
        : { data: status() },
    );
    render(<MemoryRouter><AdminVideos /></MemoryRouter>);
    expect(await screen.findByText("Clean a Fan")).toBeInTheDocument();
    expect(screen.getByTitle("Found by the weekly YouTube automation")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Watch on YouTube/ })).toHaveAttribute("href", "https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  });

  it("AI-written articles are marked", async () => {
    api.get.mockImplementation(async (url) =>
      url === "/api/articles"
        ? { data: [{ id: 9, title: "Keep Cool", slug: "keep-cool", status: "published", source: "ai", created_at: "2026-12-01" }] }
        : { data: status() },
    );
    render(<MemoryRouter><AdminArticles /></MemoryRouter>);
    expect(await screen.findByText("Keep Cool")).toBeInTheDocument();
    expect(screen.getByTitle("Written by the weekly AI automation")).toBeInTheDocument();
  });
});
