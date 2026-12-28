import { useEffect, useState } from "react";
import { getAllServices, saveServices } from "../api/services.api";

const WAYS = [
  ["remote", "Remote"],
  ["visit", "Visit"],
  ["pickup", "Pickup"],
];
const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40);

/** The service price list on the admin Pricing page. */
export default function AdminServices() {
  const [services, setServices] = useState(null);
  const [newName, setNewName] = useState("");
  const [state, setState] = useState({ saving: false, message: null, error: null });

  useEffect(() => {
    getAllServices()
      .then((list) => setServices(Array.isArray(list) ? list : []))
      .catch((err) => setState((s) => ({ ...s, error: `Couldn't load services: ${err.message}` })));
  }, []);

  const update = (id, patch) => setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const add = (e) => {
    e.preventDefault();
    const name = newName.trim();
    const id = slugify(name);
    if (id.length < 2 || services.some((s) => s.id === id)) {
      setState({ saving: false, message: null, error: "That service is already on the list." });
      return;
    }
    setServices((prev) => [
      ...prev,
      { id, name, category: "Hardware", labour: "", remote: false, visit: true, pickup: true, note: "", active: true },
    ]);
    setNewName("");
  };

  const save = async () => {
    setState({ saving: true, message: null, error: null });
    try {
      const result = await saveServices(
        services.map((s) => ({ ...s, labour: s.labour === "" || s.labour === null ? null : Number(s.labour) })),
      );
      setServices(result.services);
      setState({ saving: false, message: result.message, error: null });
    } catch (err) {
      setState({ saving: false, message: null, error: err.message });
    }
  };

  return (
    <section className="pricing-section" aria-labelledby="pricing-services">
      <h2 id="pricing-services">Services</h2>
      <p className="pricing-help">
        Customers pay the labour price upfront for remote jobs and visits. Visits also add the area's fee below as
        transport. Leave labour empty for pickup-only jobs you quote after diagnosis.
      </p>
      {services && (
        <>
          <div className="admin-table-wrapper">
            <table className="admin-table pricing-zones">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Category</th>
                  <th>Labour (₦)</th>
                  <th>Can be done by</th>
                  <th>Note to customers</th>
                  <th>Offered</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id} className={s.active ? "" : "pricing-off"}>
                    <td>
                      <input aria-label={`${s.id} name`} value={s.name} maxLength={120} onChange={(e) => update(s.id, { name: e.target.value })} />
                    </td>
                    <td>
                      <input aria-label={`${s.name} category`} list="service-categories" value={s.category} maxLength={40}
                        onChange={(e) => update(s.id, { category: e.target.value })} />
                    </td>
                    <td>
                      <input aria-label={`${s.name} labour`} type="number" min="500" step="500" value={s.labour ?? ""}
                        placeholder="Quoted" onChange={(e) => update(s.id, { labour: e.target.value })} />
                    </td>
                    <td>
                      {WAYS.map(([key, label]) => (
                        <label key={key} style={{ display: "block", whiteSpace: "nowrap" }}>
                          <input type="checkbox" aria-label={`${s.name} ${label}`} checked={Boolean(s[key])}
                            onChange={(e) => update(s.id, { [key]: e.target.checked })} />{" "}
                          {label}
                        </label>
                      ))}
                    </td>
                    <td>
                      <textarea aria-label={`${s.name} note`} rows={2} maxLength={300} value={s.note}
                        style={{ width: "100%", minWidth: 180, font: "inherit" }} onChange={(e) => update(s.id, { note: e.target.value })} />
                    </td>
                    <td>
                      <input aria-label={`Offer ${s.name}`} type="checkbox" checked={Boolean(s.active)}
                        onChange={(e) => update(s.id, { active: e.target.checked })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <datalist id="service-categories">
              {[...new Set(services.map((s) => s.category))].map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <form className="pricing-add" onSubmit={add}>
            <input aria-label="New service name" placeholder="New service, e.g. Hinge repair" value={newName} maxLength={120}
              onChange={(e) => setNewName(e.target.value)} />
            <button className="shp-btn shp-btn--ghost" type="submit" disabled={!newName.trim()}>
              Add service
            </button>
          </form>
        </>
      )}
      <div className="pricing-savebar">
        <button className="shp-btn" onClick={save} disabled={state.saving || !services}>
          {state.saving ? "Saving…" : "Save services"}
        </button>
        {state.message && <span className="pricing-ok" role="status">{state.message}</span>}
        {state.error && <span className="pricing-err" role="alert">{state.error}</span>}
      </div>
    </section>
  );
}
