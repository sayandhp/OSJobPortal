import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { JobCard } from "../components/JobCard";
import { Modal } from "../components/Modal";
import { StatusBadge } from "../components/StatusBadge";
import { formatDate } from "../utils/format";

const APP_FILTERS = [
  { key: "all", label: "All" },
  { key: "applied", label: "Applied" },
  { key: "reviewing", label: "Under Review" },
  { key: "shortlisted", label: "Shortlisted" },
  { key: "interview", label: "Interview" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Rejected" },
  { key: "withdrawn", label: "Withdrawn" },
];

export function SeekerDashboardPage() {
  const [tab, setTab] = useState("applications");
  const [statusFilter, setStatusFilter] = useState("all");
  const [summary, setSummary] = useState({});
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [withdrawTarget, setWithdrawTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [sumData, appData, savedData] = await Promise.all([
        apiRequest("/dashboard/summary/"),
        apiRequest(`/applications/${statusFilter !== "all" ? `?status=${statusFilter}` : ""}`),
        apiRequest("/saved-jobs/"),
      ]);
      setSummary(sumData);
      setApplications(appData || []);
      setSavedJobs(savedData || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleWithdraw = async () => {
    if (!withdrawTarget) return;
    try {
      await apiRequest(`/applications/${withdrawTarget.id}/`, { method: "DELETE" });
      setWithdrawTarget(null);
      loadData();
    } catch (err) {
      setError(err.message);
      setWithdrawTarget(null);
    }
  };

  const handleUnsave = async (job) => {
    try {
      await apiRequest(`/jobs/${job.id}/save/`, { method: "POST" });
      setSavedJobs((prev) => prev.filter((item) => item.job !== job.id));
      setSummary((prev) => ({ ...prev, saved_jobs: Math.max(0, (prev.saved_jobs || 1) - 1) }));
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <h1>Job Seeker Dashboard</h1>
            <p>Track submitted applications, employer feedback, and saved opportunities.</p>
          </div>
          <Link to="/jobs" className="btn btn-primary">
            <Briefcase size={16} /> Browse Jobs
          </Link>
        </div>
      </div>

      <div className="container stack">
        <div className="stats-grid">
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Total Applications</div>
              <div className="stat-card-value">{summary.total_applications ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
              <Send size={20} />
            </span>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Active Pipeline</div>
              <div className="stat-card-value">{summary.active_applications ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--warning-soft)", color: "var(--warning)" }}>
              <Clock size={20} />
            </span>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Shortlisted / Interviews</div>
              <div className="stat-card-value">{summary.shortlisted_count ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--info-soft)", color: "var(--info)" }}>
              <Sparkles size={20} />
            </span>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Offers Accepted</div>
              <div className="stat-card-value">{summary.accepted_count ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--success-soft)", color: "var(--success)" }}>
              <CheckCircle2 size={20} />
            </span>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-card-label">Saved Jobs</div>
              <div className="stat-card-value">{summary.saved_jobs ?? 0}</div>
            </div>
            <span className="stat-icon" style={{ background: "var(--bg-subtle)", color: "var(--text-secondary)" }}>
              <Bookmark size={20} />
            </span>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="row-between">
          <div className="tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "applications"}
              className={`tab-btn ${tab === "applications" ? "active" : ""}`}
              onClick={() => setTab("applications")}
            >
              My Applications ({summary.total_applications ?? 0})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "saved"}
              className={`tab-btn ${tab === "saved" ? "active" : ""}`}
              onClick={() => setTab("saved")}
            >
              Saved Jobs ({summary.saved_jobs ?? 0})
            </button>
          </div>

          {tab === "applications" && (
            <select
              aria-label="Filter applications by status"
              className="form-select"
              style={{ width: "auto", minWidth: 180 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {APP_FILTERS.map((f) => (
                <option key={f.key} value={f.key}>
                  Status: {f.label}
                </option>
              ))}
            </select>
          )}
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p className="muted">Loading your dashboard…</p>
          </div>
        ) : tab === "applications" ? (
          applications.length === 0 ? (
            <div className="empty-state">
              <Send size={32} className="muted" />
              <h3>No applications found</h3>
              <p>
                {statusFilter === "all"
                  ? "Start exploring open positions and submit your first application."
                  : "No applications match the selected status filter."}
              </p>
              <Link to="/jobs" className="btn btn-primary">
                Find Jobs
              </Link>
            </div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Role & Company</th>
                      <th>Location</th>
                      <th>Applied On</th>
                      <th>Deadline</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <Link
                            to={`/jobs/${app.job}`}
                            style={{ fontWeight: 700, color: "var(--text-primary)" }}
                          >
                            {app.job_title}
                          </Link>
                          <div className="muted" style={{ fontSize: "0.84rem" }}>
                            {app.company_name} · {app.job_type_display}
                          </div>
                        </td>
                        <td>{app.job_location}</td>
                        <td>{formatDate(app.applied_at)}</td>
                        <td>{formatDate(app.job_deadline)}</td>
                        <td>
                          <StatusBadge status={app.status} label={app.status_display} />
                        </td>
                        <td>
                          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                            <Link
                              to={`/jobs/${app.job}`}
                              className="btn btn-secondary btn-sm"
                              title="View Job"
                            >
                              <ExternalLink size={14} /> View
                            </Link>
                            {app.status !== "withdrawn" && app.status !== "accepted" && (
                              <button
                                type="button"
                                className="btn btn-danger-outline btn-sm"
                                onClick={() => setWithdrawTarget(app)}
                                title="Withdraw Application"
                              >
                                <Trash2 size={14} /> Withdraw
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : savedJobs.length === 0 ? (
          <div className="empty-state">
            <Bookmark size={32} className="muted" />
            <h3>No saved jobs yet</h3>
            <p>Bookmark interesting roles while browsing to revisit them anytime.</p>
            <Link to="/jobs" className="btn btn-primary">
              Browse Opportunities
            </Link>
          </div>
        ) : (
          <div className="jobs-grid">
            {savedJobs.map((item) => (
              <JobCard
                key={item.id}
                job={{ ...item.job_detail, is_saved: true }}
                onToggleSave={handleUnsave}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        title="Withdraw Application"
        subtitle={withdrawTarget ? `${withdrawTarget.job_title} at ${withdrawTarget.company_name}` : ""}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setWithdrawTarget(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger" onClick={handleWithdraw}>
              Yes, Withdraw
            </button>
          </>
        }
      >
        <p className="text-secondary">
          Are you sure you want to withdraw this application? The employer will see the updated
          withdrawn status on their dashboard.
        </p>
      </Modal>
    </>
  );
}
