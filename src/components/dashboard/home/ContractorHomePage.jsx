
"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";

import ProjectCard from "@/components/projects/ProjectCard";
import ProjectSearchBar from "@/components/projects/ProjectSearchBar";
import SearchFilterModal from "@/components/projects/SearchFilterModal";
import Spinner from "@/components/general/Spinner";

// =====================================
// CONTRACTOR HOME PAGE
// =====================================

const ContractorHomePage = ({
  jobs = [],
  loading = false,
  onApplyFilter,
  activeFilter = {},
}) => {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  // =====================================
  // APPLY FILTER
  // =====================================

  const handleApplyFilter = (filters) => {
    setFilterOpen(false);

    // Send filters to parent
    onApplyFilter?.(filters);
  };

  // =====================================
  // CLEAR FILTER
  // =====================================

  const handleClearFilter = () => {
    onApplyFilter?.({});
  };

  // =====================================
  // CLIENT SIDE SEARCH
  // =====================================

  // const filteredJobs = useMemo(() => {
  //   if (!search.trim()) return jobs;

  //   const q = search.toLowerCase();

  //   return jobs.filter(
  //     (job) =>
  //       job.title?.toLowerCase().includes(q) ||
  //       job.description?.toLowerCase().includes(q) ||
  //       (
  //         typeof job.location === "string"
  //           ? job.location.toLowerCase().includes(q)
  //           : job.location?.loc?.toLowerCase().includes(q)
  //       )
  //   );
  // }, [jobs, search]);

  const filteredJobs = useMemo(() => {
  const now = Date.now();

  // Remove expired, completed and cancelled jobs
  let result = jobs.filter((job) => {
    if (
      job.status === "EXPIRED" ||
      job.is_completed ||
      job.is_cancelled
    ) {
      return false;
    }

    const createdAt = new Date(job.created_at).getTime();
    const expireDays = Number(job.expire_days);

    if (
      !Number.isFinite(createdAt) ||
      !Number.isFinite(expireDays) ||
      expireDays <= 0
    ) {
      return true;
    }

    const expiryTime =
      createdAt + expireDays * 24 * 60 * 60 * 1000;

    return now < expiryTime;
  });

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

  // Recent Jobs First
  result.sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
  );

  return result;
}, [jobs, search]);

  // =====================================
  // ACTIVE FILTER CHECK
  // =====================================

  const hasActiveFilter =
    Object.keys(activeFilter).length > 0;

  return (
    <div className="h-full flex flex-col gap-5">

      {/* Search Bar with Filter */}
      <div className="relative">

        <ProjectSearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search jobs..."
          filter
          onFilterClick={() => setFilterOpen(true)}
        />

        {/* Active Filter Indicator */}
        {hasActiveFilter && (
          <span className="absolute -top-1.5 right-3 w-3 h-3 bg-primary rounded-full border-2 border-white" />
        )}

      </div>

      {/* Latest Jobs */}
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-3">

        <div className="flex items-center justify-between">

          <h4 className="font-semibold text-gray-900">
            Latest Jobs
          </h4>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleClearFilter}
              className="text-xs text-primary hover:underline cursor-pointer"
            >
              Clear filter
            </button>
          )}

        </div>

        {/* Loading */}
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
                    `/dashboard/projects/${job.id}`
                  )
                }
              />
            ))}
          </div>

        )}

      </div>

      {/* Filter Modal */}
      {filterOpen && (
        <SearchFilterModal
          onClose={() => setFilterOpen(false)}
          onApply={handleApplyFilter}
          initial={activeFilter}
        />
      )}

    </div>
  );
};

export default ContractorHomePage;
