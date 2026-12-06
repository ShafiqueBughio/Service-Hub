"use client"
import React from 'react';
import { MdLocationOn } from 'react-icons/md';
import PersonInfoCard from './PersonInfoCard';

// ─── Job type badge ───────────────────────────────────────────────────────────
const JobTypeBadge = ({ type }) => {
  const isLive = type === 'LIVE';
  const isRequested = type === 'REQUESTED'
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
      ${isLive ? 'bg-red-50 text-red-500' :  isRequested?"bg-green-100 text-green-700": 'bg-primary/10 text-primary'}`}>
      <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-red-500' : 'bg-primary'}`} />
      {isLive ? 'Live Auction' : isRequested?"Requested": 'Regular Bidding'}
    </span>
  );
};


const StatusBadge = ({ type }) => {
  const statusConfig = {
    PENDING: {
      label: "Pending",
      className: "bg-gray-200 text-gray-700",
    },
    ACTIVE: {
      label: "Ongoing",
      className: "bg-green-100 text-green-700",
    },
    REJECTED: {
      label: "Rejected",
      className: "bg-red-100 text-red-700",
    },
    COMPLETED: {
      label: "Completed",
      className: "bg-blue-100 text-blue-700",
    },
  };

  const status = statusConfig[type] || statusConfig.PENDING;

  return (
    <div
      className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-medium ${status.className}`}
    >
      {status.label}
    </div>
  );
};


// ─── Bid avatars ──────────────────────────────────────────────────────────────

const BidAvatars = ({ count, details = [] }) => {
  if (!count || count === 0) return null;

  const colors = [
    "bg-blue-100 text-blue-700",
    "bg-purple-100 text-purple-700",
    "bg-green-100 text-green-700",
    "bg-orange-100 text-orange-700",
    "bg-pink-100 text-pink-700",
    "bg-indigo-100 text-indigo-700",
  ];

  const visible = Math.min(count, 2);
  const extra = count - visible;

  return (
    <div className="flex items-center -space-x-2">
      {details.slice(0, visible).map((item, i) => {
        const firstName = item?.first_name
          ?.trim();

        const profilePicture =
          item?.profile_picture;

        return (
          <div
            key={item.id || i}
            className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center shrink-0 overflow-hidden ${colors[i % colors.length]
              }`}
          >
            {profilePicture ? (
              <img
                src={profilePicture}
                alt={firstName || "Contractor"}
                className="w-full h-full object-cover unoptimized"
              />
            ) : (
              <span className="text-xs font-semibold">
                {firstName?.charAt(0).toUpperCase() || "?"}
              </span>
            )}
          </div>
        );
      })}

      {extra > 0 && (
        <div className="w-8 h-8 rounded-full bg-primary border-2 border-white flex items-center justify-center text-white text-xs font-bold shrink-0">
          +{extra}
        </div>
      )}
    </div>
  );
};


// ─── Expire label ─────────────────────────────────────────────────────────────
const expireLabel = (expireDays, createdAt) => {
  if (!expireDays || !createdAt) return null;
  const expiresAt = new Date(createdAt).getTime() + expireDays * 24 * 60 * 60 * 1000;
  const remaining = Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1000));
  if (remaining <= 0) return 'Expired';
  if (remaining === 1) return '1 day';
  return `${remaining} days`;
};

// ─── Date formatter ───────────────────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
};

// ─── Main ProjectCard ─────────────────────────────────────────────────────────
const ProjectCard = ({ job, onClick, status = 'pending', bidStatus }) => {
  const expire = expireLabel(job?.expire_days, job?.created_at);
  // const bidCount = job?._count?.bids ?? 0;
  const bidCount = job?.bids?.filter((bid) => bid.status === "PENDING").length;
  const isExpired = expire === 'Expired';

  const jobBidderDetails = job?.bids?.map((jb) => jb.contractor?.user_details);

  const acceptedContractor = job?.accepted_bid?.contractor?.user_details;

  const isInvited = job?.invited_contractor_id !== null;


  return (
    <button
      type="button"
      onClick={() => onClick?.(job)}
      className="w-full text-left bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-3 hover:shadow-md hover:border-primary/20 transition-all cursor-pointer"
    >
      {/* Title + Badge */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-bold text-gray-900 flex-1 min-w-0 line-clamp-1">
          {job?.title || '—'}
        </h3>
        {bidStatus === null || bidStatus === undefined ? (
          <JobTypeBadge type={isInvited?'REQUESTED':job?.job_type} />
        ) : (
          <StatusBadge type={bidStatus} />
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">
        {job?.description || '—'}
      </p>

      {/* Expire + Created */}
      {/* for user if status is pending show it else not  */}
      {
        status === 'pending' && (
          <div className="flex items-center gap-6 text-sm">
            <span>
              Expire in:{' '}
              <span className={`font-semibold ${isExpired ? 'text-gray-400' : 'text-red-500'}`}>
                {expire ?? '—'}
              </span>
            </span>
            <span>
              Created on:{' '}
              <span className="font-semibold text-primary">{formatDate(job?.created_at)}</span>
            </span>
          </div>
        )
      }

      {
        (status === 'active' || status === 'completed') && (
          <PersonInfoCard
            contractor={acceptedContractor}
            showChat={false}
            showStatus={false}
            verification={acceptedContractor?.identity_verification?.verification_status}
            mode='card'
          />
        )
      }

      {/* Avatars */}
      {bidCount > 0 && <BidAvatars count={bidCount} details={jobBidderDetails} />}

      {/* Location */}
      {job?.location?.loc && (
        <div className="flex items-center gap-1.5 text-sm text-gray-600">
          <MdLocationOn size={16} className="text-primary shrink-0" />
          <span className="line-clamp-1">{job.location.loc}</span>
        </div>
      )}
    </button>
  );
};

export default ProjectCard;
