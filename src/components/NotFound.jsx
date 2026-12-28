import { Link, useLocation } from "react-router-dom";
import "./css/StaticPage.css";
import Navbar from "./components/Navbar";
import SEO from "./SEO";

/** Shown for any address that isn't a page. */
export default function NotFound() {
  const { pathname } = useLocation();
  return (
    <div className="static-page">
      <SEO title="Page not found" path={pathname} noindex />
      <Navbar />
      <section className="static-hero">
        <h1 className="static-hero__title">We can't find that page</h1>
        <p className="static-hero__sub">
          The link may be old or mistyped. You can <Link to="/">go to the home page</Link>, see{" "}
          <Link to="/services">services and prices</Link>, or <Link to="/contact">contact us</Link>.
        </p>
      </section>
    </div>
  );
}
