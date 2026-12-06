import React from 'react'
import { RiVerifiedBadgeFill } from "react-icons/ri"
import {MdChat } from 'react-icons/md';

const PersonInfoCard = ({
  contractor,
  status = "PENDING",
  verification,
  onChat,
  showChat = false,
  showStatus = true,
  mode="page",
  handleProfileClick
}) => {
  const firstName = contractor?.first_name?.trim() || "";
  const lastName = contractor?.last_name?.trim() || "";
  const fullName = `${firstName} ${lastName}`.trim() || "Contractor";

  return (
    <div className="flex items-center justify-between pr-2">
      <div className="w-full flex items-center gap-2.5 min-w-0">
        {/* Avatar */}
        <div
       onClick={handleProfileClick}
        className={`${mode==="card"?"w-10 h-10":"w-14 h-14"} rounded-full overflow-hidden bg-gray-200 shrink-0 cursor-pointer`}>
          {contractor?.profile_picture ? (
            <img
              src={contractor.profile_picture}
              alt={fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-semibold text-gray-600">
              {firstName.charAt(0).toUpperCase() || "?"}
            </div>
          )}
        </div>

        <div className="w-full flex gap-4 justify-between items-center min-w-0">
          <div className="flex flex-col gap-0 min-w-0">
            <div className="flex gap-2 items-center">
              <p className={`${mode === 'card'?"text-xs":"text-sm"} font-semibold text-gray-800 truncate`}>
                {fullName}
              </p>

              {verification === "VERIFIED" && (
                <RiVerifiedBadgeFill
                  size={16}
                  className="text-green-500 shrink-0"
                />
              )}
            </div>

            <p className="text-xs text-gray-500 truncate">
              {contractor?.address || contractor?.location || contractor?.contact_phone}
            </p>
          </div>

          {/* Chat Button */}
          {showChat &&  (
            <button
              type="button"
              onClick={onChat}
              className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center text-white hover:bg-gray-700 transition-colors cursor-pointer"
              aria-label="Chat"
            >
              <MdChat size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Status */}
      {showStatus &&  (
        <span className="text-sm font-medium bg-gray-200 px-3 py-1 rounded-md text-gray-700 capitalize">
          {(status || "PENDING").toLowerCase().replaceAll("_", " ")}
        </span>
      )}
    </div>
  );
};

export default PersonInfoCard