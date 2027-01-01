"use client";
import React from "react";
import ChartCard   from "@/components/charts/ChartCard";
import DonutChart  from "@/components/charts/DonutChart";
import ChartLegend from "@/components/charts/ChartLegend";

// Teal palette matching the design
const COLORS = {
  active:  "#0D7E7E",  // dark teal
  pending: "#5BB8B8",  // mid teal
  rejected:"#A8D8D8",  // light teal
};

const LEGEND = [
  { label: "Active",   color: COLORS.active  },
  { label: "Pending",  color: COLORS.pending },
  { label: "Rejected", color: COLORS.rejected},
];

/**
 * Job Success Score section — big pie chart with percentage labels.
 *
 * @param {{ active, pending, rejected, total }} score
 */
const JobSuccessScoreCard = ({ score }) => {
  const data = [
    { name: "Active",   value: score?.counts?.active   ?? 0, color: COLORS.active  },
    { name: "Pending",  value: score?.counts?.pending  ?? 0, color: COLORS.pending },
    { name: "Rejected", value: score?.counts?.rejected ?? 0, color: COLORS.rejected},
  ];

  return (
    <ChartCard title="Job Success Score">
      <DonutChart data={data} outerRadius={110} size={260} />
      <ChartLegend items={LEGEND} />
    </ChartCard>
  );
};

export default JobSuccessScoreCard;
