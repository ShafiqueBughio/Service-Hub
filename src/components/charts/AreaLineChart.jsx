"use client";
import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

// ─── Custom tooltip with teal pill ───────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-teal-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
      {Number(payload[0].value).toLocaleString()}
    </div>
  );
};

// ─── Y-axis label formatter ───────────────────────────────────────────────────
const formatY = (v) => {
  if (v >= 1000) return `${v / 1000}k`;
  return v;
};

/**
 * Reusable smooth area / line chart.
 *
 * @param {object[]} data   — [{ label: string, value: number }]
 * @param {string}   color  — stroke colour (default teal)
 * @param {number}   height — container height px (default 220)
 */
const AreaLineChart = ({ data = [], color = "#2DD4BF", height = 220 }) => {
  if (!data.length) {
    return (
      <div style={{ height }} className="flex items-center justify-center">
        <p className="text-sm text-gray-400">No data yet</p>
      </div>
    );
  }

  // Find peak for reference line
  const peak = data.reduce((max, d) => (d.value > max.value ? d : max), data[0]);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#9CA3AF" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={formatY}
          tick={{ fontSize: 11, fill: "#9CA3AF" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: color, strokeWidth: 1.5, strokeDasharray: "4 4" }} />
        {/* Vertical reference line at peak */}
        <ReferenceLine
          x={peak.label}
          stroke={color}
          strokeDasharray="4 4"
          strokeWidth={1.5}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2.5}
          fill="url(#areaGrad)"
          dot={false}
          activeDot={{ r: 6, fill: color, stroke: "white", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default AreaLineChart;
