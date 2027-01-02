
import { useState } from "react";
import api from "./api";
import { Link, useNavigate } from "react-router-dom";
import "./login.css";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [fieldErrors, setFieldErrors] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");

  // Password validation rules
  const passwordRules = {
    minLength: form.password.length >= 6,
    uppercase: /[A-Z]/.test(form.password),
    specialChar: /[^A-Za-z0-9\s]/.test(form.password),
  };

  const passwordValid =
    passwordRules.minLength &&
    passwordRules.uppercase &&
    passwordRules.specialChar;

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [name]: value.trim() ? "" : prev[name],
    }));

    setError("");
  };

  // Handle login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const errors = {
      username: form.username.trim()
        ? ""
        : "Username is required",

      password: form.password
        ? ""
        : "Password is required",
    };

    setFieldErrors(errors);

    if (errors.username || errors.password) {
      return;
    }

    // Minimum password length
    if (!passwordRules.minLength) {
      setFieldErrors((prev) => ({
        ...prev,
        password: "Password must be at least 6 characters",
      }));
      return;
    }

    // Uppercase validation
    if (!passwordRules.uppercase) {
      setFieldErrors((prev) => ({
        ...prev,
        password: "Password needs one uppercase letter",
      }));
      return;
    }

    // Special character validation
    if (!passwordRules.specialChar) {
      setFieldErrors((prev) => ({
        ...prev,
        password: "Password needs one special character",
      }));
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/api/auth/login", {
        username: form.username.trim(),
        password: form.password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      toast.success(
        res.data?.message || "Login successful!"
      );

      // Connect socket
      if (window.socket) {
        window.socket.connect();
      }

      navigate("/chat");

    } catch (err) {
      toast.error(err || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">

      {/* Left Branding Section */}
      <div className="login-branding">
        <div className="login-branding-content">

          <div className="login-branding-logo">
            <h1>ChatApp</h1>
          </div>

          <div className="login-branding-message">
            <h2>Start conversations that matter.</h2>
            <p>
              Connect with people, share your thoughts,
              and enjoy simple private messaging.
            </p>
          </div>

          <div className="login-branding-footer">
            <p>Connect. Communicate. Chat.</p>
          </div>

        </div>
      </div>

      {/* Right Login Section */}
      <div className="login-section">
        <div className="login-card">

          <h2 className="login-welcome-back">Welcome Back</h2>
          <p className="login-subtitle">
            Sign in to continue to ChatApp
          </p>

          <form onSubmit={handleSubmit} noValidate>

            {/* Username */}
            <div className="login-field">
              <label htmlFor="username">Username</label>

              <input
                id="username"
                type="text"
                name="username"
                placeholder="Enter your username"
                className={`login-input ${
                  fieldErrors.username ? "input-error" : ""
                }`}
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
              />

              {fieldErrors.username && (
                <p className="field-error">
                  {fieldErrors.username}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="login-field">
              <label htmlFor="password">Password</label>

              <input
                id="password"
                type="password"
                name="password"
                placeholder="Enter your password"
                className={`login-input ${
                  fieldErrors.password ? "input-error" : ""
                }`}
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />

              {fieldErrors.password && (
                <p className="field-error">
                  {fieldErrors.password}
                </p>
              )}

              {/* Live Password Requirements */}
              {form.password.length > 0 && (
                <div className="password-requirements">

                  <p className={passwordRules.minLength ? "valid" : "invalid"}>
                    {passwordRules.minLength ? "✓" : "✕"} At least 6 characters
                  </p>

                  <p className={passwordRules.uppercase ? "valid" : "invalid"}>
                    {passwordRules.uppercase ? "✓" : "✕"} One uppercase letter
                  </p>

                  <p className={passwordRules.specialChar ? "valid" : "invalid"}>
                    {passwordRules.specialChar ? "✓" : "✕"} One special character
                  </p>

                </div>
              )}
            </div>

            {/* API Error */}
            {error && (
              <p className="login-error">
                {error}
              </p>
            )}

            {/* Login Button */}
            <button 
              type="submit"
              className={`login-button ${
                form.username.trim() && passwordValid ? "enabled" : ""
              }`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="button-spinner"></span>
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </button>

          </form>

          <p className="login-register-link">
            New to ChatApp?{" "}
            <Link to="/register">Register</Link>
          </p>

        </div>
      </div>

    </div>
  );
};

export default Login;
