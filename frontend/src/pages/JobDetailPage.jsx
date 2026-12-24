import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  Globe,
  MapPin,
  Send,
  Upload,
  Users,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { Modal } from "../components/Modal";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import {
  formatDate,
  formatSalary,
  getCompanyGradient,
  getCompanyInitials,
  splitLines,
  timeAgo,
} from "../utils/format";

export function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isEmployer, isJobSeeker } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/jobs/${id}/`, { auth: isAuthenticated })
      .then((data) => {
        if (active) setJob(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isAuthenticated]);

  useEffect(() => {
    if (user?.seeker_profile?.portfolio_url) {
      setPortfolioUrl(user.seeker_profile.portfolio_url);
    }
  }, [user]);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/jobs/${id}` } });
      return;
    }
    try {
      const res = await apiRequest(`/jobs/${job.id}/save/`, { method: "POST" });
      setJob((prev) => ({ ...prev, is_saved: res.saved }));
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleOpenApply = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/jobs/${id}` } });
      return;
    }
    setApplyError("");
    setApplyOpen(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setApplyError("");
    try {
      const formData = new FormData();
      formData.append("job", job.id);
      formData.append("cover_letter", coverLetter);
      if (portfolioUrl.trim()) formData.append("portfolio_url", portfolioUrl.trim());
      if (resumeFile) formData.append("resume", resumeFile);

      await apiRequest("/applications/", {
        method: "POST",
        body: formData,
        isFormData: true,
      });

      setJob((prev) => ({
        ...prev,
        has_applied: true,
        application_count: (prev.application_count || 0) + 1,
      }));
      setApplyOpen(false);
      setCoverLetter("");
      setResumeFile(null);
      setFeedback({
        type: "success",
        text: "Your application has been submitted! You can track its progress on your dashboard.",
      });
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "64px 24px" }}>
        <div className="loading-state">
          <div className="spinner" />
          <p className="muted">Loading job details…</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container" style={{ padding: "64px 24px" }}>
        <div className="empty-state">
          <Briefcase size={34} className="muted" />
          <h3>Job listing not found</h3>
          <p>{error || "This role may have been removed or is no longer available."}</p>
          <Link to="/jobs" className="btn btn-primary">
            Back to all jobs
          </Link>
        </div>
      </div>
    );
  }

  const reqLines = splitLines(job.requirements);
  const respLines = splitLines(job.responsibilities);
  const isOwner = isEmployer && user?.id === job.employer_id;

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <Link
        to="/jobs"
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: 18, paddingLeft: 4 }}
      >
        <ArrowLeft size={16} /> Back to job listings
      </Link>

      {feedback.text && (
        <div
          className={`alert ${feedback.type === "success" ? "alert-success" : "alert-error"}`}
          style={{ marginBottom: 20 }}
        >
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            {feedback.text}{" "}
            {feedback.type === "success" && (
              <Link to="/dashboard" style={{ textDecoration: "underline", fontWeight: 600 }}>
                View My Applications
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="detail-layout">
        <article className="card">
          <div className="row-between" style={{ alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              <div
                className="company-avatar lg"
                style={{ background: getCompanyGradient(job.company_name) }}
                aria-hidden="true"
              >
                {getCompanyInitials(job.company_name)}
              </div>
              <div>
                <h1 style={{ fontSize: "clamp(1.45rem, 2.8vw, 1.9rem)", marginBottom: 4 }}>
                  {job.title}
                </h1>
                <p style={{ fontSize: "1.02rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                  {job.company_name} · {job.location}
                </p>
                <div className="job-badges-row" style={{ marginTop: 12 }}>
                  <StatusBadge status={job.status} label={job.status_display} />
                  <span className="badge badge-blue">{job.job_type_display}</span>
                  <span className="badge badge-neutral">{job.work_mode_display}</span>
                  <span className="badge badge-neutral">{job.experience_level_display}</span>
                </div>
              </div>
            </div>

            {(!isAuthenticated || isJobSeeker) && (
              <button
                type="button"
                className={`save-btn ${job.is_saved ? "saved" : ""}`}
                onClick={handleToggleSave}
                title={job.is_saved ? "Saved" : "Save job"}
                aria-label={job.is_saved ? "Remove saved job" : "Save job"}
              >
                <Bookmark size={17} fill={job.is_saved ? "currentColor" : "none"} />
              </button>
            )}
          </div>

          <div className="detail-section">
            <h3>About the Role</h3>
            <p>{job.description}</p>
          </div>

          {respLines.length > 0 && (
            <div className="detail-section">
              <h3>Key Responsibilities</h3>
              <ul className="detail-list">
                {respLines.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="detail-section">
            <h3>Requirements</h3>
            {reqLines.length > 1 ? (
              <ul className="detail-list">
                {reqLines.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            ) : (
              <p>{job.requirements}</p>
            )}
          </div>

          {job.skills_list?.length > 0 && (
            <div className="detail-section">
              <h3>Required Skills</h3>
              <div className="job-badges-row">
                {job.skills_list.map((skill) => (
                  <span key={skill} className="skill-chip" style={{ fontSize: "0.86rem", padding: "6px 12px" }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {job.employer_description && (
            <div className="detail-section">
              <h3>About {job.company_name}</h3>
              <p>{job.employer_description}</p>
            </div>
          )}
        </article>

        <aside className="stack">
          <div className="card">
            <h3 style={{ fontSize: "1.08rem" }}>Position Summary</h3>
            <div className="summary-kv">
              <div className="summary-kv-row">
                <DollarSign size={18} />
                <div>
                  <span>Compensation</span>
                  <strong>{formatSalary(job.salary_min, job.salary_max, job.salary_currency)}</strong>
                </div>
              </div>
              <div className="summary-kv-row">
                <MapPin size={18} />
                <div>
                  <span>Location & Mode</span>
                  <strong>
                    {job.location} ({job.work_mode_display})
                  </strong>
                </div>
              </div>
              <div className="summary-kv-row">
                <Calendar size={18} />
                <div>
                  <span>Application Deadline</span>
                  <strong>{formatDate(job.application_deadline)}</strong>
                </div>
              </div>
              <div className="summary-kv-row">
                <Clock size={18} />
                <div>
                  <span>Posted</span>
                  <strong>{timeAgo(job.created_at)}</strong>
                </div>
              </div>
              <div className="summary-kv-row">
                <Users size={18} />
                <div>
                  <span>Applicants</span>
                  <strong>{job.application_count ?? 0} applied</strong>
                </div>
              </div>
            </div>

            {isOwner ? (
              <div className="stack" style={{ gap: 10 }}>
                <Link to={`/employer/jobs/${job.id}/edit`} className="btn btn-primary btn-block">
                  Edit This Listing
                </Link>
                <Link to="/employer" className="btn btn-secondary btn-block">
                  Manage Applicants
                </Link>
              </div>
            ) : isEmployer ? (
              <div className="alert alert-info">
                Signed in as an employer. Switch to a job seeker account to apply.
              </div>
            ) : job.has_applied ? (
              <div className="stack" style={{ gap: 10 }}>
                <div className="alert alert-success">
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>You already applied for this role.</span>
                </div>
                <Link to="/dashboard" className="btn btn-secondary btn-block">
                  View Application Status
                </Link>
              </div>
            ) : !job.is_accepting_applications ? (
              <div className="alert alert-warning">
                This position is {job.status === "filled" ? "marked as filled" : "no longer accepting applications"}.
              </div>
            ) : (
              <button type="button" className="btn btn-primary btn-lg btn-block" onClick={handleOpenApply}>
                <Send size={16} /> Apply Now
              </button>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: "1.02rem", marginBottom: 14 }}>Company Info</h3>
            <div className="summary-kv" style={{ margin: 0 }}>
              <div className="summary-kv-row">
                <Building2 size={17} />
                <div>
                  <span>Organization</span>
                  <strong>{job.company_name}</strong>
                </div>
              </div>
              {job.employer_industry && (
                <div className="summary-kv-row">
                  <Briefcase size={17} />
                  <div>
                    <span>Industry</span>
                    <strong>{job.employer_industry}</strong>
                  </div>
                </div>
              )}
              {job.employer_size && (
                <div className="summary-kv-row">
                  <Users size={17} />
                  <div>
                    <span>Company Size</span>
                    <strong>{job.employer_size} employees</strong>
                  </div>
                </div>
              )}
              {job.employer_website && (
                <div className="summary-kv-row">
                  <Globe size={17} />
                  <div>
                    <span>Website</span>
                    <a
                      href={job.employer_website}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "var(--accent)", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}
                    >
                      Visit site <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <Modal
        isOpen={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={`Apply for ${job.title}`}
        subtitle={`${job.company_name} · ${job.location}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setApplyOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              form="apply-job-form"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Submit Application"}
            </button>
          </>
        }
      >
        <form id="apply-job-form" className="stack" style={{ gap: 16 }} onSubmit={handleSubmitApplication}>
          {applyError && <div className="alert alert-error">{applyError}</div>}

          <div className="form-group">
            <label htmlFor="cover-letter" className="form-label">
              Cover Letter *
            </label>
            <textarea
              id="cover-letter"
              className="form-textarea"
              required
              rows={5}
              placeholder="Briefly explain why you are a great fit for this role and highlight relevant projects or skills…"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="portfolio-url" className="form-label">
              Portfolio / GitHub / LinkedIn URL (optional)
            </label>
            <input
              id="portfolio-url"
              type="url"
              className="form-input"
              placeholder="https://github.com/yourname"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="resume-upload" className="form-label">
              Resume (PDF, DOC, DOCX · max 5 MB)
            </label>
            <label
              htmlFor="resume-upload"
              style={{
                border: "1.5px dashed var(--border-strong)",
                borderRadius: "var(--radius-sm)",
                padding: "16px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                cursor: "pointer",
                background: "var(--bg-canvas)",
              }}
            >
              <Upload size={18} color="var(--accent)" />
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                  {resumeFile ? resumeFile.name : "Click to upload a resume file"}
                </div>
                <div className="form-hint">
                  {user?.seeker_profile?.resume_url
                    ? "Leave blank to reuse your saved profile resume."
                    : "Optional if your profile is complete, recommended for employers."}
                </div>
              </div>
              <input
                id="resume-upload"
                type="file"
                accept=".pdf,.doc,.docx"
                className="sr-only"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}
