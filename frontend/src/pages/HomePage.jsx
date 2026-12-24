import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { JobCard } from "../components/JobCard";
import { useAuth } from "../context/AuthContext";

const POPULAR_SEARCHES = ["Python", "Django", "React", "SQL", "Remote", "Internship"];

export function HomePage() {
  const { isAuthenticated, isJobSeeker } = useAuth();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({
    open_jobs: 0,
    total_companies: 0,
    total_seekers: 0,
    total_applications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/jobs/?status=open&sort=newest", { auth: isAuthenticated }),
      apiRequest("/stats/", { auth: false }),
    ])
      .then(([jobsData, statsData]) => {
        if (!active) return;
        setJobs((jobsData.results || []).slice(0, 6));
        setStats(statsData);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("search", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const handleQuickPill = (term) => {
    if (term === "Remote") navigate("/jobs?work_mode=remote");
    else if (term === "Internship") navigate("/jobs?job_type=internship");
    else navigate(`/jobs?search=${encodeURIComponent(term)}`);
  };

  const handleToggleSave = async (job) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/jobs/${job.id}` } });
      return;
    }
    try {
      const res = await apiRequest(`/jobs/${job.id}/save/`, { method: "POST" });
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, is_saved: res.saved } : j)));
    } catch {
      // ignore
    }
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-eyebrow">
            <Sparkles size={14} /> Open Source Job Portal · MIT Licensed
          </div>
          <h1 className="hero-title">
            Discover your next role in <span>open, transparent</span> hiring
          </h1>
          <p className="hero-subtitle">
            Connect directly with hiring teams, filter opportunities by skill and work mode, and
            track every application in one calm, unified workspace.
          </p>

          <form className="hero-search" onSubmit={handleSearch} role="search">
            <div className="search-field">
              <Search size={18} className="muted" aria-hidden="true" />
              <label htmlFor="hero-keyword" className="sr-only">
                Job title, skill, or company
              </label>
              <input
                id="hero-keyword"
                type="text"
                placeholder="Job title, skill, or company…"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <div className="search-field search-divider">
              <MapPin size={18} className="muted" aria-hidden="true" />
              <label htmlFor="hero-location" className="sr-only">
                Location
              </label>
              <input
                id="hero-location"
                type="text"
                placeholder="City, country, or Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg">
              Search Jobs
            </button>
          </form>

          <div className="hero-pills">
            <span>Popular:</span>
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                className="hero-pill-btn"
                onClick={() => handleQuickPill(term)}
              >
                {term}
              </button>
            ))}
          </div>

          <div className="hero-metrics">
            <div className="hero-metric">
              <strong>{stats.open_jobs}</strong>
              <span>Open Positions</span>
            </div>
            <div className="hero-metric">
              <strong>{stats.total_companies}</strong>
              <span>Hiring Companies</span>
            </div>
            <div className="hero-metric">
              <strong>{stats.total_seekers}</strong>
              <span>Active Candidates</span>
            </div>
            <div className="hero-metric">
              <strong>{stats.total_applications}</strong>
              <span>Applications Sent</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Featured Open Positions</h2>
              <p>Handpicked roles actively reviewing applications right now.</p>
            </div>
            <Link to="/jobs" className="btn btn-secondary">
              View all jobs <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p className="muted">Loading latest opportunities…</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <Briefcase size={32} className="muted" />
              <h3>No open jobs yet</h3>
              <p>Check back soon or create an employer account to publish the first listing.</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  showSave={!isAuthenticated || isJobSeeker}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>How OpenHire Works</h2>
              <p>Simple workflows designed for both candidates and employers.</p>
            </div>
          </div>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-icon">
                <UserPlus size={22} />
              </div>
              <h3>1. Create Your Profile</h3>
              <p>
                Register as a job seeker or employer with secure JWT authentication. Add your
                skills, work history, resume, or company profile.
              </p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <Search size={22} />
              </div>
              <h3>2. Match & Filter Fast</h3>
              <p>
                Search across keywords, locations, work modes, experience levels, and salary bands
                powered by indexed SQL queries.
              </p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <Send size={22} />
              </div>
              <h3>3. Apply & Track Status</h3>
              <p>
                Submit applications with a cover letter and resume in seconds. Track every stage
                from review to shortlist and offer.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-split">
            <div className="cta-card seeker">
              <div>
                <span
                  className="badge"
                  style={{
                    background: "rgba(255,255,255,0.14)",
                    color: "#fff",
                    marginBottom: 14,
                  }}
                >
                  For Job Seekers
                </span>
                <h3>Land a role that fits your skills</h3>
                <p>
                  Build a structured profile with work history, bookmark promising roles, and manage
                  all your applications from one dashboard.
                </p>
              </div>
              <div>
                <Link
                  to="/register?role=job_seeker"
                  className="btn btn-lg"
                  style={{ background: "#fff", color: "#0f172a" }}
                >
                  Join as Candidate <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="cta-card employer">
              <div>
                <span
                  className="badge"
                  style={{
                    background: "rgba(255,255,255,0.18)",
                    color: "#fff",
                    marginBottom: 14,
                  }}
                >
                  <ShieldCheck size={13} /> For Employers
                </span>
                <h3>Hire engineers & builders faster</h3>
                <p>
                  Publish detailed job listings, edit or close roles anytime, review candidate
                  resumes, and move top applicants forward cleanly.
                </p>
              </div>
              <div>
                <Link
                  to="/register?role=employer"
                  className="btn btn-lg"
                  style={{ background: "#fff", color: "#0f766e" }}
                >
                  Post a Job Free <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
