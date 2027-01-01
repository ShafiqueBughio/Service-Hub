"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { getMyJobs }        from "@/lib/api/dashboard";
import useAuthStore         from "@/lib/store/store";
import ProjectCard          from "@/components/projects/ProjectCard";
import ProjectSearchBar     from "@/components/projects/ProjectSearchBar";
import ProjectTabs          from "@/components/projects/ProjectTabs";
import Spinner              from "@/components/general/Spinner";

// ─── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = [
  { key: "all",       label: "All"       },
  { key: "pending",   label: "Pending"   },
  { key: "active",    label: "Active"    },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

// ─── Helpers (same as UserHomePage) ──────────────────────────────────────────
const getJobStatus = (job) => {
  if (job.is_cancelled) return "CANCELLED";
  if (job.is_completed) return "COMPLETED";
  if (job.status === "CLOSED" && job.accepted_bid_id) return "ACTIVE";
  if (job.status === "OPEN") return "PENDING";
  return "UNKNOWN";
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const JobHistoryPage = () => {
  const router       = useRouter();
  const { role }     = useAuthStore();

  const [jobs,      setJobs]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [search,    setSearch]    = useState("");

  // ── Fetch ─────────────────────────────────────────────────────────────────
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMyJobs();
      if (res?.status?.success) {
        setJobs(Array.isArray(res.data) ? res.data : []);
      } else {
        toast.error(res?.message || "Failed to load job history");
      }
    } catch (err) {
      const msg = err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg.join(", ") : msg || "Failed to load job history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  // ── Filter + search ───────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...jobs];

    // Tab filter
    if (activeTab !== "all") {
      result = result.filter((job) => {
        const s = getJobStatus(job).toLowerCase();
        return s === activeTab;
      });
    }

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (job) =>
          job.title?.toLowerCase().includes(q) ||
          job.description?.toLowerCase().includes(q) ||
          (typeof job.location === "string"
            ? job.location.toLowerCase().includes(q)
            : job.location?.loc?.toLowerCase().includes(q))
      );
    }

    // Sort: most recent first
    result.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return result;
  }, [jobs, activeTab, search]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="h-full flex flex-col gap-4">

      {/* Heading */}
      <h1 className="font-bold text-gray-900">Job History</h1>

      {/* Search */}
      <ProjectSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search jobs..."
      />

      {/* Tabs */}
      <ProjectTabs
        active={activeTab}
        onChange={setActiveTab}
        TABS={TABS}
      />

      {/* List */}
      <div className="flex-1 overflow-y-auto pb-4">
        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2">
            <p className="text-sm text-gray-400">No jobs found.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filtered.map((job) => (
              <ProjectCard
                key={job.id}
                job={job}
                onClick={() =>
                  router.push(
                    `/dashboard/projects/${job.id}?tab=${(role ?? "user").toLowerCase()}-${getJobStatus(job).toLowerCase()}`
                  )
                }
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default JobHistoryPage;
