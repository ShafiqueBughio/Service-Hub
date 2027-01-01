"use client";
import React from "react";
import { MdCalendarMonth } from "react-icons/md";
import { MdKeyboardArrowDown } from "react-icons/md";
import ChartCard    from "@/components/charts/ChartCard";
import AreaLineChart from "@/components/charts/AreaLineChart";

const PERIODS = [
  { key: "monthly", label: "Monthly" },
  { key: "weekly",  label: "Weekly"  },
];

/**
 * Profile Views section — area chart with period selector.
 *
 * @param {{ period, data: [{month, views}], total }} profileViews
 * @param {string}   activePeriod
 * @param {Function} onPeriodChange
 */
const ProfileViewsCard = ({ profileViews, activePeriod = "monthly", onPeriodChange }) => {
  const chartData = (profileViews?.data ?? []).map((d) => ({
    label: d.month ?? d.week ?? "",
    value: d.views ?? 0,
  }));

  // Period toggle — teal pill button
  const PeriodButton = (
    <button
      type="button"
      onClick={() => {
        const next = activePeriod === "monthly" ? "weekly" : "monthly";
        onPeriodChange?.(next);
      }}
      className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-teal-500 text-white text-xs font-semibold
        hover:bg-teal-600 transition-colors cursor-pointer"
    >
      <MdCalendarMonth size={15} />
      {PERIODS.find((p) => p.key === activePeriod)?.label ?? "Monthly"}
      <MdKeyboardArrowDown size={15} />
    </button>
  );

  return (
    <ChartCard title="Profile Views" action={PeriodButton}>
      <AreaLineChart data={chartData} color="#2DD4BF" height={240} />
    </ChartCard>
  );
};

export default ProfileViewsCard;
