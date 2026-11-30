
"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import ProjectSearchBar from "@/components/projects/ProjectSearchBar";
import ProjectCard from "@/components/projects/ProjectCard";
import Spinner from "@/components/general/Spinner";

import { HiWrenchScrewdriver } from "react-icons/hi2";
import { FaHelmetSafety } from "react-icons/fa6";
import useAuthStore from "@/lib/store/store";

// =====================================
// STATS CARD
// =====================================

export function StatCard({
  icon: Icon,
  count,
  title,
  handleClick,
}) {
  return (
    <div
      onClick={handleClick}
      className="flex items-center gap-3 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-3 shadow-sm cursor-pointer"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700">
        <Icon size={20} />
      </div>

      <div className="min-w-0">
        <h3 className="font-semibold text-slate-900">
          {count}
        </h3>

        <p className="text-sm text-slate-500 whitespace-nowrap">
          {title}
        </p>
      </div>
    </div>
  );
}

// =====================================
// USER HOME PAGE
// =====================================

const UserHomePage = ({ jobs = [], loading = false }) => {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const {role} = useAuthStore();

  // =====================================
  // ACTIVE JOBS
  // =====================================

  const activeJobs = jobs.filter(
    (job) =>
      job.status === "CLOSED" &&
      !job.is_completed &&
      !job.is_cancelled
  ).length;

  const totalJobsPosted = jobs.length;

  // =====================================
  // SEARCH FILTER
  // =====================================

  const filteredJobs = useMemo(() => {
  let result = [...jobs];

  // Search Filter
  if (search.trim()) {
    const q = search.toLowerCase();

    result = result.filter(
      (job) =>
        job.title?.toLowerCase().includes(q) ||
        job.description?.toLowerCase().includes(q) ||
        (
          typeof job.location === "string"
            ? job.location.toLowerCase().includes(q)
            : job.location?.loc?.toLowerCase().includes(q)
        )
    );
  }

  // Sorting: Active & Recent First, Expired Last
  result.sort((a, b) => {
    const now = Date.now();

    const getExpiryTime = (job) => {
      const createdAt = new Date(job.created_at).getTime();

      return createdAt + job.expire_days * 24 * 60 * 60 * 1000;
    };

    const isExpired = (job) => {
      return (
        now >= getExpiryTime(job) ||
        job.is_completed ||
        job.is_cancelled
      );
    };

    const aExpired = isExpired(a);
    const bExpired = isExpired(b);

    // Expired jobs at bottom
    if (aExpired !== bExpired) {
      return aExpired ? 1 : -1;
    }

    // Latest posted jobs first
    return (
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
    );
  });

  return result;
}, [jobs, search]);

  // =====================================
  // STATS
  // =====================================

  const stats = [
    {
      title: "Active Jobs",
      count: activeJobs,
      icon: HiWrenchScrewdriver,
      tab:"active"
    },
    {
      title: "Jobs Posted",
      count: totalJobsPosted,
      icon: FaHelmetSafety,
      tab:"pending"
    },
  ];


const getJobStatus = (job) => {
  if (job.is_cancelled) {
    return "CANCELLED";
  }

  if (job.is_completed) {
    return "COMPLETED";
  }

  if (
    job.status === "CLOSED" &&
    job.accepted_bid_id
  ) {
    return "ACTIVE";
  }

  if (job.status === "OPEN") {
    return "PENDING";
  }

  return "UNKNOWN";
};


  return (
    <div className="h-full flex flex-col gap-5">

      {/* Search Bar - No Filter */}
      <ProjectSearchBar
        value={search}
        onChange={setSearch}
      />

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-4">

        {/* Stats */}
        <div className="flex w-full gap-2">
          {stats.map((stat, index) => (
            <StatCard
              key={index}
              icon={stat.icon}
              count={stat.count}
              title={stat.title}
              handleClick={() =>
                router.push(`/dashboard/projects/?tab=${stat.tab}`)
              }
            />
          ))}
        </div>

        {/* Latest Jobs */}
        <div className="flex flex-col gap-2">

          <h4 className="font-semibold text-gray-900">
            My Posted Jobs
          </h4>

          {loading ? (
            <Spinner />
          ) : filteredJobs.length === 0 ? (

            <div className="flex flex-col items-center justify-center py-12 gap-2">
              <p className="text-sm text-gray-400">
                No jobs found.
              </p>
            </div>

          ) : (

            <div className="flex flex-col gap-4">
              {filteredJobs.map((job) => (
                <ProjectCard
                  key={job.id}
                  job={job}
                  onClick={() =>
                    router.push(
                      `/dashboard/projects/${job?.id}?tab=${role.toLowerCase()}-${getJobStatus(job).toLowerCase()}`
                    )
                  }
                />
              ))}
            </div>

          )}

        </div>

      </div>
    </div>
  );
};

export default UserHomePage;
