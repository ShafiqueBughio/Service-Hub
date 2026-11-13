"use client";
import ProjectTabs from '@/components/projects/ProjectTabs'
import SwitchNavigation from '@/components/projects/SwitchNavigation';
import { getMybids } from '@/lib/api/dashboard';
import React, { useState ,useEffect} from 'react'
import toast from 'react-hot-toast';

const TABS = [
  { key: 'pending',   label: 'Pending Bid'},
  { key: 'active',    label: 'Active Bid'},
  { key: 'past', label: 'Past Bid'  },
];

const Navigators = [
  { key: 'REGULAR',   label: 'Regular Bid'},
  { key: 'LIVE',    label: 'Live Bid'},
];

const page = () => {
  const [activeTab, setActiveTab]   = useState('pending');
  const [activeNavigator,setActiveNavigator] = useState('REGULAR');
   const [jobs,      setJobs]        = useState([]);
    const [loading,   setLoading]     = useState(false);


      const fetch = async () => {
        setLoading(true);
        setJobs([]);
        try {
          const res = await getMybids({ tab: activeTab, type:activeNavigator});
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
        console.log(jobs,"My Bids")
      }, [activeTab,activeNavigator]);

    const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleNavigatorChange = (nav)=>{
    setActiveNavigator(nav);
  }

  return (
    <div className="h-full flex flex-col gap-5">
       {/* ── Page heading ── */}
        <h1 className="font-bold text-gray-900">My Bids</h1>

        {/* Navigator */}
          <SwitchNavigation activeTab={activeNavigator} tabs={Navigators} handleTabChange={handleNavigatorChange}/>

        {/* ── Tabs ── */}
              <ProjectTabs active={activeTab} onChange={handleTabChange} TABS = {TABS} />

        
    </div>
  )
}

export default page