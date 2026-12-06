import React from 'react';
import { RxCross2 } from "react-icons/rx";
import { GrDocumentStore } from "react-icons/gr";
import { MdOutlineCancel } from "react-icons/md";

/**
 * JobStatusPopup
 * 
 * Supported types:
 *  - "REJECTED"         → contractor's bid was rejected
 *  - "COMPLETED"        → user sent a new service request (contractor sees this)
 *  - "SERVICE_REJECTED" → user's service request was rejected by contractor
 *
 * @param {string}   type
 * @param {object}   data         — job object (used for user name in COMPLETED)
 * @param {Function} onPopupClick — optional click handler override
 */
const JobStatusPopup = ({ type, data = null, onPopupClick }) => {
  const userDetails = data?.user?.user_details ?? {};
  const userName =
    [userDetails.first_name, userDetails.last_name].filter(Boolean).join(" ") ||
    data?.pending_service_request?.user?.user_details?.first_name ||
    "Client";

  const mapTypes = [
    {
      key: 'REJECTED',
      message: 'Your bid was rejected by the client.',
      icon: <RxCross2 size={14} />,
      iconBg: "bg-red-500",
      className: "bg-red-50 border border-red-100",
    },
    {
      key: 'COMPLETED',
      message: `Add-on service request by ${userName}`,
      icon: <GrDocumentStore size={14} />,
      iconBg: "bg-primary",
      className: "bg-gray-100 border border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors",
    },
    {
      key: 'SERVICE_REJECTED',
      message: 'Your service request was rejected by the contractor.',
      icon: <MdOutlineCancel size={14} />,
      iconBg: "bg-orange-500",
      className: "bg-orange-50 border border-orange-100",
    },
  ];

  const currentType = mapTypes.find((item) => item.key === type);
  if (!currentType) return null;

  return (
    <div
      className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl ${currentType.className}`}
      onClick={() => onPopupClick?.()}
    >
      <span className={`p-1 rounded-full ${currentType.iconBg} text-white shrink-0`}>
        {currentType.icon}
      </span>
      <p className="text-sm text-gray-700 leading-snug">
        {currentType.message}
      </p>
    </div>
  );
};

export default JobStatusPopup;
