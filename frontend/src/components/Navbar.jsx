import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Briefcase, LayoutDashboard, LogOut, Menu, Plus, User, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, isAuthenticated, isEmployer, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate("/");
  };

  const closeMenu = () => setMenuOpen(false);

  const initials = user
    ? `${user.first_name?.[0] || user.username?.[0] || "U"}${user.last_name?.[0] || ""}`.toUpperCase()
    : "U";

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">
            <Briefcase size={18} strokeWidth={2.4} />
          </span>
          OpenHire
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Home
          </NavLink>
          <NavLink to="/jobs" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Browse Jobs
          </NavLink>
          {isAuthenticated && isEmployer && (
            <NavLink
              to="/employer"
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <LayoutDashboard size={15} /> Employer Dashboard
            </NavLink>
          )}
          {isAuthenticated && !isEmployer && (
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <LayoutDashboard size={15} /> My Applications
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          ) : (
            <>
              {isEmployer && (
                <Link to="/employer/jobs/new" className="btn btn-primary btn-sm">
                  <Plus size={15} /> Post Job
                </Link>
              )}
              <Link to="/profile" className="nav-user-pill" title="Manage Profile">
                <span className="avatar-circle">{initials}</span>
                <span>{user.first_name || user.username}</span>
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut size={17} />
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" end className="nav-link" onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/jobs" className="nav-link" onClick={closeMenu}>
            Browse Jobs
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink
                to={isEmployer ? "/employer" : "/dashboard"}
                className="nav-link"
                onClick={closeMenu}
              >
                <LayoutDashboard size={16} />{" "}
                {isEmployer ? "Employer Dashboard" : "My Applications"}
              </NavLink>
              {isEmployer && (
                <NavLink to="/employer/jobs/new" className="nav-link" onClick={closeMenu}>
                  <Plus size={16} /> Post a New Job
                </NavLink>
              )}
              <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
                <User size={16} /> Profile Settings
              </NavLink>
              <div className="mobile-drawer-divider" />
              <button type="button" className="btn btn-danger-outline btn-block" onClick={handleLogout}>
                <LogOut size={16} /> Sign Out
              </button>
            </>
          ) : (
            <>
              <div className="mobile-drawer-divider" />
              <Link to="/login" className="btn btn-secondary btn-block" onClick={closeMenu}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-block" onClick={closeMenu}>
                Create Account
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
