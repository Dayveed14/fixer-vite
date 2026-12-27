import { useEffect, useRef } from "react";
import { setFestiveEnabled, useFestive } from "./season";
import "./festive.css";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ---------- Banner (above the header) ---------- */

export function FestiveBanner() {
  const { enabled } = useFestive();
  if (!enabled) return null;
  return (
    <div className="festive-banner" role="region" aria-label="Season's greetings">
      <p className="festive-banner__text">
        <span aria-hidden="true">🎄</span> Merry Christmas &amp; Happy New Year{" "}
        <span className="festive-banner__from">from everyone at Fixer</span> <span aria-hidden="true">✨</span>
      </p>
      <button type="button" className="festive-banner__off" onClick={() => setFestiveEnabled(false)}>
        Turn off effects
      </button>
    </div>
  );
}

/* ---------- Twinkling lights (along the bottom edge of the header) ---------- */

const BULBS = 28;

export function FestiveLights() {
  const { enabled } = useFestive();
  if (!enabled) return null;
  return (
    <div className="festive-lights" aria-hidden="true">
      <svg className="festive-lights__wire" viewBox="0 0 100 10" preserveAspectRatio="none">
        <path d="M0 2 Q 3.57 9 7.14 2 T 14.28 2 T 21.42 2 T 28.56 2 T 35.7 2 T 42.84 2 T 49.98 2 T 57.12 2 T 64.26 2 T 71.4 2 T 78.54 2 T 85.68 2 T 92.82 2 T 100 2" />
      </svg>
      {Array.from({ length: BULBS }, (_, i) => (
        <span
          key={i}
          // Colour order chosen so neighbours differ, and phones (every other
          // bulb hidden) still get all four colours.
          className={`festive-bulb festive-bulb--${(i + Math.floor(i / 2)) % 4}`}
          style={{ left: `${((i + 0.5) / BULBS) * 100}%`, animationDelay: `${(i * 0.37) % 2.4}s` }}
        />
      ))}
    </div>
  );
}

/* ---------- Falling snow (canvas over the page, never blocks clicks) ---------- */

export function FestiveSnow() {
  const { enabled } = useFestive();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.("2d");
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let flakes = [];
    let frame = 0;
    let last = performance.now();

    const makeFlake = (anywhere) => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -10,
      r: 1.2 + Math.random() * 2.6,
      speed: 18 + Math.random() * 38, // px per second
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.55 + Math.random() * 0.4,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Fewer flakes on small screens (and lighter on phones' batteries).
      const target = Math.round(Math.min(110, Math.max(35, (width * height) / 14000)));
      flakes = Array.from({ length: target }, () => makeFlake(true));
    };

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      // White flakes with a soft blue edge, so they show on white and dark sections.
      ctx.shadowColor = "rgba(79, 106, 240, 0.45)";
      ctx.shadowBlur = 3;
      for (const f of flakes) {
        f.phase += dt;
        f.y += f.speed * dt;
        f.x += Math.sin(f.phase) * f.drift * dt;
        if (f.y - f.r > height) Object.assign(f, makeFlake(false));
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    // Don't burn battery in a background tab.
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);

  if (!enabled || prefersReducedMotion()) return null;
  return <canvas ref={canvasRef} className="festive-snow" aria-hidden="true" />;
}

/* ---------- Turn back on (only after a visitor switched it off) ---------- */

export function FestiveRestore() {
  const { active, enabled } = useFestive();
  if (!active || enabled) return null;
  return (
    <button
      type="button"
      className="festive-restore"
      onClick={() => setFestiveEnabled(true)}
      aria-label="Turn festive effects back on"
      title="Turn festive effects back on">
      <span aria-hidden="true">❄</span>
    </button>
  );
}
