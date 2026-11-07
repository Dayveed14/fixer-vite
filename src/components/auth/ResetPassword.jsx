import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { resetPassword, verifyResetToken } from "../../api/auth.api";
import { newPasswordProblem } from "../account/ChangePassword";
import AuthShell from "./AuthShell";

/**
 * Opened from the reset email: /reset-password?token=…
 * The token is moved out of the address bar straight away, so it isn't
 * left in browser history or sent on as a referrer.
 */
export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [token] = useState(() => params.get("token") || "");
  const [state, setState] = useState(token ? "checking" : "invalid"); // checking | ready | invalid | done
  const [email, setEmail] = useState("");
  const [form, setForm] = useState({ next: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [invalidMessage, setInvalidMessage] = useState(null);

  useEffect(() => {
    if (params.has("token")) navigate("/reset-password", { replace: true });
  }, [params, navigate]);

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    verifyResetToken(token)
      .then((r) => {
        if (cancelled) return;
        setEmail(r.email || "");
        setState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setInvalidMessage(err.status === 400 ? null : err.message);
        setState("invalid");
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setError(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = newPasswordProblem(form);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await resetPassword({ token, password: form.next });
      localStorage.removeItem("user");
      setState("done");
    } catch (err) {
      if (err.code === "INVALID_LINK") setState("invalid");
      else setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthShell title="Reset password" path="/reset-password">
      {state === "checking" && (
        <p className="reset-lead" role="status">
          Checking your link…
        </p>
      )}

      {state === "invalid" && (
        <div role="alert">
          <h2>This link doesn't work</h2>
          <p className="reset-lead">
            {invalidMessage ||
              "Reset links expire after 30 minutes and can only be used once. If you asked for more than one, only the newest works."}
          </p>
          <Link to="/forgot-password" className="login-btn reset-link-btn">
            Send me a new link
          </Link>
          <div className="signup-link">
            <Link to="/login">Back to sign in</Link>
          </div>
        </div>
      )}

      {state === "done" && (
        <div role="status">
          <h2>Password reset ✅</h2>
          <p className="reset-lead">
            You've been signed out on every device. Sign in with your new password.
          </p>
          <Link to="/login" className="login-btn reset-link-btn">
            Sign in
          </Link>
        </div>
      )}

      {state === "ready" && (
        <>
          <h2>Choose a new password</h2>
          <p className="reset-lead">
            {email ? (
              <>
                For <strong>{email}</strong>.{" "}
              </>
            ) : null}
            Use 8 to 72 characters.
          </p>
          <form className="login-form" onSubmit={submit} noValidate>
            <div className="input-group">
              <label htmlFor="reset-new">New password</label>
              <div className="password-input">
                <input
                  id="reset-new"
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.next}
                  onChange={update("next")}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  aria-label={show ? "Hide passwords" : "Show passwords"}
                  onClick={() => setShow((s) => !s)}>
                  {show ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>
            <div className="input-group">
              <label htmlFor="reset-confirm">Confirm new password</label>
              <input
                id="reset-confirm"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                value={form.confirm}
                onChange={update("confirm")}
                required
              />
            </div>
            {error && (
              <p className="reset-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="login-btn" disabled={saving}>
              {saving ? "Saving…" : "Reset password"}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
