import React from "react";
import { Link } from "react-router-dom";
import { Bookmark, Calendar, CheckCircle2, MapPin } from "lucide-react";
import { formatDate, formatSalary, getCompanyGradient, getCompanyInitials, timeAgo } from "../utils/format";
import { StatusBadge } from "./StatusBadge";

export function JobCard({ job, onToggleSave, showSave = true }) {
  const initials = getCompanyInitials(job.company_name);
  const gradient = getCompanyGradient(job.company_name);
  const skills = (job.skills_list || []).slice(0, 4);

  return (
    <article className="job-card">
      <div className="job-card-header">
        <div className="job-card-identity">
          <div className="company-avatar" style={{ background: gradient }} aria-hidden="true">
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <Link to={`/jobs/${job.id}`} className="job-card-title">
              {job.title}
            </Link>
            <div className="job-card-company">{job.company_name}</div>
          </div>
        </div>

        {showSave && onToggleSave && (
          <button
            type="button"
            className={`save-btn ${job.is_saved ? "saved" : ""}`}
            onClick={() => onToggleSave(job)}
            aria-label={job.is_saved ? "Remove saved job" : "Save job"}
            title={job.is_saved ? "Saved" : "Save job"}
          >
            <Bookmark size={16} fill={job.is_saved ? "currentColor" : "none"} />
          </button>
        )}
      </div>

      <div className="job-meta-row">
        <span className="job-meta-item">
          <MapPin size={14} /> {job.location}
        </span>
        <span className="job-meta-item">
          <Calendar size={14} /> Due {formatDate(job.application_deadline)}
        </span>
      </div>

      <div className="job-badges-row">
        <span className="badge badge-blue">{job.job_type_display || job.job_type}</span>
        <span className="badge badge-neutral">{job.work_mode_display || job.work_mode}</span>
        {job.status !== "open" ? (
          <StatusBadge status={job.status} label={job.status_display} />
        ) : (
          job.has_applied && (
            <span className="badge badge-green">
              <CheckCircle2 size={12} /> Applied
            </span>
          )
        )}
      </div>

      {skills.length > 0 && (
        <div className="job-card-skills">
          {skills.map((skill) => (
            <span key={skill} className="skill-chip">
              {skill}
            </span>
          ))}
          {job.skills_list.length > 4 && (
            <span className="skill-chip">+{job.skills_list.length - 4}</span>
          )}
        </div>
      )}

      <div className="job-card-footer">
        <span className="salary-text">
          {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
        </span>
        <span className="muted" style={{ fontSize: "0.8rem" }}>
          {timeAgo(job.created_at)}
        </span>
      </div>
    </article>
  );
}
