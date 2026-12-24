import React from "react";
import { Link } from "react-router-dom";
import { Briefcase, Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                <Briefcase size={18} strokeWidth={2.4} />
              </span>
              OpenHire
            </Link>
            <p className="footer-desc">
              An open-source job portal connecting talented candidates with modern teams. Built with
              React, Python, Django REST Framework, HTML5, CSS3, JavaScript, and SQL.
            </p>
          </div>

          <div className="footer-col">
            <h4>For Candidates</h4>
            <ul>
              <li>
                <Link to="/jobs">Browse All Jobs</Link>
              </li>
              <li>
                <Link to="/jobs?work_mode=remote">Remote Opportunities</Link>
              </li>
              <li>
                <Link to="/dashboard">Application Tracker</Link>
              </li>
              <li>
                <Link to="/profile">Build Your Profile</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>For Employers</h4>
            <ul>
              <li>
                <Link to="/register?role=employer">Create Employer Account</Link>
              </li>
              <li>
                <Link to="/employer/jobs/new">Post a Job Listing</Link>
              </li>
              <li>
                <Link to="/employer">Manage Listings</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Open Source</h4>
            <ul>
              <li>
                <a href="https://github.com/sayandhp/OSJobPortal" target="_blank" rel="noreferrer">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Github size={14} /> GitHub Repository
                  </span>
                </a>
              </li>
              <li>
                <Link to="/jobs?job_type=internship">Student Internships</Link>
              </li>
              <li>
                <Link to="/login">Demo Accounts</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 OpenHire Open Source Job Portal · MIT License</span>
          <span>Powered by React · Django · SQL</span>
        </div>
      </div>
    </footer>
  );
}
