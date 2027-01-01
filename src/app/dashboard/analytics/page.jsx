"use client";
import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import { getContractorAnalytics } from "@/lib/api/dashboard";
import Spinner              from "@/components/general/Spinner";
import JobSuccessScoreCard  from "@/components/analytics/JobSuccessScoreCard";
import BidsSuccessRateCard  from "@/components/analytics/BidsSuccessRateCard";
import ProfileViewsCard     from "@/components/analytics/ProfileViewsCard";

const AnalyticsPage = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [period,  setPeriod]  = useState("monthly");

  const fetchAnalytics = useCallback(async (p = "monthly") => {
    setLoading(true);
    try {
      const res = await getContractorAnalytics({ period: p });
      if (res?.status?.success) {
        setData(res.data);
      } else {
        toast.error(res?.message || "Failed to load analytics");
      }
    } catch (err) {
      const msg = err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg.join(", ") : msg || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAnalytics(period); }, [period, fetchAnalytics]);

  const handlePeriodChange = (p) => {
    setPeriod(p);
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto flex flex-col gap-6 pb-6">
      {/* Page heading */}
      <h1 className="font-bold text-gray-900">Analytics</h1>

      {/* Two-column layout on md+, single on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          <JobSuccessScoreCard score={data?.job_success_score} />
          <BidsSuccessRateCard rate={data?.bids_success_rate}  />
        </div>

        {/* Right column */}
        <div>
          <ProfileViewsCard
            profileViews={data?.profile_views}
            activePeriod={period}
            onPeriodChange={handlePeriodChange}
          />
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
