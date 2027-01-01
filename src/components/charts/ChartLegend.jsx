import React from "react";

/**
 * Reusable horizontal legend for pie/donut charts.
 *
 * @param {object[]} items — [{ label: string, color: string }]
 */
const ChartLegend = ({ items = [] }) => (
  <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-3">
    {items.map((item) => (
      <div key={item.label} className="flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
        <span className="text-xs text-gray-600 font-medium">{item.label}</span>
      </div>
    ))}
  </div>
);

export default ChartLegend;
