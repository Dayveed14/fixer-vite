import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import SEO from "../SEO";
import logo from "../img/logo.png";
import "../css/Login.css";
import "./PasswordReset.css";

/** The sign-in page's two-panel layout, for the password reset pages. */
export default function AuthShell({ title, path, children }) {
  return (
    <div className="login-page">
      <SEO title={title} path={path} noindex />
      <div className="login-left">
        <div className="overlay">
          <Link to="/login" className="back-home">
            <FaArrowLeft /> Back to sign in
          </Link>
          <div className="brand">
            <img src={logo} alt="Fixer Logo" className="logo" />
            <p>
              Locked out? It happens. We'll email you a secure link so you can
              choose a new password and get back to your repairs and
              appointments.
            </p>
          </div>
        </div>
      </div>
      <div className="login-right">
        <div className="login-container">{children}</div>
      </div>
    </div>
  );
}
