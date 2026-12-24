import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="container" style={{ padding: "88px 24px" }}>
      <div className="empty-state" style={{ maxWidth: 520, margin: "0 auto" }}>
        <Compass size={40} color="var(--accent)" />
        <h3>Page Not Found</h3>
        <p>The page you are looking for does not exist or may have been moved.</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} /> Return Home
        </Link>
      </div>
    </div>
  );
}
