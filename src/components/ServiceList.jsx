import { naira } from "../utils/shipmentStatus";
import "./css/ServiceList.css";

const WAYS = [
  ["remote", "Remote"],
  ["visit", "Home/office visit"],
  ["pickup", "We collect it"],
];

/** The price list, grouped by category. `onChoose(service)` handles the button. */
export default function ServiceList({ services, onChoose }) {
  const categories = [...new Set(services.map((s) => s.category))];
  return categories.map((category) => (
    <section className="svc-group" key={category} aria-label={category}>
      <h2 className="svc-group__title">{category}</h2>
      <ul className="svc-list">
        {services
          .filter((s) => s.category === category)
          .map((s) => (
            <li className="svc-item" key={s.id}>
              <div className="svc-item__info">
                <h3>{s.name}</h3>
                {s.note && <p>{s.note}</p>}
                <div className="svc-ways">
                  {WAYS.filter(([key]) => s[key]).map(([key, label]) => (
                    <span key={key}>{label}</span>
                  ))}
                </div>
              </div>
              <div className="svc-item__buy">
                <strong>{s.labour ? naira(s.labour) : "Quote after diagnosis"}</strong>
                <button type="button" onClick={() => onChoose(s)} aria-label={`Book ${s.name}`}>
                  Book
                </button>
              </div>
            </li>
          ))}
      </ul>
    </section>
  ));
}
