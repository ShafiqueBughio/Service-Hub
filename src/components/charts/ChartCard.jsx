import React from "react";

/**
 * Reusable white card wrapper for chart sections.
 *
 * @param {string}    title    — section heading (shown above the card)
 * @param {ReactNode} action   — optional right-side element in the heading row
 * @param {ReactNode} children
 */
const ChartCard = ({ title, action, children }) => (
  <div className="flex flex-col gap-3">
    {/* Heading row */}
    <div className="flex items-center justify-between">
      <h2 className="text-base font-semibold text-gray-700">{title}</h2>
      {action}
    </div>

    {/* Card body */}
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      {children}
    </div>
  </div>
);

export default ChartCard;
