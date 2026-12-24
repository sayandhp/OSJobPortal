import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { Modal } from "../components/Modal";
import { StatusBadge } from "../components/StatusBadge";
import { formatDate, formatSalary } from "../utils/format";

const STATUS_OPTIONS = [
  { value: "applied", label: "Applied" },
  { value: "reviewing", label: "Under Review" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview Scheduled" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

export function EmployerDashboardPage() {
  const [summary, setSummary] = useState({});
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeJob, setActiveJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [sumData, jobsData] = await Promise.all([
        apiRequest("/dashboard/summary/"),
        apiRequest("/employer/jobs/"),
      ]);
      setSummary(sumData);
      setJobs(jobsData || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleJobStatus = async (job, nextStatus) => {
    try {
      await apiRequest(`/jobs/${job.id}/status/`, {
        method: "POST",
        body: { status: nextStatus },
      });
      setFeedback(`"${job.title}" marked as ${nextStatus}.`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteJob = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/jobs/${deleteTarget.id}/`, { method: "DELETE" });
      setFeedback(`"${deleteTarget.title}" has been deleted.`);
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    }
  };

  const openApplicants = async (job) => {
    setActiveJob(job);
    setLoadingApplicants(true);
    try {
      const data = await apiRequest(`/jobs/${job.id}/applicants/`);
      setApplicants(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleUpdateApplicant = async (appId, status, employer_notes) => {
    try {
      const updated = await apiRequest(`/applications/${appId}/status/`, {
        method: "PATCH",
        body: { status, employer_notes },
      });
      setApplicants((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <h1>Employer Dashboard</h1>
            <p>Manage your job listings, mark roles filled, and evaluate applicants.</p>
          </div>
          <Link to="/employer/jobs/new" className="btn btn-primary">
            <Plus size={16} /> Post a New Job
          </Link>
        </div>
      </div>

      <div className="container stack">
        <div className="stats-grid">
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Total Listings</div>
              <div className="stat-card-value">{summary.total_jobs ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
              <Briefcase size={20} />
            </span>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Open Roles</div>
              <div className="stat-card-value">{summary.open_jobs ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--success-soft)", color: "var(--success)" }}>
              <CheckCircle2 size={20} />
            </span>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Filled Roles</div>
              <div className="stat-card-value">{summary.filled_jobs ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--bg-subtle)", color: "var(--text-secondary)" }}>
              <CheckCircle2 size={20} />
            </span>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Total Applicants</div>
              <div className="stat-card-value">{summary.total_applications ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--warning-soft)", color: "var(--warning)" }}>
              <Users size={20} />
            </span>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Shortlisted</div>
              <div className="stat-card-value">{summary.shortlisted_count ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--info-soft)", color: "var(--info)" }}>
              <Sparkles size={20} />
            </span>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p className="muted">Loading your job listings…</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={34} className="muted" />
            <h3>No job listings yet</h3>
            <p>Create your first job post to start receiving applications from candidates.</p>
            <Link to="/employer/jobs/new" className="btn btn-primary">
              <Plus size={16} /> Post Your First Job
            </Link>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Compensation</th>
                    <th>Deadline</th>
                    <th>Applicants</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td>
                        <Link
                          to={`/jobs/${job.id}`}
                          style={{ fontWeight: 700, color: "var(--text-primary)" }}
                        >
                          {job.title}
                        </Link>
                        <div className="muted" style={{ fontSize: "0.83rem" }}>
                          {job.location} · {job.job_type_display} · {job.work_mode_display}
                        </div>
                      </td>
                      <td style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                        {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>{formatDate(job.application_deadline)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openApplicants(job)}
                        >
                          <Users size={14} /> {job.application_count ?? 0} Applicants
                        </button>
                      </td>
                      <td>
                        <StatusBadge status={job.status} label={job.status_display} />
                      </td>
                      <td>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, flexWrap: "nowrap" }}>
                          <Link
                            to={`/employer/jobs/${job.id}/edit`}
                            className="btn btn-ghost btn-icon"
                            title="Edit Listing"
                            aria-label="Edit listing"
                          >
                            <Edit3 size={16} />
                          </Link>
                          {job.status === "open" ? (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleToggleJobStatus(job, "filled")}
                              title="Mark as Filled"
                            >
                              Mark Filled
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleToggleJobStatus(job, "open")}
                              title="Reopen Job"
                            >
                              <RotateCcw size={13} /> Reopen
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-icon"
                            onClick={() => setDeleteTarget(job)}
                            title="Delete Listing"
                            aria-label="Delete listing"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Job Listing"
        subtitle={deleteTarget?.title}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger" onClick={handleDeleteJob}>
              Delete Permanently
            </button>
          </>
        }
      >
        <p className="text-secondary">
          Deleting this listing will also remove all associated applications. If you simply finished
          hiring, consider marking it as <strong>Filled</strong> instead.
        </p>
      </Modal>

      {/* Applicants Review Modal */}
      <Modal
        wide
        isOpen={Boolean(activeJob)}
        onClose={() => setActiveJob(null)}
        title={activeJob ? `Applicants — ${activeJob.title}` : "Applicants"}
        subtitle={`${applicants.length} application${applicants.length === 1 ? "" : "s"} received`}
        footer={
          <button type="button" className="btn btn-secondary" onClick={() => setActiveJob(null)}>
            Close
          </button>
        }
      >
        {loadingApplicants ? (
          <div className="loading-state" style={{ border: "none", padding: 32 }}>
            <div className="spinner" />
            <p className="muted">Loading candidates…</p>
          </div>
        ) : applicants.length === 0 ? (
          <div className="empty-state" style={{ border: "none", padding: 32 }}>
            <Users size={32} className="muted" />
            <h3>No applicants yet</h3>
            <p>Candidates who apply for this job will appear here for review.</p>
          </div>
        ) : (
          <div className="stack" style={{ gap: 14 }}>
            {applicants.map((app) => (
              <ApplicantReviewCard
                key={app.id}
                app={app}
                onSave={handleUpdateApplicant}
              />
            ))}
          </div>
        )}
      </Modal>
    </>
  );
}

function ApplicantReviewCard({ app, onSave }) {
  const [status, setStatus] = useState(app.status);
  const [notes, setNotes] = useState(app.employer_notes || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(app.id, status, notes);
    setSaving(false);
  };

  const skills = app.applicant_profile?.skills_list || [];

  return (
    <div className="applicant-card">
      <div className="row-between" style={{ alignItems: "flex-start" }}>
        <div>
          <h4 style={{ fontSize: "1.06rem" }}>{app.applicant_name}</h4>
          {app.applicant_profile?.headline && (
            <p className="text-secondary" style={{ fontSize: "0.87rem", fontWeight: 500 }}>
              {app.applicant_profile.headline}
            </p>
          )}
          <div className="job-meta-row" style={{ marginTop: 6 }}>
            <span className="job-meta-item">
              <Mail size={13} /> {app.applicant_email}
            </span>
            {app.applicant_location && (
              <span className="job-meta-item">
                <MapPin size={13} /> {app.applicant_location}
              </span>
            )}
            <span className="job-meta-item muted">Applied {formatDate(app.applied_at)}</span>
          </div>
        </div>
        <StatusBadge status={app.status} label={app.status_display} />
      </div>

      {skills.length > 0 && (
        <div className="job-badges-row">
          {skills.map((s) => (
            <span key={s} className="skill-chip">
              {s}
            </span>
          ))}
        </div>
      )}

      {app.cover_letter && (
        <div
          style={{
            background: "var(--bg-canvas)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
            padding: "12px 14px",
            fontSize: "0.89rem",
            color: "var(--text-secondary)",
          }}
        >
          <strong style={{ display: "block", fontSize: "0.79rem", color: "var(--text-muted)", marginBottom: 4 }}>
            COVER LETTER
          </strong>
          {app.cover_letter}
        </div>
      )}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {app.resume_url && (
          <a href={app.resume_url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
            <FileText size={14} /> View Resume
          </a>
        )}
        {app.portfolio_url && (
          <a href={app.portfolio_url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> Portfolio / GitHub
          </a>
        )}
      </div>

      {app.status !== "withdrawn" && (
        <div className="applicant-review-actions">
          <select
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Update applicant status"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            className="form-input"
            placeholder="Internal reviewer notes (e.g., strong SQL skills)…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={saving}
            onClick={handleSave}
          >
            {saving ? "Saving…" : "Update"}
          </button>
        </div>
      )}
    </div>
  );
}
