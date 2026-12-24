import React, { useEffect, useState } from "react";
import { Briefcase, Building2, CheckCircle2, FileText, Plus, Save, Trash2, Upload } from "lucide-react";
import { apiRequest } from "../api/client";
import { Modal } from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";

export function ProfilePage() {
  const { user, isEmployer, refreshProfile } = useAuth();
  const [form, setForm] = useState({});
  const [resumeFile, setResumeFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Work Experience modal state (for Job Seekers)
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [expForm, setExpForm] = useState({
    job_title: "",
    company: "",
    location: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: "",
  });
  const [expError, setExpError] = useState("");

  useEffect(() => {
    if (!user) return;
    if (isEmployer) {
      const ep = user.employer_profile || {};
      setForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        phone: user.phone || "",
        location: user.location || "",
        company_name: ep.company_name || "",
        company_website: ep.company_website || "",
        company_size: ep.company_size || "",
        industry: ep.industry || "",
        company_location: ep.company_location || "",
        company_description: ep.company_description || "",
      });
    } else {
      const sp = user.seeker_profile || {};
      setForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        phone: user.phone || "",
        location: user.location || "",
        headline: sp.headline || "",
        bio: sp.bio || "",
        skills: sp.skills || "",
        education: sp.education || "",
        portfolio_url: sp.portfolio_url || "",
        linkedin_url: sp.linkedin_url || "",
        github_url: sp.github_url || "",
      });
    }
  }, [user, isEmployer]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      if (resumeFile && !isEmployer) {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v ?? ""));
        fd.append("resume", resumeFile);
        await apiRequest("/auth/me/", { method: "PATCH", body: fd, isFormData: true });
      } else {
        await apiRequest("/auth/me/", { method: "PATCH", body: form });
      }
      await refreshProfile();
      setResumeFile(null);
      setFeedback({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleAddExperience = async (e) => {
    e.preventDefault();
    setExpError("");
    try {
      await apiRequest("/auth/experiences/", {
        method: "POST",
        body: {
          ...expForm,
          end_date: expForm.is_current || !expForm.end_date ? null : expForm.end_date,
        },
      });
      await refreshProfile();
      setExpModalOpen(false);
      setExpForm({
        job_title: "",
        company: "",
        location: "",
        start_date: "",
        end_date: "",
        is_current: false,
        description: "",
      });
    } catch (err) {
      setExpError(err.message);
    }
  };

  const handleDeleteExperience = async (expId) => {
    try {
      await apiRequest(`/auth/experiences/${expId}/`, { method: "DELETE" });
      await refreshProfile();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const skillPreview = (form.skills || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <>
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <h1>{isEmployer ? "Company & Contact Profile" : "Candidate Profile"}</h1>
            <p>
              {isEmployer
                ? "Keep your organization details up to date so candidates trust your listings."
                : "Showcase your skills, work history, and resume to hiring teams."}
            </p>
          </div>
          <span className={`badge ${isEmployer ? "badge-green" : "badge-blue"}`}>
            {isEmployer ? <Building2 size={13} /> : <Briefcase size={13} />}
            {isEmployer ? "Employer Account" : "Job Seeker Account"}
          </span>
        </div>
      </div>

      <div className="container stack" style={{ maxWidth: 880 }}>
        {feedback.text && (
          <div className={`alert ${feedback.type === "success" ? "alert-success" : "alert-error"}`}>
            {feedback.type === "success" && <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />}
            <span>{feedback.text}</span>
          </div>
        )}

        <form className="card stack" onSubmit={handleSave}>
          <h2 style={{ fontSize: "1.2rem" }}>Contact Details</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="pf-first" className="form-label">First Name</label>
              <input
                id="pf-first"
                className="form-input"
                value={form.first_name || ""}
                onChange={(e) => update("first_name", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="pf-last" className="form-label">Last Name</label>
              <input
                id="pf-last"
                className="form-input"
                value={form.last_name || ""}
                onChange={(e) => update("last_name", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="pf-email" className="form-label">Email Address</label>
              <input id="pf-email" className="form-input" disabled value={user?.email || ""} />
            </div>
            <div className="form-group">
              <label htmlFor="pf-phone" className="form-label">Phone</label>
              <input
                id="pf-phone"
                className="form-input"
                placeholder="+1 555-0100"
                value={form.phone || ""}
                onChange={(e) => update("phone", e.target.value)}
              />
            </div>
            <div className="form-group full">
              <label htmlFor="pf-loc" className="form-label">Location</label>
              <input
                id="pf-loc"
                className="form-input"
                placeholder="City, Country"
                value={form.location || ""}
                onChange={(e) => update("location", e.target.value)}
              />
            </div>
          </div>

          {isEmployer ? (
            <>
              <h2 style={{ fontSize: "1.2rem", paddingTop: 12, borderTop: "1px solid var(--border)" }}>
                Organization Details
              </h2>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="ep-name" className="form-label">Company Name *</label>
                  <input
                    id="ep-name"
                    className="form-input"
                    required
                    value={form.company_name || ""}
                    onChange={(e) => update("company_name", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="ep-industry" className="form-label">Industry</label>
                  <input
                    id="ep-industry"
                    className="form-input"
                    placeholder="e.g., Developer Tools"
                    value={form.industry || ""}
                    onChange={(e) => update("industry", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="ep-size" className="form-label">Company Size</label>
                  <select
                    id="ep-size"
                    className="form-select"
                    value={form.company_size || ""}
                    onChange={(e) => update("company_size", e.target.value)}
                  >
                    <option value="">Select size</option>
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-1000">201-1,000 employees</option>
                    <option value="1000+">1,000+ employees</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="ep-loc" className="form-label">Headquarters</label>
                  <input
                    id="ep-loc"
                    className="form-input"
                    value={form.company_location || ""}
                    onChange={(e) => update("company_location", e.target.value)}
                  />
                </div>
                <div className="form-group full">
                  <label htmlFor="ep-web" className="form-label">Company Website</label>
                  <input
                    id="ep-web"
                    type="url"
                    className="form-input"
                    placeholder="https://company.example.com"
                    value={form.company_website || ""}
                    onChange={(e) => update("company_website", e.target.value)}
                  />
                </div>
                <div className="form-group full">
                  <label htmlFor="ep-desc" className="form-label">Company Description</label>
                  <textarea
                    id="ep-desc"
                    className="form-textarea"
                    rows={4}
                    value={form.company_description || ""}
                    onChange={(e) => update("company_description", e.target.value)}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <h2 style={{ fontSize: "1.2rem", paddingTop: 12, borderTop: "1px solid var(--border)" }}>
                Professional Profile
              </h2>
              <div className="form-grid">
                <div className="form-group full">
                  <label htmlFor="sp-headline" className="form-label">Headline</label>
                  <input
                    id="sp-headline"
                    className="form-input"
                    placeholder="e.g., Full-Stack Developer | Python, Django, React & SQL"
                    value={form.headline || ""}
                    onChange={(e) => update("headline", e.target.value)}
                  />
                </div>
                <div className="form-group full">
                  <label htmlFor="sp-bio" className="form-label">Summary / Bio</label>
                  <textarea
                    id="sp-bio"
                    className="form-textarea"
                    rows={3}
                    value={form.bio || ""}
                    onChange={(e) => update("bio", e.target.value)}
                  />
                </div>
                <div className="form-group full">
                  <label htmlFor="sp-skills" className="form-label">Skills (comma-separated)</label>
                  <input
                    id="sp-skills"
                    className="form-input"
                    placeholder="Python, Django, React, JavaScript, HTML, CSS, SQL"
                    value={form.skills || ""}
                    onChange={(e) => update("skills", e.target.value)}
                  />
                  {skillPreview.length > 0 && (
                    <div className="job-badges-row" style={{ marginTop: 6 }}>
                      {skillPreview.map((s) => (
                        <span key={s} className="skill-chip">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="form-group full">
                  <label htmlFor="sp-edu" className="form-label">Education</label>
                  <textarea
                    id="sp-edu"
                    className="form-textarea"
                    rows={2}
                    placeholder="e.g., B.S. in Computer Science, State University (2025)"
                    value={form.education || ""}
                    onChange={(e) => update("education", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="sp-port" className="form-label">Portfolio URL</label>
                  <input
                    id="sp-port"
                    type="url"
                    className="form-input"
                    value={form.portfolio_url || ""}
                    onChange={(e) => update("portfolio_url", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="sp-gh" className="form-label">GitHub URL</label>
                  <input
                    id="sp-gh"
                    type="url"
                    className="form-input"
                    value={form.github_url || ""}
                    onChange={(e) => update("github_url", e.target.value)}
                  />
                </div>
                <div className="form-group full">
                  <label htmlFor="sp-li" className="form-label">LinkedIn URL</label>
                  <input
                    id="sp-li"
                    type="url"
                    className="form-input"
                    value={form.linkedin_url || ""}
                    onChange={(e) => update("linkedin_url", e.target.value)}
                  />
                </div>
                <div className="form-group full">
                  <label htmlFor="sp-resume" className="form-label">Default Resume (PDF, DOC, DOCX · max 5 MB)</label>
                  <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                    <label
                      htmlFor="sp-resume"
                      className="btn btn-secondary btn-sm"
                      style={{ cursor: "pointer" }}
                    >
                      <Upload size={14} /> {resumeFile ? resumeFile.name : "Upload New Resume"}
                      <input
                        id="sp-resume"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="sr-only"
                        onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    {user?.seeker_profile?.resume_url && (
                      <a
                        href={user.seeker_profile.resume_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-ghost btn-sm"
                      >
                        <FileText size={14} /> View Current Resume
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 8 }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              <Save size={16} /> {saving ? "Saving…" : "Save Profile Changes"}
            </button>
          </div>
        </form>

        {!isEmployer && (
          <section className="card stack">
            <div className="row-between">
              <div>
                <h2 style={{ fontSize: "1.2rem" }}>Work History</h2>
                <p className="muted" style={{ fontSize: "0.88rem" }}>
                  Add relevant jobs, internships, or open-source experience.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setExpError("");
                  setExpModalOpen(true);
                }}
              >
                <Plus size={15} /> Add Experience
              </button>
            </div>

            {(user?.seeker_profile?.work_experiences || []).length === 0 ? (
              <div className="empty-state" style={{ padding: 30 }}>
                <p style={{ margin: 0 }}>No work experience added yet.</p>
              </div>
            ) : (
              <div className="stack" style={{ gap: 12 }}>
                {user.seeker_profile.work_experiences.map((exp) => (
                  <div key={exp.id} className="exp-card">
                    <div>
                      <h4 style={{ fontSize: "1rem" }}>{exp.job_title}</h4>
                      <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                        {exp.company}
                        {exp.location ? ` · ${exp.location}` : ""}
                      </p>
                      <p className="muted" style={{ fontSize: "0.82rem", marginTop: 2 }}>
                        {formatDate(exp.start_date)} – {exp.is_current ? "Present" : formatDate(exp.end_date)}
                      </p>
                      {exp.description && (
                        <p className="text-secondary" style={{ fontSize: "0.89rem", marginTop: 8 }}>
                          {exp.description}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-icon"
                      onClick={() => handleDeleteExperience(exp.id)}
                      aria-label="Delete experience"
                      title="Remove"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <Modal
        isOpen={expModalOpen}
        onClose={() => setExpModalOpen(false)}
        title="Add Work Experience"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setExpModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="add-exp-form" className="btn btn-primary">
              Add Entry
            </button>
          </>
        }
      >
        <form id="add-exp-form" className="stack" style={{ gap: 14 }} onSubmit={handleAddExperience}>
          {expError && <div className="alert alert-error">{expError}</div>}
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="exp-title" className="form-label">Job Title *</label>
              <input
                id="exp-title"
                className="form-input"
                required
                value={expForm.job_title}
                onChange={(e) => setExpForm({ ...expForm, job_title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="exp-company" className="form-label">Company *</label>
              <input
                id="exp-company"
                className="form-input"
                required
                value={expForm.company}
                onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label htmlFor="exp-loc" className="form-label">Location</label>
              <input
                id="exp-loc"
                className="form-input"
                value={expForm.location}
                onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="exp-start" className="form-label">Start Date *</label>
              <input
                id="exp-start"
                type="date"
                className="form-input"
                required
                value={expForm.start_date}
                onChange={(e) => setExpForm({ ...expForm, start_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="exp-end" className="form-label">End Date</label>
              <input
                id="exp-end"
                type="date"
                className="form-input"
                disabled={expForm.is_current}
                value={expForm.end_date}
                onChange={(e) => setExpForm({ ...expForm, end_date: e.target.value })}
              />
            </div>
            <div className="form-group full">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={expForm.is_current}
                  onChange={(e) => setExpForm({ ...expForm, is_current: e.target.checked })}
                />
                I currently work in this role
              </label>
            </div>
            <div className="form-group full">
              <label htmlFor="exp-desc" className="form-label">Description</label>
              <textarea
                id="exp-desc"
                className="form-textarea"
                rows={3}
                value={expForm.description}
                onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
              />
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
