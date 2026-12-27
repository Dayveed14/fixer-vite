/*
 * When the Christmas & New Year decorations show.
 * On by themselves from 1 December to 6 January (Lagos time doesn't matter at this scale).
 * VITE_FESTIVE=on / off in Vercel forces them on or off all year.
 * Add ?festive=on to any page address to preview them outside the season (?festive=off hides them).
 */
export function festiveMode(now = new Date()) {
  try {
    const q = new URLSearchParams(window.location.search).get("festive");
    if (q === "on" || q === "off") sessionStorage.setItem("mm_festive", q);
    const preview = sessionStorage.getItem("mm_festive");
    if (preview === "on") return true;
    if (preview === "off") return false;
  } catch {
    /* storage blocked: fall through to the date */
  }
  const forced = import.meta.env.VITE_FESTIVE;
  if (forced === "on") return true;
  if (forced === "off") return false;
  const m = now.getMonth(); // 0 = January
  const d = now.getDate();
  return m === 11 || (m === 0 && d <= 6);
}

/** "christmas" up to 26 December, then "newyear". */
export function festivePhase(now = new Date()) {
  return now.getMonth() === 11 && now.getDate() <= 26 ? "christmas" : "newyear";
}

/** The season's year, so a banner closed last December shows again next December. */
export function seasonKey(now = new Date()) {
  return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
}

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
