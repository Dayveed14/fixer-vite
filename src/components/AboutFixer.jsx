import "./css/StaticPage.css";
import Navbar from "./components/Navbar";
import SEO from "./SEO";
import imgFixer from "./img/imgg.webp";

const TEAM = [
  { name: "David Aigbovbiosa", role: "Founder", avatar: imgFixer }
];

const VALUES = [
  { icon: "💬", title: "Plain answers", desc: "We tell you what's wrong and what your options are, without the jargon." },
  { icon: "🔍", title: "You approve the price first", desc: "For devices we collect, you see the diagnosis and the full quote before any repair starts." },
  { icon: "🏠", title: "No trip to a shop", desc: "We help remotely where we can, and collect your device in Abuja when we need to work on it." },
  { icon: "♻️", title: "Repair before replace", desc: "Fixing a device usually costs less than buying another, and it keeps e-waste down." },
];

const WAYS = [
  { v: "Yourself", l: "Free guides, videos and a FixBot diagnosis" },
  { v: "With us", l: "A voice, video or remote support session" },
  { v: "By us", l: "We collect it, repair it and bring it back" },
];

export default function AboutFixer() {
  return (
    <div className="static-page">
      <SEO
        title="About Fixer"
        description="Fixer is on a mission to make device repair accessible to everyone — with free guides, remote support, and device pickup and repair in Abuja."
        path="/about"
      />
<Navbar />
      {/* Hero */}
      <section className="static-hero static-hero--blue">
        <p className="static-hero__eyebrow">About Us</p>
        <h1 className="static-hero__title">We're on a mission to make device repair accessible to everyone</h1>
         <p className="static-hero__sub">
          Fixer was built because getting your gadget repaired shouldn't be expensive, confusing, or stressful.
          Fix it yourself with our guides, get help from a technician online, or have us collect it in Abuja and repair it.
        </p>
      </section>

      {/* Story */}
      <section className="static-section">
        <div className="static-section__inner static-section__inner--split">
          <div>
             <h2 className="static-section__title">Our Story</h2>
            <p className="static-section__body">
              Fixer was birthed in 2022 when a young IT technician realized that millions of people discard working devices
              simply because they don't know how to fix a small fault — or can't afford professional repair shops.
            </p>
            <p className="static-section__body" style={{ marginTop: 16 }}>
              We set out to build a platform where anyone — from a first-time DIYer to a seasoned technician —
              could get the help they need. Today Fixer is run from Abuja by its founder, with specialist repairers
              brought in for jobs such as motherboard faults.
            </p>
          </div>
          <div className="static-stats-grid static-stats-grid--ways">
            {WAYS.map(s => (
              <div className="static-stat" key={s.l}>
                <span className="static-stat__value">{s.v}</span>
                <span className="static-stat__label">{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="static-section static-section--soft">
        <div className="static-section__inner">
          <h2 className="static-section__title static-section__title--center">What we stand for</h2>
          <div className="static-cards-grid">
            {VALUES.map(v => (
              <div className="static-card static-card--blue" key={v.title}>
                <span className="static-card__icon">{v.icon}</span>
                <h3 className="static-card__title">{v.title}</h3>
                <p className="static-card__desc">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="static-section">
        <div className="static-section__inner">
          <h2 className="static-section__title static-section__title--center">Meet the founder</h2>
          <div className="static-team-grid">
            {TEAM.map(t => (
              <div className="static-team-card" key={t.name}>
                <img src={t.avatar} alt={t.name} className="static-team-avatar" />
                <h3 className="static-team-name">{t.name}</h3>
                <p className="static-team-role">{t.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
