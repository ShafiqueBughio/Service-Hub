import React from "react";
import { MdSupportAgent, MdAdminPanelSettings } from "react-icons/md";
import { FaUser } from "react-icons/fa";

// ─── Helpers ─────────────────────────────────────────────────────────────────
const formatTime = (ts) => {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

// ─── Avatar per sender type ───────────────────────────────────────────────────
const SenderAvatar = ({ type }) => {
  if (type === "AI") {
    return (
      <div className="w-8 h-8 rounded-full bg-green-100 shrink-0 flex items-center justify-center self-end">
        <MdSupportAgent size={16} className="text-green-600" />
      </div>
    );
  }
  if (type === "ADMIN") {
    return (
      <div className="w-8 h-8 rounded-full bg-purple-100 shrink-0 flex items-center justify-center self-end">
        <MdAdminPanelSettings size={16} className="text-purple-600" />
      </div>
    );
  }
  // USER — no avatar on own side
  return null;
};

/**
 * A single support chat message bubble.
 *
 * @param {object}  msg  — { id, sender_type, message, created_at }
 *   sender_type: "USER" | "AI" | "ADMIN"
 */
const SupportMessageBubble = ({ msg }) => {
  const type    = msg?.sender_type ?? "AI";
  const isUser  = type === "USER";
  const isAdmin = type === "ADMIN";
  const time    = formatTime(msg?.created_at);
  const text    = msg?.message ?? "";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[70%] flex flex-col items-end">
          <div className="bg-primary text-white px-4 py-2.5 rounded-2xl rounded-br-sm text-sm leading-relaxed">
            <p>{text}</p>
          </div>
          <span className="text-[10px] text-gray-400 mt-0.5 mr-1">{time}</span>
        </div>
      </div>
    );
  }

  // AI or ADMIN — left side
  const bubbleBg = isAdmin
    ? "bg-purple-50 border border-purple-200"
    : "bg-white border border-gray-100 shadow-sm";

  const textColor = isAdmin ? "text-purple-900" : "text-gray-800";
  const label     = isAdmin ? "Admin" : "AI Support";
  const labelColor = isAdmin ? "text-purple-500" : "text-green-600";

  return (
    <div className="flex justify-start gap-2">
      <SenderAvatar type={type} />
      <div className="max-w-[70%] flex flex-col items-start">
        <span className={`text-[11px] font-semibold mb-0.5 ml-1 ${labelColor}`}>{label}</span>
        <div className={`px-4 py-2.5 rounded-2xl rounded-bl-sm text-sm leading-relaxed ${bubbleBg} ${textColor}`}>
          <p className="whitespace-pre-wrap">{text}</p>
        </div>
        <span className="text-[10px] text-gray-400 mt-0.5 ml-1">{time}</span>
      </div>
    </div>
  );
};

export default SupportMessageBubble;
