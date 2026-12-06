"use client";
import ProjectTabs from '@/components/projects/ProjectTabs'
import SwitchNavigation from '@/components/projects/SwitchNavigation';
import { getMybids } from '@/lib/api/dashboard';
import React, { useState, useEffect } from 'react'
import useAuthStore from '@/lib/store/store';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import ProjectCard from '@/components/projects/ProjectCard';
import Spinner from '@/components/general/Spinner';

const TABS = [
  { key: 'pending', label: 'Pending Bid' },
  { key: 'active', label: 'Active Bid' },
  { key: 'past', label: 'Past Bid' },
];

const Navigators = [
  { key: 'REGULAR', label: 'Regular Bid' },
  { key: 'LIVE', label: 'Live Bid' },
];

const page = () => {
  const [activeTab, setActiveTab] = useState('pending');
  const [activeNavigator, setActiveNavigator] = useState('REGULAR');
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(false);
  const {role} = useAuthStore();

  const router = useRouter();


  const fetchBids = async () => {
    setLoading(true);
    setBids([]);
    try {
      const res = await getMybids({ tab: activeTab, type: activeNavigator });
      if (res?.status?.success) {
        setBids(Array.isArray(res.data) ? res.data : []);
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
    fetchBids();
    console.log(bids, "My Bids")
  }, [activeTab, activeNavigator]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleNavigatorChange = (nav) => {
    setActiveNavigator(nav);
  }


  const getJobStatus = (bid) => {
    const job = bid.job;

    if (job.is_cancelled) {
      return "CANCELLED";
    }

    if (job.is_completed) {
      return "COMPLETED";
    }

    if (bid.status === "REJECTED") {
      return "REJECTED";
    }

    if (bid.status === "ACCEPTED") {
      return "ACTIVE";
    }

    if (bid.status === "PENDING") {
      return "PENDING";
    }

    return "PENDING";
  };


  return (
    <div className="h-full flex flex-col gap-5">
      {/* ── Page heading ── */}
      <h1 className="font-bold text-gray-900">My Bids</h1>

      {/* Navigator */}
      <SwitchNavigation activeTab={activeNavigator} tabs={Navigators} handleTabChange={handleNavigatorChange} />

      {/* ── Tabs ── */}
      <ProjectTabs active={activeTab} onChange={handleTabChange} TABS={TABS} />

      {/* Show Jobs Card  */}
      <div className='w-full flex-1 overflow-y-auto pb-4'>
        {loading ? (
          <Spinner />
        ) : bids.length === 0 ? (

          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <p className="text-sm text-gray-400">
              No Bids found.
            </p>
          </div>

        ) : (

          <div className="flex flex-col gap-4">
            {bids.length > 0 && bids.map((bid,index) => (
              <ProjectCard
                key={bid.id ?? `bid-${index}`}
                job={{
                  ...bid.job,
                  created_at: bid.created_at,
                }}
                bidStatus={getJobStatus(bid)}
              onClick={() =>
                router.push(
                  `/dashboard/projects/${bid?.job?.id}?tab=${role.toLowerCase()}-${getJobStatus(bid).toLowerCase()}`
                )
              }
              />
            ))}
          </div>

        )}
      </div>
    </div>
  )
}

export default page