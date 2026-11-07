import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../api/auth.api";
import AuthShell from "./AuthShell";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [sentTo, setSentTo] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    const address = email.trim();
    if (!EMAIL.test(address)) {
      setError("Enter the email address you signed up with.");
      return;
    }
    setSending(true);
    setError(null);
    try {
      await forgotPassword(address);
      setSentTo(address);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthShell title="Forgot password" path="/forgot-password">
      {sentTo ? (
        <div role="status">
          <h2>Check your email 📬</h2>
          <p className="reset-lead">
            If <strong>{sentTo}</strong> has a Fixer account, we've sent it a link to reset your
            password. The link works once and expires in 30 minutes.
          </p>
          <ul className="reset-tips">
            <li>Can't see it? Check your spam or promotions folder.</li>
            <li>Still nothing after a few minutes? Make sure you used the email you signed up with.</li>
          </ul>
          <button type="button" className="reset-secondary" onClick={() => setSentTo(null)}>
            Use a different email
          </button>
          <div className="signup-link">
            Remembered it? <Link to="/login">Sign in</Link>
          </div>
        </div>
      ) : (
        <>
          <h2>Forgot your password?</h2>
          <p className="reset-lead">Enter your email and we'll send you a link to choose a new one.</p>
          <form className="login-form" onSubmit={submit} noValidate>
            <div className="input-group">
              <label htmlFor="reset-email">Email Address</label>
              <input
                id="reset-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "reset-error" : undefined}
                required
              />
            </div>
            {error && (
              <p id="reset-error" className="reset-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="login-btn" disabled={sending}>
              {sending ? "Sending…" : "Send reset link"}
            </button>
          </form>
          <div className="signup-link">
            Remembered it? <Link to="/login">Sign in</Link>
          </div>
        </>
      )}
    </AuthShell>
  );
}
