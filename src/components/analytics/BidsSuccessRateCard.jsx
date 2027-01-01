"use client";
import React from "react";
import ChartCard      from "@/components/charts/ChartCard";
import DonutChart     from "@/components/charts/DonutChart";
import StatProgressBar from "@/components/charts/StatProgressBar";

const COLORS = {
  bids:    "#0D7E7E",
  success: "#5BB8B8",
  viewed:  "#A8D8D8",
};

/**
 * Bids Success Rate section — small pie on the left, progress bars on the right.
 *
 * @param {{ bid_on_jobs, success_on_jobs, proposal_viewed }} rate
 */
const BidsSuccessRateCard = ({ rate }) => {
  const bidOnJobs      = rate?.bid_on_jobs      ?? 0;
  const successOnJobs  = rate?.success_on_jobs  ?? 0;
  const proposalViewed = rate?.proposal_viewed  ?? 0;
  const total = bidOnJobs || 1;

  const pieData = [
    { name: "Bid on Jobs",      value: bidOnJobs,      color: COLORS.bids    },
    { name: "Success on Jobs",  value: successOnJobs,  color: COLORS.success },
    { name: "Proposal Viewed",  value: proposalViewed, color: COLORS.viewed  },
  ];

  return (
    <ChartCard title="Bids Success Rate">
      <div className="flex items-center gap-6">
        {/* Small pie */}
        <div className="shrink-0 w-32 h-32">
          <DonutChart data={pieData} outerRadius={58} size={128} />
        </div>

        {/* Progress bars */}
        <div className="flex-1 flex flex-col gap-3">
          <StatProgressBar
            label="Bid on Jobs"
            value={bidOnJobs}
            max={total}
            color="bg-teal-300"
          />
          <StatProgressBar
            label="Success on Jobs"
            value={successOnJobs}
            max={total}
            color="bg-teal-700"
          />
          <StatProgressBar
            label="Proposal Viewed"
            value={proposalViewed}
            max={total}
            color="bg-teal-200"
          />
        </div>
      </div>
    </ChartCard>
  );
};

export default BidsSuccessRateCard;
