import { useCallback, useEffect, useState } from "react";
import { addStarterArticles, findVideosNow, getAutomationStatus, writeArticleNow } from "../api/automation.api";
import "./ContentAutomationPanel.css";

const when = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("en-NG", { timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
};

const COPY = {
  article: {
    title: "Weekly AI article",
    schedule: (s) =>
      `Every Monday morning a new article is written by AI and ${s.article_status === "draft" ? "saved as a draft for you to review" : "published automatically"}.`,
    button: "Write an article now",
    busy: "Writing… (up to a minute)",
    needs: (s) => [!s.ai && "GEMINI_API_KEY", !s.scheduled && "CONTENT_AUTOMATION_KEY (for the weekly run)", !s.photos && "PIXABAY_API_KEY (cover photos)"],
    done: (r) =>
      r.visibility === "published" ? `Published “${r.title}”.` : `Saved “${r.title}” as a draft.`,
    run: writeArticleNow,
  },
  videos: {
    title: "Weekly YouTube videos",
    schedule: (s) => `Every Monday, ${s.videos_per_run} repair tutorials are found on YouTube and saved here as drafts. Watch them, then publish or delete.`,
    button: "Find videos now",
    busy: "Searching YouTube… (up to a minute)",
    needs: (s) => [!s.ai && "GEMINI_API_KEY", !s.youtube && "YOUTUBE_API_KEY", !s.scheduled && "CONTENT_AUTOMATION_KEY (for the weekly run)"],
    done: (r) => `Added ${r.saved.length} video draft${r.saved.length === 1 ? "" : "s"}.`,
    run: findVideosNow,
  },
};

/**
 * Automatic content box for the admin Articles / Videos pages: what's
 * set up, the last few runs, and a button to run it now.
 */
export default function ContentAutomationPanel({ kind, onCreated }) {
  const copy = COPY[kind];
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    try {
      setStatus(await getAutomationStatus());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addStarters = async () => {
    setBusy("starter");
    setMessage(null);
    try {
      const r = await addStarterArticles();
      setMessage({
        tone: "ok",
        text: `Published ${r.added} starter article${r.added === 1 ? "" : "s"}${r.photos ? " with cover photos" : ""}.`,
      });
      onCreated?.();
    } catch (err) {
      setMessage({ tone: "error", text: err.message });
    } finally {
      setBusy(false);
      load();
    }
  };

  const run = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const result = await copy.run();
      setMessage({ tone: "ok", text: copy.done(result) });
      onCreated?.();
    } catch (err) {
      setMessage({ tone: "error", text: err.message });
    } finally {
      setBusy(false);
      load();
    }
  };

  if (error) return null; // older backend: no automation yet
  if (!status) return null;

  const missing = copy.needs(status).filter(Boolean);
  const runs = (status.runs || []).filter((r) => r.kind === kind).slice(0, 3);

  return (
    <section className="automation-panel" aria-label={copy.title}>
      <div className="automation-panel__text">
        <h2>
          <span className="ai-badge">AI</span> {copy.title}
        </h2>
        <p>{copy.schedule(status)}</p>
        {missing.length > 0 && (
          <p className="automation-panel__warn">Not set up yet on the server: {missing.join(", ")}.</p>
        )}
        {runs.length > 0 && (
          <ul className="automation-panel__runs">
            {runs.map((r) => (
              <li key={r.id} className={`run-${r.status}`}>
                <span>{when(r.created_at)}</span> {r.detail}
              </li>
            ))}
          </ul>
        )}
        {kind === "article" && status.starter_remaining > 0 && (
          <div className="automation-panel__starter">
            <p>
              Get the blog going with {status.starter_remaining} ready-written guides (power surges, overheating,
              batteries, scams, backups and more). They're published straight away{status.photos ? " with cover photos" : ""};
              edit or delete any of them afterwards.
            </p>
            <button type="button" className="automation-panel__btn secondary" onClick={addStarters} disabled={Boolean(busy)}>
              {busy === "starter" ? "Adding…" : `Add ${status.starter_remaining} starter articles`}
            </button>
          </div>
        )}
        {message && (
          <p className={`automation-panel__msg ${message.tone}`} role={message.tone === "error" ? "alert" : "status"}>
            {message.text}
          </p>
        )}
      </div>
      <button type="button" className="automation-panel__btn" onClick={run} disabled={Boolean(busy) || !status.ai}>
        {busy === true ? copy.busy : copy.button}
      </button>
    </section>
  );
}
