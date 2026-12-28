import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SEO from "./SEO";
import ServiceList from "./ServiceList";
import { getServices } from "../api/services.api";
import { getStoredUser } from "../api/client";
import "./css/StaticPage.css";

/** Public price list (/services). */
export default function ServicePrices() {
  const navigate = useNavigate();
  const [services, setServices] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getServices()
      .then((data) => !cancelled && setServices(Array.isArray(data) ? data : []))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const choose = (service) => {
    const to = `/bookservice?service=${service.id}`;
    if (getStoredUser()) navigate(to);
    else navigate("/login", { state: { from: to } });
  };

  return (
    <div className="static-page">
      <SEO
        title="Laptop & Computer Repair Prices in Abuja"
        description="Prices for Windows installation, Microsoft Office, virus removal, RAM, SSD, battery and keyboard replacement, and home or office visits in Abuja."
        path="/services"
      />
      <Navbar />
      <section className="static-hero">
        <p className="static-hero__eyebrow">Services</p>
        <h1 className="static-hero__title">Services and prices</h1>
        <p className="static-hero__sub">Prices are for our work. Parts, software licences and transport are extra.</p>
      </section>
      <section className="static-section">
        <div className="static-section__inner static-section__inner--narrow">
          {error ? (
            <p role="alert">
              We couldn't load the prices: {error}{" "}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setAttempt((n) => n + 1);
                }}>
                Try again
              </button>
            </p>
          ) : services === null ? (
            <p>Loading prices…</p>
          ) : (
            <ServiceList services={services} onChoose={choose} />
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
