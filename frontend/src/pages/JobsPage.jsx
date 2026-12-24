import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, MapPin, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { apiRequest } from "../api/client";
import { JobCard } from "../components/JobCard";
import { useAuth } from "../context/AuthContext";

const JOB_TYPES = [
  { value: "full_time", label: "Full-Time" },
  { value: "part_time", label: "Part-Time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

const WORK_MODES = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "on_site", label: "On-Site" },
];

const EXP_LEVELS = [
  { value: "entry", label: "Entry Level" },
  { value: "mid", label: "Mid Level" },
  { value: "senior", label: "Senior Level" },
  { value: "lead", label: "Lead / Manager" },
];

export function JobsPage() {
  const { isAuthenticated, isJobSeeker } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get("search") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [minSalary, setMinSalary] = useState(searchParams.get("min_salary") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "open");
  const [jobTypes, setJobTypes] = useState(
    searchParams.get("job_type") ? searchParams.get("job_type").split(",") : []
  );
  const [workModes, setWorkModes] = useState(
    searchParams.get("work_mode") ? searchParams.get("work_mode").split(",") : []
  );
  const [expLevels, setExpLevels] = useState(
    searchParams.get("experience_level") ? searchParams.get("experience_level").split(",") : []
  );
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const [jobs, setJobs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("search", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    if (minSalary.trim()) params.set("min_salary", minSalary.trim());
    if (sort && sort !== "newest") params.set("sort", sort);
    if (statusFilter && statusFilter !== "open") params.set("status", statusFilter);
    if (jobTypes.length > 0) params.set("job_type", jobTypes.join(","));
    if (workModes.length > 0) params.set("work_mode", workModes.join(","));
    if (expLevels.length > 0) params.set("experience_level", expLevels.join(","));
    if (page > 1) params.set("page", String(page));
    return params;
  }, [keyword, location, minSalary, sort, statusFilter, jobTypes, workModes, expLevels, page]);

  useEffect(() => {
    const params = buildQueryString();
    setSearchParams(params, { replace: true });

    let active = true;
    setLoading(true);
    setError("");
    const apiParams = new URLSearchParams(params);
    if (!apiParams.has("status")) apiParams.set("status", statusFilter);

    apiRequest(`/jobs/?${apiParams.toString()}`, { auth: isAuthenticated })
      .then((data) => {
        if (!active) return;
        setJobs(data.results || []);
        setTotalCount(data.count ?? 0);
        setHasNext(Boolean(data.next));
        setHasPrev(Boolean(data.previous));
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
  }, [buildQueryString, setSearchParams, isAuthenticated, statusFilter]);

  const toggleMulti = (setter, value) => {
    setPage(1);
    setter((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  };

  const resetFilters = () => {
    setKeyword("");
    setLocation("");
    setMinSalary("");
    setSort("newest");
    setStatusFilter("open");
    setJobTypes([]);
    setWorkModes([]);
    setExpLevels([]);
    setPage(1);
  };

  const handleToggleSave = async (job) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/jobs" } });
      return;
    }
    try {
      const res = await apiRequest(`/jobs/${job.id}/save/`, { method: "POST" });
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, is_saved: res.saved } : j)));
    } catch {
      // ignore
    }
  };

  const activeFilterCount =
    jobTypes.length +
    workModes.length +
    expLevels.length +
    (minSalary ? 1 : 0) +
    (statusFilter !== "open" ? 1 : 0);

  return (
    <>
      <div className="page-header">
        <div className="container">
          <div className="page-header-inner" style={{ marginBottom: 18 }}>
            <div>
              <h1>Explore Job Listings</h1>
              <p>Filter open opportunities by keyword, location, work mode, experience, and salary.</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary mobile-filter-toggle"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
            >
              <SlidersHorizontal size={16} /> Filters
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </button>
          </div>

          <div className="hero-search" style={{ boxShadow: "var(--shadow-xs)" }}>
            <div className="search-field">
              <Search size={18} className="muted" />
              <label htmlFor="jobs-search" className="sr-only">
                Search keywords
              </label>
              <input
                id="jobs-search"
                type="text"
                placeholder="Search title, skills (e.g., Python, React, SQL), or company…"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="search-field search-divider">
              <MapPin size={18} className="muted" />
              <label htmlFor="jobs-location" className="sr-only">
                Location
              </label>
              <input
                id="jobs-location"
                type="text"
                placeholder="Location (e.g., Remote, San Francisco)"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </div>
      </div>

      <div className="container jobs-layout">
        <aside className={`filter-panel ${mobileFiltersOpen ? "open" : ""}`} aria-label="Job filters">
          <div className="filter-panel-head">
            <h3 style={{ fontSize: "1rem", display: "flex", alignItems: "center", gap: 7 }}>
              <SlidersHorizontal size={16} /> Filter Results
            </h3>
            {activeFilterCount > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                Clear all
              </button>
            )}
          </div>

          <div className="filter-section">
            <span className="filter-section-label">Job Type</span>
            <div className="checkbox-list">
              {JOB_TYPES.map((item) => (
                <label key={item.value} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={jobTypes.includes(item.value)}
                    onChange={() => toggleMulti(setJobTypes, item.value)}
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <span className="filter-section-label">Work Mode</span>
            <div className="checkbox-list">
              {WORK_MODES.map((item) => (
                <label key={item.value} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={workModes.includes(item.value)}
                    onChange={() => toggleMulti(setWorkModes, item.value)}
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <span className="filter-section-label">Experience Level</span>
            <div className="checkbox-list">
              {EXP_LEVELS.map((item) => (
                <label key={item.value} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={expLevels.includes(item.value)}
                    onChange={() => toggleMulti(setExpLevels, item.value)}
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <label htmlFor="min-salary" className="filter-section-label">
              Minimum Salary (USD)
            </label>
            <select
              id="min-salary"
              className="form-select"
              value={minSalary}
              onChange={(e) => {
                setMinSalary(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Any salary</option>
              <option value="50000">$50,000+</option>
              <option value="75000">$75,000+</option>
              <option value="100000">$100,000+</option>
              <option value="130000">$130,000+</option>
            </select>
          </div>

          <div className="filter-section" style={{ marginBottom: 0 }}>
            <label htmlFor="status-filter" className="filter-section-label">
              Listing Status
            </label>
            <select
              id="status-filter"
              className="form-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="open">Open positions only</option>
              <option value="all">Include filled & closed</option>
            </select>
          </div>
        </aside>

        <section>
          <div className="results-toolbar">
            <p className="text-secondary" style={{ fontWeight: 500 }}>
              Showing <strong style={{ color: "var(--text-primary)" }}>{totalCount}</strong>{" "}
              {totalCount === 1 ? "job" : "jobs"}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <label htmlFor="sort-select" className="muted" style={{ fontSize: "0.86rem" }}>
                Sort by
              </label>
              <select
                id="sort-select"
                className="form-select"
                style={{ width: "auto", padding: "8px 12px" }}
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="newest">Most Recent</option>
                <option value="deadline">Deadline Soon</option>
                <option value="salary_high">Highest Salary</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 20 }}>
              {error}
            </div>
          )}

          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p className="muted">Searching job listings…</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <Search size={32} className="muted" />
              <h3>No matching jobs found</h3>
              <p>Try broadening your keyword, clearing a filter, or checking different locations.</p>
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                Reset all filters
              </button>
            </div>
          ) : (
            <>
              <div className="jobs-grid cols-2">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    showSave={!isAuthenticated || isJobSeeker}
                    onToggleSave={handleToggleSave}
                  />
                ))}
              </div>

              {(hasPrev || hasNext) && (
                <div className="pagination">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!hasPrev}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={16} /> Previous
                  </button>
                  <span className="text-secondary" style={{ fontSize: "0.9rem", padding: "0 10px" }}>
                    Page {page}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!hasNext}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
