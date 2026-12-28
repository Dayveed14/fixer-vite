import { useCallback, useEffect, useState } from "react";
import { addIncomeEntry, getIncome, removeIncomeEntry } from "../api/income.api";
import { ENTRY_KINDS, changeLabel, dayLabel, incomeRows, lineDetail, monthLabel, shiftMonth, signedNaira, thisMonth, today } from "../utils/income";
import "./IncomePanel.css";

function EntryForm({ job, onSaved, onClose }) {
  const [f, setF] = useState({ kind: "part", amount: "", note: "", date: today() });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await addIncomeEntry({ ...f, amount: Number(f.amount), note: f.note.trim(), ...(job && { job: { type: job.type, id: job.id } }) });
      onSaved(f.date.slice(0, 7));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="inc-form" onSubmit={submit}>
      <h3>{job ? `Add to ${job.reference}` : "Add a cost or cash received"}</h3>
      <label>
        What is it?
        <select value={f.kind} onChange={set("kind")}>
          {ENTRY_KINDS.map((k) => (
            <option key={k.value} value={k.value}>
              {k.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Amount (₦)
        <input type="number" inputMode="decimal" min="1" step="any" required value={f.amount} onChange={set("amount")} />
      </label>
      <label className="inc-form__wide">
        What for?
        <input required maxLength={200} value={f.note} onChange={set("note")} placeholder="e.g. 8GB DDR4 RAM" />
      </label>
      <label>
        Date
        <input type="date" required max={today()} value={f.date} onChange={set("date")} />
      </label>
      {f.kind === "refund" && <p className="inc-form__wide inc-note">Cancelled bookings and failed repairs are already left out. Only add other refunds.</p>}
      {error && (
        <p className="inc-form__wide pay-error" role="alert">
          {error}
        </p>
      )}
      <div className="inc-form__wide inc-form__actions">
        <button type="submit" className="inc-btn inc-btn--main" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
        <button type="button" className="inc-btn" disabled={busy} onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** What Fixer kept this month, and how it adds up. */
export default function IncomePanel() {
  const [month, setMonth] = useState(thisMonth);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(null); // null | { job? }
  const [showLines, setShowLines] = useState(false);

  const load = useCallback(async (m) => {
    setError("");
    try {
      setData(await getIncome(m));
    } catch (err) {
      setError(err.message || "Couldn't load income.");
    }
  }, []);

  useEffect(() => {
    load(month);
  }, [month, load]);

  const saved = (savedMonth) => {
    setAdding(null);
    setShowLines(true);
    if (savedMonth === month) load(month);
    else setMonth(savedMonth);
  };

  const remove = async (line) => {
    if (!window.confirm(`Remove "${line.title}" (${signedNaira(line.income)})?`)) return;
    try {
      await removeIncomeEntry(line.entry_id);
    } catch (err) {
      setError(err.message);
    }
    load(month);
  };

  const t = data?.totals;
  const change = data && changeLabel(data.change_percent, data.month);

  return (
    <section className="inc" aria-label="Income">
      <div className="inc-head">
        <h2>Income</h2>
        <div className="inc-month">
          <button type="button" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}>
            ‹
          </button>
          <strong>{monthLabel(month)}</strong>
          <button type="button" aria-label="Next month" disabled={month >= thisMonth()} onClick={() => setMonth(shiftMonth(month, 1))}>
            ›
          </button>
        </div>
      </div>

      {error && (
        <p className="pay-error" role="alert">
          {error}
        </p>
      )}
      {!data && !error && <p className="pay-note">Working out your income…</p>}

      {data && (
        <>
          <div className="inc-body">
            <div className="inc-total">
              <strong className={t.income < 0 ? "is-minus" : ""}>{signedNaira(t.income)}</strong>
              {change && <span>{change}</span>}
            </div>
            <dl className="inc-rows">
              {incomeRows(t).map((r) => (
                <div key={r.key}>
                  <dt>{r.label}</dt>
                  <dd>{signedNaira(r.amount)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="inc-note">
            Customers paid {signedNaira(t.paid)} through Paystack.
            {t.transport > 0 && ` ${signedNaira(t.transport)} of it was for pickup, delivery and transport, so it isn't counted as income.`}
            {t.returned > 0 && ` ${signedNaira(t.returned)} was for cancelled, failed or deleted jobs, so it isn't counted either.`}
          </p>

          {data.can_add ? (
            <div className="inc-form__actions">
              <button type="button" className="inc-btn inc-btn--main" onClick={() => setAdding({})}>
                Add a cost or cash received
              </button>
              {data.lines.length > 0 && (
                <button type="button" className="inc-btn" aria-expanded={showLines} onClick={() => setShowLines(!showLines)}>
                  {showLines ? "Hide details" : "See details"}
                </button>
              )}
            </div>
          ) : (
            <p className="pay-error">To add parts and other costs, run the 2026-12-28c_income.sql migration.</p>
          )}
          {adding && <EntryForm key={adding.job?.reference || "new"} job={adding.job} onSaved={saved} onClose={() => setAdding(null)} />}

          {showLines && data.lines.length > 0 && (
            <ul className="inc-lines">
              {data.lines.map((l) => (
                <li key={l.id}>
                  <span className="inc-lines__date">{dayLabel(l.date)}</span>
                  <span className="inc-lines__what">
                    {l.title}
                    <small>{lineDetail(l)}</small>
                  </span>
                  <strong className={l.income < 0 ? "is-minus" : ""}>{signedNaira(l.income)}</strong>
                  {l.entry_id ? (
                    <button type="button" className="inc-link" aria-label={`Remove ${l.title}`} onClick={() => remove(l)}>
                      Remove
                    </button>
                  ) : l.job && data.can_add ? (
                    <button type="button" className="inc-link" aria-label={`Add a cost to ${l.job.reference}`} onClick={() => setAdding({ job: l.job })}>
                      Add cost
                    </button>
                  ) : (
                    <span />
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
