"use client";
import React from "react";
import { FaUser } from "react-icons/fa";

/**
 * Single chat row in the chats list.
 *
 * @param {object}   chat       — chat object from API
 * @param {Function} onClick    — called when row is clicked
 */
const ChatItem = ({ chat, onClick }) => {
  const details = chat?.other_participant?.user_details ?? {};
  const name =
    [details.first_name, details.last_name].filter(Boolean).join(" ") ||
    "Unknown";
  const avatar = details.profile_picture;
  const lastMsg = chat?.last_message?.text || "";
  const unread = chat?.unread_count ?? 0;

  // Format time: show HH:MM if today, else date
  const timeLabel = (() => {
    if (!chat?.last_message?.created_at) return "";
    const d = new Date(chat.last_message.created_at);
    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();
    if (isToday) {
      return d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    }
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  })();

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3.5 hover:bg-gray-50 transition-colors text-left cursor-pointer"
    >
      {/* Avatar */}
      <div className="w-13 h-13 rounded-full overflow-hidden bg-gray-200 shrink-0 flex items-center justify-center w-12 h-12">
        {avatar ? (
          <img src={avatar} alt={name} className="w-full h-full object-cover" />
        ) : (
          <FaUser size={20} className="text-gray-400" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="w-full flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-gray-900 truncate">{name}</p>
          {timeLabel && (
            <span className="text-xs text-gray-400 shrink-0">{timeLabel}</span>
          )}
        </div>
        {/* Job title — distinguishes chats when one person has multiple jobs */}
        {chat?.job_title && (
          <p className="text-[12px] font-medium text-primary truncate leading-none">
            ({chat.job_title})
          </p>
        )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-gray-500 truncate leading-snug">
            {lastMsg || "No messages yet"}
          </p>
          {unread > 0 && (
            <span className="shrink-0 w-5 h-5 rounded-full bg-secondary text-white text-[10px] font-bold flex items-center justify-center">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

export default ChatItem;
