import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Building2, UserCheck, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === "employer" ? "employer" : "job_seeker";

  const [form, setForm] = useState({
    role: initialRole,
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    location: "",
    company_name: "",
    password: "",
    password_confirm: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.password_confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const user = await register(form);
      navigate(user.role === "employer" ? "/employer" : "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">
      <div className="auth-card wide">
        <div className="auth-header">
          <h1>Create your account</h1>
          <p>Choose your role to get started with OpenHire.</p>
        </div>

        <div className="role-toggle" role="radiogroup" aria-label="Account role">
          <button
            type="button"
            className={`role-option ${form.role === "job_seeker" ? "active" : ""}`}
            onClick={() => update("role", "job_seeker")}
          >
            <strong>
              <UserCheck size={17} color="var(--accent)" /> Job Seeker
            </strong>
            <span>Search jobs, apply & track status</span>
          </button>
          <button
            type="button"
            className={`role-option ${form.role === "employer" ? "active" : ""}`}
            onClick={() => update("role", "employer")}
          >
            <strong>
              <Building2 size={17} color="var(--success)" /> Employer
            </strong>
            <span>Post jobs & review applicants</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="stack" style={{ gap: 16 }}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="reg-first" className="form-label">
                First Name *
              </label>
              <input
                id="reg-first"
                className="form-input"
                required
                value={form.first_name}
                onChange={(e) => update("first_name", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-last" className="form-label">
                Last Name *
              </label>
              <input
                id="reg-last"
                className="form-input"
                required
                value={form.last_name}
                onChange={(e) => update("last_name", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-username" className="form-label">
                Username *
              </label>
              <input
                id="reg-username"
                className="form-input"
                required
                placeholder="e.g., alex_dev"
                value={form.username}
                onChange={(e) => update("username", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-location" className="form-label">
                Location
              </label>
              <input
                id="reg-location"
                className="form-input"
                placeholder="City, Country"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
              />
            </div>

            <div className="form-group full">
              <label htmlFor="reg-email" className="form-label">
                Email Address *
              </label>
              <input
                id="reg-email"
                type="email"
                className="form-input"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </div>

            {form.role === "employer" && (
              <div className="form-group full">
                <label htmlFor="reg-company" className="form-label">
                  Company Name *
                </label>
                <input
                  id="reg-company"
                  className="form-input"
                  required
                  placeholder="e.g., Northstar Labs"
                  value={form.company_name}
                  onChange={(e) => update("company_name", e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">
                Password *
              </label>
              <input
                id="reg-password"
                type="password"
                className="form-input"
                required
                minLength={8}
                placeholder="Min 8 characters"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-password2" className="form-label">
                Confirm Password *
              </label>
              <input
                id="reg-password2"
                type="password"
                className="form-input"
                required
                minLength={8}
                placeholder="Re-enter password"
                value={form.password_confirm}
                onChange={(e) => update("password_confirm", e.target.value)}
              />
            </div>
          </div>

          <p className="form-hint">
            Passwords must be at least 8 characters and avoid common words or all-numeric values.
          </p>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            <UserPlus size={16} /> {submitting ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 18, fontSize: "0.9rem", color: "var(--text-secondary)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
