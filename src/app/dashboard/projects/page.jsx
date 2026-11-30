"use client"
import React, { useEffect, useState, useMemo } from 'react';
import { getMyJobs } from '@/lib/api/dashboard';
import ProjectCard      from '@/components/projects/ProjectCard';
import ProjectTabs      from '@/components/projects/ProjectTabs';
import ProjectSearchBar from '@/components/projects/ProjectSearchBar';
import ProjectEmptyState from '@/components/projects/ProjectEmptyState';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import useAuthStore from '@/lib/store/store';

const TABS = [
  { key: 'pending',   label: 'Pending'           },
  { key: 'active',    label: 'Active Project'     },
  { key: 'completed', label: 'Completed Project'  },
  { key: 'cancelled', label: 'Cancelled'          },
];

const Page = () => {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  const {role} = useAuthStore();
  const [activeTab, setActiveTab]   = useState(tab||'pending');
  const [search,    setSearch]      = useState('');
  const [jobs,      setJobs]        = useState([]);
  const [loading,   setLoading]     = useState(false);

  const router = useRouter();

  const fetch = async () => {
    setLoading(true);
    setJobs([]);
    try {
      const res = await getMyJobs({ tab: activeTab });
      if (res?.status?.success) {
        setJobs(Array.isArray(res.data) ? res.data : []);
      } else {
        toast.error(res?.message || 'Failed to load projects');
      }
    } catch (err) {
      const msg = err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };
  // Fetch jobs when tab changes
  useEffect(() => {
    fetch();
  }, [activeTab]);

  // Client-side search filter
  // const filtered = useMemo(() => {
  //   if (!search.trim()) return jobs;
  //   const q = search.toLowerCase();
  //   return jobs.filter(
  //     (j) =>
  //       j.title?.toLowerCase().includes(q) ||
  //       j.description?.toLowerCase().includes(q) ||
  //       j.location?.loc?.toLowerCase().includes(q)
  //   );
  // }, [jobs, search]);

    const filtered = useMemo(() => {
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

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.push(`?${params.toString()}`);
    setSearch('');
  };

  const getPageContext = (status, role,job_id) => {
  return `/dashboard/projects/${job_id}?tab=${role.toLowerCase()}-${status.toLowerCase()}`;
};


// Output: "user-active"

  return (
    <div className="h-full flex flex-col gap-5">

      {/* ── Page heading ── */}
        <h1 className="font-bold text-gray-900">Projects</h1>

      {/* ── Search bar ── */}
      <ProjectSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search projects by title, description or location..."
      />

      {/* ── Tabs ── */}
      <ProjectTabs 
      active={activeTab}
       onChange={handleTabChange} 
       TABS = {TABS} 
       />

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <ProjectEmptyState tab={activeTab} />
        ) : (
          <div className="flex flex-col gap-4">
            {filtered?.map((job) => (
              <ProjectCard
                key={job.id}
                status={activeTab}
                job={job}
                onClick={() => {
                  router.push(getPageContext(activeTab,role,job.id,))
                }}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Page;
