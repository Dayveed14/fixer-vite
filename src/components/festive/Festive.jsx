import { useState } from "react";
import { Link } from "react-router-dom";
import { FiX } from "react-icons/fi";
import Snow from "./Snow";
import { festivePhase, seasonKey } from "./season";
import "./Festive.css";

const read = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
};

const BULBS = 28;

/** String lights hung along the bottom of the header. */
export function FestiveLights() {
  return (
    <div className="festiveLights" aria-hidden="true">
      <svg className="festiveWire" viewBox="0 0 1000 20" preserveAspectRatio="none">
        <path d="M0 4 Q 17.9 16 35.7 4 T 71.4 4 T 107 4 T 143 4 T 178.6 4 T 214 4 T 250 4 T 286 4 T 321 4 T 357 4 T 393 4 T 428.6 4 T 464 4 T 500 4 T 536 4 T 571 4 T 607 4 T 643 4 T 678.6 4 T 714 4 T 750 4 T 786 4 T 821 4 T 857 4 T 893 4 T 928.6 4 T 964 4 T 1000 4" />
      </svg>
      {Array.from({ length: BULBS }, (_, i) => (
        <span key={i} className={`bulb b${i % 4}`} style={{ left: `${((i + 0.5) / BULBS) * 100}%`, animationDelay: `${(i % 7) * 0.35}s` }} />
      ))}
    </div>
  );
}

/** Snow, a holiday greeting with a scam tip, and a switch to turn the snow off. */
function Festive() {
  const key = seasonKey();
  const phase = festivePhase();
  const [snow, setSnow] = useState(read("mm_snow") !== "off");
  const [banner, setBanner] = useState(read("mm_festive_banner") !== String(key));

  const toggleSnow = () => {
    write("mm_snow", snow ? "off" : "on");
    setSnow(!snow);
  };
  const closeBanner = () => {
    write("mm_festive_banner", String(key));
    setBanner(false);
  };

  return (
    <>
      {snow && <Snow />}
      {banner && (
        <div className="festiveBanner" role="note">
          <p>
            <span className="festiveEmoji" aria-hidden="true">{phase === "christmas" ? "🎄" : "🎆"}</span>
            <strong>{phase === "christmas" ? "Merry Christmas from MoneyMentor!" : "Happy New Year from MoneyMentor!"}</strong>{" "}
            {phase === "christmas"
              ? "Scammers get busy over the holidays with fake promos and \"bonus\" alerts."
              : "Start the year safe: fake bank \"account update\" messages are going round."}{" "}
            <Link to="/verify">Check a message before you pay</Link>
            <button type="button" className="festiveSnowText" onClick={toggleSnow} aria-pressed={snow}>
              {snow ? "Snow off" : "Snow on"}
            </button>
          </p>
          <button type="button" className="festiveClose" onClick={closeBanner} aria-label="Close holiday message">
            <FiX aria-hidden="true" />
          </button>
        </div>
      )}
      <button
        type="button"
        className={`festiveToggle ${snow ? "on" : ""} ${banner ? "withBanner" : ""}`}
        onClick={toggleSnow}
        aria-pressed={snow}
        aria-label={snow ? "Turn snow off" : "Turn snow on"}
        title={snow ? "Turn snow off" : "Turn snow on"}
      >
        <span aria-hidden="true">❄</span>
      </button>
    </>
  );
}

export default Festive;
