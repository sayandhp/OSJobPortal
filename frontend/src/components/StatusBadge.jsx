import React from "react";

const STATUS_CLASS = {
  open: "badge-green",
  filled: "badge-neutral",
  closed: "badge-red",
  applied: "badge-blue",
  reviewing: "badge-amber",
  shortlisted: "badge-indigo",
  interview: "badge-indigo",
  accepted: "badge-green",
  rejected: "badge-red",
  withdrawn: "badge-neutral",
};

export function StatusBadge({ status, label }) {
  const cls = STATUS_CLASS[status] || "badge-neutral";
  const text = label || (status ? status.replace(/_/g, " ") : "Unknown");
  return (
    <span className={`badge ${cls}`} style={{ textTransform: "capitalize" }}>
      {text}
    </span>
  );
}
