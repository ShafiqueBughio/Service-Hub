import React from "react";

/**
 * Single labelled progress bar row.
 * Used in the Bids Success Rate card to show Bid on Jobs / Success on Jobs / Proposal Viewed.
 *
 * @param {string} label   — row label
 * @param {number} value   — raw count
 * @param {number} max     — maximum value (used to compute fill width)
 * @param {string} color   — Tailwind bg class for the filled portion
 */
const StatProgressBar = ({ label, value = 0, max = 1, color = "bg-teal-700" }) => {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div className="flex items-center gap-3">
      <p className="text-xs text-gray-600 w-28 shrink-0">{label}</p>
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs font-semibold text-gray-700 w-6 text-right shrink-0">{value}</p>
    </div>
  );
};

export default StatProgressBar;
