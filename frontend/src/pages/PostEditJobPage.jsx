import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  "Software Engineering",
  "Backend Engineering",
  "Frontend Engineering",
  "Web Development",
  "Data & Analytics",
  "Quality Assurance",
  "Design",
  "DevOps & Cloud",
  "Internship",
  "Product & Management",
];

function defaultDeadline() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().split("T")[0];
}

export function PostEditJobPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: "",
    company_name: user?.employer_profile?.company_name || "",
    category: "Software Engineering",
    location: user?.employer_profile?.company_location || user?.location || "",
    job_type: "full_time",
    work_mode: "hybrid",
    experience_level: "mid",
    salary_min: "",
    salary_max: "",
    salary_currency: "USD",
    skills_required: "",
    application_deadline: defaultDeadline(),
    status: "open",
    description: "",
    responsibilities: "",
    requirements: "",
  });
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditing) return;
    apiRequest(`/jobs/${id}/`)
      .then((data) => {
        setForm({
          title: data.title || "",
          company_name: data.company_name || "",
          category: data.category || "Software Engineering",
          location: data.location || "",
          job_type: data.job_type || "full_time",
          work_mode: data.work_mode || "hybrid",
          experience_level: data.experience_level || "mid",
          salary_min: data.salary_min ?? "",
          salary_max: data.salary_max ?? "",
          salary_currency: data.salary_currency || "USD",
          skills_required: data.skills_required || "",
          application_deadline: data.application_deadline || defaultDeadline(),
          status: data.status || "open",
          description: data.description || "",
          responsibilities: data.responsibilities || "",
          requirements: data.requirements || "",
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const payload = {
      ...form,
      salary_min: form.salary_min === "" ? null : Number(form.salary_min),
      salary_max: form.salary_max === "" ? null : Number(form.salary_max),
    };
    try {
      const saved = await apiRequest(isEditing ? `/jobs/${id}/` : "/jobs/", {
        method: isEditing ? "PATCH" : "POST",
        body: payload,
      });
      navigate(`/jobs/${saved.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "64px 24px" }}>
        <div className="loading-state">
          <div className="spinner" />
          <p className="muted">Loading listing…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <Link to="/employer" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, marginBottom: 6 }}>
              <ArrowLeft size={15} /> Back to Employer Dashboard
            </Link>
            <h1>{isEditing ? "Edit Job Listing" : "Post a New Job Listing"}</h1>
            <p>Provide clear details so qualified candidates can find and apply to your role.</p>
          </div>
        </div>
      </div>

      <div className="container" style={{ maxWidth: 860 }}>
        <form className="card stack" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-grid">
            <div className="form-group full">
              <label htmlFor="job-title" className="form-label">
                Job Title *
              </label>
              <input
                id="job-title"
                className="form-input"
                required
                placeholder="e.g., Full-Stack Python & React Engineer"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="job-company" className="form-label">
                Company Name *
              </label>
              <input
                id="job-company"
                className="form-input"
                required
                value={form.company_name}
                onChange={(e) => update("company_name", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="job-category" className="form-label">
                Category *
              </label>
              <select
                id="job-category"
                className="form-select"
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="job-location" className="form-label">
                Location *
              </label>
              <input
                id="job-location"
                className="form-input"
                required
                placeholder="e.g., San Francisco, CA or Remote"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="job-deadline" className="form-label">
                Application Deadline *
              </label>
              <input
                id="job-deadline"
                type="date"
                className="form-input"
                required
                value={form.application_deadline}
                onChange={(e) => update("application_deadline", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="job-type" className="form-label">
                Job Type
              </label>
              <select
                id="job-type"
                className="form-select"
                value={form.job_type}
                onChange={(e) => update("job_type", e.target.value)}
              >
                <option value="full_time">Full-Time</option>
                <option value="part_time">Part-Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="job-mode" className="form-label">
                Work Mode
              </label>
              <select
                id="job-mode"
                className="form-select"
                value={form.work_mode}
                onChange={(e) => update("work_mode", e.target.value)}
              >
                <option value="on_site">On-Site</option>
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="job-exp" className="form-label">
                Experience Level
              </label>
              <select
                id="job-exp"
                className="form-select"
                value={form.experience_level}
                onChange={(e) => update("experience_level", e.target.value)}
              >
                <option value="entry">Entry Level</option>
                <option value="mid">Mid Level</option>
                <option value="senior">Senior Level</option>
                <option value="lead">Lead / Manager</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="job-status" className="form-label">
                Status
              </label>
              <select
                id="job-status"
                className="form-select"
                value={form.status}
                onChange={(e) => update("status", e.target.value)}
              >
                <option value="open">Open</option>
                <option value="filled">Filled</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="job-sal-min" className="form-label">
                Minimum Salary (Annual, USD)
              </label>
              <input
                id="job-sal-min"
                type="number"
                min="0"
                className="form-input"
                placeholder="e.g., 90000"
                value={form.salary_min}
                onChange={(e) => update("salary_min", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="job-sal-max" className="form-label">
                Maximum Salary (Annual, USD)
              </label>
              <input
                id="job-sal-max"
                type="number"
                min="0"
                className="form-input"
                placeholder="e.g., 125000"
                value={form.salary_max}
                onChange={(e) => update("salary_max", e.target.value)}
              />
            </div>

            <div className="form-group full">
              <label htmlFor="job-skills" className="form-label">
                Required Skills (comma-separated)
              </label>
              <input
                id="job-skills"
                className="form-input"
                placeholder="Python, Django, React, JavaScript, SQL"
                value={form.skills_required}
                onChange={(e) => update("skills_required", e.target.value)}
              />
            </div>

            <div className="form-group full">
              <label htmlFor="job-desc" className="form-label">
                Job Description *
              </label>
              <textarea
                id="job-desc"
                className="form-textarea"
                required
                rows={4}
                placeholder="Describe the team, mission, and day-to-day impact of this role…"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>

            <div className="form-group full">
              <label htmlFor="job-resp" className="form-label">
                Key Responsibilities (one per line)
              </label>
              <textarea
                id="job-resp"
                className="form-textarea"
                rows={4}
                placeholder={"Design and ship full-stack features\nWrite automated unit and integration tests"}
                value={form.responsibilities}
                onChange={(e) => update("responsibilities", e.target.value)}
              />
            </div>

            <div className="form-group full">
              <label htmlFor="job-req" className="form-label">
                Requirements & Qualifications * (one per line)
              </label>
              <textarea
                id="job-req"
                className="form-textarea"
                required
                rows={4}
                placeholder={"Experience with Python and Django\nStrong fundamentals in React, HTML, CSS, and SQL"}
                value={form.requirements}
                onChange={(e) => update("requirements", e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, paddingTop: 8 }}>
            <Link to="/employer" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <Save size={16} />{" "}
              {submitting ? "Saving…" : isEditing ? "Save Changes" : "Publish Job Listing"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
