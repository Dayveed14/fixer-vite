import api from "./client";

// Writing an article or searching YouTube takes a while (AI + photos).
const LONG = { timeout: 180000 };

/** What's set up for automatic content, and the recent runs. */
export const getAutomationStatus = () => api.get("/api/automation/status").then((r) => r.data);

/** Write (and publish, unless the server is set to drafts) an article now. */
export const writeArticleNow = () => api.post("/api/automation/article", {}, LONG).then((r) => r.data);

/** Find YouTube DIY videos now; they're saved as drafts. */
export const findVideosNow = () => api.post("/api/automation/videos", {}, LONG).then((r) => r.data);

/** YouTube video id from a stored video_url, or null. */
export function youtubeId(url) {
  const m = String(url || "").match(
    /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#].*)?$/,
  );
  return m ? m[1] : null;
}

/** Publish the ten ready-written starter guides (skips any already there). */
export const addStarterArticles = () =>
  api.post("/api/automation/starter-articles", {}, LONG).then((r) => r.data);
