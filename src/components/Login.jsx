import "./css/Login.css";
import { useState } from "react";
import { getMe, login } from "../api/auth.api";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./auth/PasswordReset.css";
import logo from "./img/logo.png";

import {
  FaGoogle,
  FaMicrosoft,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
} from "react-icons/fa";

const COOKIE_BLOCKED =
  "Your password is right, but your browser is blocking Fixer's sign-in cookie. " +
  "On iPhone: open Settings, then Apps, then Safari, turn off “Prevent Cross-Site Tracking” and sign in again. " +
  "On other devices, allow cookies for fixerng.app or try another browser.";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // Sent here from a page that needs signing in (e.g. a video call link, or booking a service).
  const returnTo = ["/call/", "/bookservice"].some((path) => String(location.state?.from ?? "").startsWith(path))
    ? location.state.from
    : null;
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const user = await login(loginData);

      // Some browsers (Safari's "Prevent Cross-Site Tracking") drop the
      // session cookie. Say so, instead of sending people round in circles.
      try {
        await getMe();
      } catch (err) {
        if (err.status === 401) throw new Error(COOKIE_BLOCKED, { cause: err });
      }

      localStorage.setItem("user", JSON.stringify(user));

      if (returnTo) {
        navigate(returnTo, { replace: true });
      } else if (user.role === "admin") {
        navigate("../admindashboard");
      } else if (user.role === "technician") {
        navigate("../techniciandashboard");
      } else {
        navigate("../dashboard");
      }
    } catch (err) {
      alert(err.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left Section */}
      <div className="login-left">
        <div className="overlay">
          <Link to="/" className="back-home">
            <FaArrowLeft /> Back Home
          </Link>

          <div className="brand">
            <img src={logo} alt="Fixer Logo" className="logo" />
            <p>
              Your trusted online computer support platform. Get remote
              assistance, schedule repairs, and connect with
              technicians anytime.
            </p>

            <div className="features">
              <div className="feature-card">
                <span>🛠</span>
                <h4>Remote Support</h4>
                <p>Instant assistance from verified technicians.</p>
              </div>

              <div className="feature-card">
                <span>📦</span>
                <h4>Mail-in Repairs</h4>
                <p>Track your repair process from start to finish.</p>
              </div>

              <div className="feature-card">
                <span>🤖</span>
                <h4>Smart Diagnosis</h4>
                <p>Identify common computer issues in minutes.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="login-right">
        <div className="login-container">
          <h2>Welcome Back 👋</h2>
          <p>Login to continue to your dashboard.</p>
          {returnTo && <div className="login-notice" role="status">Sign in to join your video call.</div>}

          <form className="login-form" onSubmit={handleLogin}>
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="john@example.com"
                value={loginData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>

              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={loginData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember">
                <input type="checkbox" />
                Remember Me
              </label>

              <Link to="/forgot-password" className="forgot-link">
                Forgot Password?
              </Link>
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? "Signing In..." : "Login"}
            </button>
          </form>

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="social-login">
            <button className="google-btn">
              <FaGoogle />
              Continue with Google
            </button>

            <button className="microsoft-btn">
              <FaMicrosoft />
              Continue with Microsoft
            </button>
          </div>

          <div className="signup-link">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
