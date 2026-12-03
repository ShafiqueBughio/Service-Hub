import React from 'react';
import { FaUser } from 'react-icons/fa';
import { MdClose, MdCheck, MdChat } from 'react-icons/md';
import { RiVerifiedBadgeFill } from "react-icons/ri";
import { MdUpdate } from 'react-icons/md';
import { relativeTime, isUpdatedBid } from '@/lib/relativeTime';

/**
 * Single bidder row — avatar, name, location, action buttons.
 * If the bid was updated (revised offer), shows an "Updated" label
 * at the top-right corner with a highlighted background.
 *
 * @param {object}   bid        — bid object from API
 * @param {Function} onAccept
 * @param {Function} onReject
 * @param {Function} onChat
 */
const BidderRow = ({ bid, onAccept, onReject, onChat, onBidClick }) => {
  const details = bid?.contractor?.user_details ?? {};
  const verificationStatus = bid?.contractor?.identity_verification?.verification_status;
  const name    = [details.first_name, details.last_name].filter(Boolean).join(' ') || 'Contractor';
  const avatar  = details.profile_picture;

  // Bid revised (updated_at > created_at) → show label + different background
  const updated = isUpdatedBid(bid);

  return (
    <div
      onClick={onBidClick}
      className={`relative flex items-center gap-3 rounded-2xl border shadow-sm px-4 py-3 cursor-pointer transition-colors
        ${updated
          ? 'bg-teal-50/70 border-teal-200'
          : 'bg-white border-gray-100'}`}
    >
      {/* Updated label — top right corner */}
      {updated && (
        <span className="absolute -top-2 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-500 text-white text-[10px] font-semibold shadow-sm">
          <MdUpdate size={11} />
          Updated {relativeTime(bid.updated_at)}
        </span>
      )}

      {/* Avatar */}
      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 shrink-0 flex items-center justify-center">
        {avatar
          ? <img src={avatar} alt={name} className="w-full h-full object-cover" />
          : <FaUser size={20} className="text-gray-400" />
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
          {
            verificationStatus === "VERIFIED" && (
              <RiVerifiedBadgeFill size={16} className='text-green-500' />
            )
          }
        </div>
        {details?.address != null && (
          <p className="text-sm text-gray-500">
            {details.address.length > 50
              ? `${details.address.slice(0, 50)}...`
              : details.address}
          </p>
        )}
        {bid?.quote_price != null && (
          <p className={`text-xs font-bold ${updated ? 'text-teal-700' : 'text-gray-600'}`}>
            ${bid.quote_price.toLocaleString()}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onReject?.(bid)
          }}
          className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-red-300 hover:text-red-500 transition-colors cursor-pointer"
          aria-label="Reject"
        >
          <MdClose size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAccept?.(bid)
          }}
          className="w-9 h-9 rounded-full bg-primary-gradient flex items-center justify-center text-white hover:opacity-90 transition-opacity cursor-pointer"
          aria-label="Accept"
        >
          <MdCheck size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChat?.(bid)
          }}
          className="w-9 h-9 rounded-full bg-gray-900 flex items-center justify-center text-white hover:bg-gray-700 transition-colors cursor-pointer"
          aria-label="Chat"
        >
          <MdChat size={16} />
        </button>
      </div>
    </div>
  );
};

export default BidderRow;
