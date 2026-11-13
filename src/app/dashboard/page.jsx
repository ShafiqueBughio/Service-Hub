
"use client";

import React, { useState, useEffect, useCallback } from "react";
import useProfileStore from "@/lib/store/profileStore";
import useAuthStore from "@/lib/store/store";

import CreateJobModal from "@/components/Job/CreateJobModal";
import UserHomePage from "@/components/dashboard/home/UserHomePage";
import ContractorHomePage from "@/components/dashboard/home/ContractorHomePage";
import Spinner from "@/components/general/Spinner";

import {
  createJob,
  getMyJobs,
  getLatestJobs_Contractor,
} from "@/lib/api/dashboard";

import { IoAddOutline } from "react-icons/io5";
import toast from "react-hot-toast";

const Page = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const [openJobModal, setOpenJobModal] = useState(false);
  const [activeFilter, setActiveFilter] = useState({});

  const profile = useProfileStore((state) => state.profile);
  const { role, isRoleLoading } = useAuthStore();

  // =====================================
  // FETCH JOBS BASED ON USER ROLE
  // =====================================

  const fetchJobs = useCallback(async (params = {}) => {
    if (!role) return;

    try {
      setLoading(true);

      let res;

      if (role === "USER") {
        res = await getMyJobs();
      } else if (role === "CONTRACTOR") {
        res = await getLatestJobs_Contractor(params);
      }

      if (res?.status?.success) {
        setJobs(Array.isArray(res.data) ? res.data : []);
      } else {
        toast.error(res?.message || "Failed to load jobs");
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Failed to load jobs"
      );
    } finally {
      setLoading(false);
    }
  }, [role]);

  // =====================================
  // INITIAL FETCH
  // =====================================

  useEffect(() => {
    if (isRoleLoading || !role) return;

    setJobs([]);
    setActiveFilter({});

    fetchJobs({});
  }, [role, isRoleLoading, fetchJobs]);

  // =====================================
  // CONTRACTOR FILTER HANDLER
  // =====================================

  const handleApplyFilter = (filters = {}) => {
    setActiveFilter(filters);
    fetchJobs(filters);
  };

  // =====================================
  // CREATE JOB
  // =====================================

  const handleCloseJobModal = () => {
    setOpenJobModal(false);
  };

  const handleCreateJob = async (data) => {
    try {
      const payload = {
        job_type: data.job_type,
        title: data.title,
        description: data.description,
        expire_days: data.expire_days,
        min_budget: Number(data.min_budget),
        max_budget: Number(data.max_budget),

        ...(data.timeline && {
          timeline: data.timeline,
        }),

        ...(data.location && {
          location: data.location,
        }),

        ...(data.provider_preferences?.length && {
          provider_preferences: data.provider_preferences,
        }),

        attachments: data.attachments ?? [],
      };

      const res = await createJob(payload);

      if (res?.status?.success) {
        toast.success("Job posted successfully!");

        handleCloseJobModal();

        // Automatically fetch updated jobs
        await fetchJobs();
      } else {
        toast.error(res?.message || "Failed to create job");
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Something went wrong"
      );
    }
  };

  // =====================================
  // DISPLAY NAME
  // =====================================

  const displayName =
    profile?.full_name ||
    [profile?.first_name, profile?.last_name]
      .filter(Boolean)
      .join(" ") ||
    "there";

  return (
    <div className="h-full flex flex-col gap-4">

      {/* Welcome */}
      <div>
        <h1 className="font-bold text-gray-900">
          Dashboard
        </h1>

        <p className="text-sm text-gray-500">
          Welcome back, {displayName}!
        </p>
      </div>

      {/* Dashboard Content */}
      <div className="flex-1 min-h-0">

        {isRoleLoading ? (
          <Spinner />
        ) : role === "USER" ? (

          <UserHomePage
            jobs={jobs}
            loading={loading}
          />

        ) : role === "CONTRACTOR" ? (

          <ContractorHomePage
            jobs={jobs}
            loading={loading}
            onApplyFilter={handleApplyFilter}
            activeFilter={activeFilter}
          />

        ) : null}

      </div>

      {/* Add Job Floating Button */}
      {!isRoleLoading && role === "USER" && (
        <button
          type="button"
          onClick={() => setOpenJobModal(true)}
          title="Add Job"
          aria-label="Add Job"
          className="fixed bottom-8 right-8 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-all duration-200 hover:bg-secondary hover:scale-105 cursor-pointer"
        >
          <IoAddOutline size={28} />
        </button>
      )}

      {/* Create Job Modal */}
      {openJobModal && (
        <CreateJobModal
          onClose={handleCloseJobModal}
          onSubmit={handleCreateJob}
          mode="create"
        />
      )}

    </div>
  );
};

export default Page;
