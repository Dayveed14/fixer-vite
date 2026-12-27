import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { abujaDate, isFestiveSeason, seasonActive, seasonKey, _resetFestiveStore } from "./season";
import { FestiveBanner, FestiveLights, FestiveRestore, FestiveSnow } from "./Festive";

const at = (iso) => new Date(iso);

beforeEach(() => {
  vi.stubEnv("VITE_SEASONAL", ""); // the suite turns effects off; these tests use the real dates
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
  _resetFestiveStore();
  HTMLCanvasElement.prototype.getContext = () => null; // jsdom has no canvas
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("when it's on (Abuja time)", () => {
  it.each([
    ["2026-11-30T22:59:00Z", false, "30 Nov 23:59 in Abuja"],
    ["2026-11-30T23:00:00Z", true, "1 Dec 00:00 in Abuja (still 30 Nov in London)"],
    ["2026-12-25T12:00:00Z", true, "Christmas"],
    ["2027-01-01T00:00:00Z", true, "New Year"],
    ["2027-01-06T22:59:00Z", true, "6 Jan 23:59 in Abuja"],
    ["2027-01-06T23:00:00Z", false, "7 Jan 00:00 in Abuja"],
    ["2027-07-15T12:00:00Z", false, "July"],
  ])("%s → %s (%s)", (iso, on) => {
    expect(isFestiveSeason(at(iso))).toBe(on);
  });

  it("reads the date in Abuja, and names the season after its December", () => {
    expect(abujaDate(at("2026-12-31T23:30:00Z"))).toEqual({ year: 2027, month: 1, day: 1 });
    expect(seasonKey(at("2026-12-10T12:00:00Z"))).toBe("2026");
    expect(seasonKey(at("2027-01-05T12:00:00Z"))).toBe("2026");
    expect(seasonKey(at("2027-12-02T12:00:00Z"))).toBe("2027");
  });

  it("VITE_SEASONAL and ?festive= override the dates", () => {
    const july = at("2027-07-15T12:00:00Z");
    const christmas = at("2026-12-25T12:00:00Z");
    expect(seasonActive(july, "on")).toBe(true);
    expect(seasonActive(christmas, "off")).toBe(false);
    expect(seasonActive(christmas, undefined)).toBe(true);

    window.history.replaceState(null, "", "/?festive=on");
    expect(seasonActive(july, undefined)).toBe(true);
    window.history.replaceState(null, "", "/blog"); // preview sticks for the tab
    expect(seasonActive(july, undefined)).toBe(true);
    window.history.replaceState(null, "", "/?festive=off");
    expect(seasonActive(christmas, undefined)).toBe(false);
  });
});

function renderAll() {
  return render(
    <>
      <FestiveBanner />
      <nav data-testid="nav">
        <FestiveLights />
      </nav>
      <FestiveSnow />
      <FestiveRestore />
    </>,
  );
}

describe("on the page", () => {
  it("in season: banner, lights and snow", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(at("2026-12-27T19:00:00Z"));
    const { container } = renderAll();
    expect(screen.getByText(/Merry Christmas & Happy New Year/)).toBeInTheDocument();
    const bulbs = [...container.querySelectorAll(".festive-bulb")].map((b) => b.className.match(/--(\d)/)[1]);
    expect(bulbs.length).toBeGreaterThan(20);
    expect(bulbs.some((c, i) => i > 0 && c === bulbs[i - 1])).toBe(false); // neighbours differ
    expect(new Set(bulbs.filter((_, i) => i % 2 === 0)).size).toBe(4); // phones keep all colours
    expect(container.querySelector("canvas.festive-snow")).toBeInTheDocument();
    expect(screen.queryByLabelText("Turn festive effects back on")).not.toBeInTheDocument();
  });

  it("out of season: nothing at all", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(at("2027-01-07T08:00:00Z"));
    const { container } = renderAll();
    expect(container.querySelector(".festive-banner, .festive-lights, .festive-snow, .festive-restore")).toBeNull();
  });

  it("a visitor can turn it off (remembered), and back on", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(at("2026-12-27T19:00:00Z"));
    const user = userEvent.setup();
    const { container, unmount } = renderAll();

    await user.click(screen.getByRole("button", { name: "Turn off effects" }));
    expect(container.querySelector(".festive-banner, .festive-lights, .festive-snow")).toBeNull();
    expect(localStorage.getItem("fixer_festive_off_2026")).toBe("1");

    // Still off on the next page (fresh components, same browser).
    unmount();
    _resetFestiveStore();
    const again = renderAll();
    expect(again.container.querySelector(".festive-banner")).toBeNull();

    await user.click(screen.getByLabelText("Turn festive effects back on"));
    expect(screen.getByText(/Merry Christmas/)).toBeInTheDocument();
    expect(localStorage.getItem("fixer_festive_off_2026")).toBeNull();
  });

  it("turning it off this year doesn't switch off next December", () => {
    localStorage.setItem("fixer_festive_off_2026", "1");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(at("2027-12-02T10:00:00Z"));
    renderAll();
    expect(screen.getByText(/Merry Christmas/)).toBeInTheDocument();
  });

  it("people who ask for less motion get no snow", () => {
    const original = window.matchMedia;
    window.matchMedia = (q) => ({ matches: q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {} });
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(at("2026-12-27T19:00:00Z"));
    const { container } = renderAll();
    expect(container.querySelector(".festive-snow")).toBeNull();
    expect(screen.getByText(/Merry Christmas/)).toBeInTheDocument();
    window.matchMedia = original;
  });

  it("switches itself off when 6 January ends, in a tab left open", () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    vi.setSystemTime(at("2027-01-06T22:30:00Z"));
    renderAll();
    expect(screen.getByText(/Merry Christmas/)).toBeInTheDocument();
    act(() => {
      vi.setSystemTime(at("2027-01-06T23:31:00Z"));
      vi.advanceTimersByTime(60 * 60 * 1000);
    });
    expect(screen.queryByText(/Merry Christmas/)).not.toBeInTheDocument();
  });
});
