"use client";
import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

// ─── Custom label rendered inside each slice ──────────────────────────────────
const SliceLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={13}
      fontWeight={600}
    >
      {`${Math.round(percent * 100)}%`}
    </text>
  );
};

/**
 * Reusable Donut / Pie chart.
 *
 * @param {object[]} data        — [{ name, value, color }]
 * @param {number}   innerRadius — 0 = pie, > 0 = donut
 * @param {number}   outerRadius
 * @param {number}   size        — container height in px (default 220)
 */
const DonutChart = ({ data = [], innerRadius = 0, outerRadius = 90, size = 220 }) => {
  const filtered = data.filter((d) => d.value > 0);

  if (!filtered.length) {
    return (
      <div style={{ height: size }} className="flex items-center justify-center">
        <p className="text-sm text-gray-400">No data yet</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={size}>
      <PieChart>
        <Pie
          data={filtered}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          dataKey="value"
          labelLine={false}
          label={<SliceLabel />}
          strokeWidth={0}
        >
          {filtered.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value, name) => [`${value}`, name]}
          contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default DonutChart;
