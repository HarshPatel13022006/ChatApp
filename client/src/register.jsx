import { useState } from "react";
import api from "./api";
import { useNavigate, Link } from "react-router-dom";
import "./register.css";
import { toast } from "react-toastify";

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [fieldErrors, setFieldErrors] = useState({
    username: "",
    password: "",
    confirmPassword: "",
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

  const passwordsMatch =
    form.password.length > 0 &&
    form.confirmPassword.length > 0 &&
    form.password === form.confirmPassword;

  const passwordsMismatch =
    form.confirmPassword.length > 0 &&
    form.password !== form.confirmPassword;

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

  // Handle registration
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

      confirmPassword: form.confirmPassword
        ? ""
        : "Confirm password is required",
    };

    setFieldErrors(errors);

    if (
      errors.username ||
      errors.password ||
      errors.confirmPassword
    ) {
      return;
    }

    // Password minimum length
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

    // Confirm password validation
    if (form.password !== form.confirmPassword) {
      setFieldErrors((prev) => ({
        ...prev,
        confirmPassword: "Passwords do not match",
      }));
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/api/auth/register", {
        username: form.username.trim(),
        password: form.password,
      });

      toast.success(
        res.data?.message || "Registration successful!"
      );

      setTimeout(() => {
        navigate("/login");
      }, 800);
    } catch (err) {
      const message = err.response?.data?.message || "Registration failed. Please try again.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">

      {/* Left Branding Section */}
      <div className="register-branding">
        <div className="register-branding-content">

          <div className="register-branding-logo">
            <h1>ChatApp</h1>
          </div>

          <div className="register-branding-message">
            <h2>Start conversations that matter.</h2>
            <p>
              Connect with people, share your thoughts,
              and enjoy simple private messaging.
            </p>
          </div>

          <div className="register-branding-footer">
            <p>Connect. Communicate. Chat.</p>
          </div>

        </div>
      </div>

      {/* Right Register Section */}
      <div className="register-section">
        <div className="register-card">

          <h2 className="register-create-acc">Create Account</h2>
          <p className="register-subtitle">
            Sign up to get started with ChatApp
          </p>

          <form onSubmit={handleSubmit} noValidate>

            {/* Username */}
            <div className="register-field">
              <label htmlFor="username">Username</label>

              <input
                id="username"
                className={`register-input ${
                  fieldErrors.username ? "input-error" : ""
                }`}
                type="text"
                name="username"
                placeholder="Enter your username"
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
            <div className="register-field">
              <label htmlFor="password">Password</label>

              <input
                id="password"
                className={`register-input ${
                  fieldErrors.password ? "input-error" : ""
                }`}
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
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

            {/* Confirm Password */}
            <div className="register-field">
              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <div className="confirm-password-wrapper">
                <input
                  id="confirmPassword"
                  className={`register-input register-confirm-input ${
                    fieldErrors.confirmPassword ? "input-error" : ""
                  }`}
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />

                {passwordsMatch && (
                  <span className="register-match-icon">
                    ✓
                  </span>
                )}

                {passwordsMismatch && (
                  <span className="register-match-icon mismatch">
                    ✕
                  </span>
                )}
              </div>

              {fieldErrors.confirmPassword && (
                <p className="field-error">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            {/* Server Error */}
            {error && (
              <p className="register-error">
                {error}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className={`register-button ${
                passwordsMatch &&
                passwordValid &&
                form.username.trim()
                  ? "enabled"
                  : ""
              }`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="button-spinner"></span>
                  Creating account...
                </>
              ) : (
                "Register"
              )}
            </button>

          </form>

          <p className="register-login-link">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Register;
