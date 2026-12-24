import React from "react";
import { MdDone, MdDoneAll, MdAttachFile, MdVideoFile } from "react-icons/md";

// ─── Helpers ─────────────────────────────────────────────────────────────────
const formatTime = (ts) => {
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
};

const isSameDay = (a, b) => {
  if (!a || !b) return false;
  const da = new Date(a), db = new Date(b);
  return da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate();
};

const getDayLabel = (ts) => {
  const d = new Date(ts);
  const now = new Date();
  if (isSameDay(ts, now)) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDay(ts, yesterday)) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

// ─── Attachment preview ───────────────────────────────────────────────────────
const AttachmentPreview = ({ url, isOwn }) => {
  if (!url) return null;
  const lower = url.toLowerCase();
  if (/\.(jpg|jpeg|png|gif|webp)/.test(lower) || url.startsWith("data:image")) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="block mt-1.5">
        <img src={url} alt="attachment" className="max-w-[220px] rounded-xl object-cover" />
      </a>
    );
  }
  if (/\.(mp4|mov|webm)/.test(lower)) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer"
        className={`flex items-center gap-1.5 text-xs mt-1.5 underline ${isOwn ? "text-white/80" : "text-primary"}`}>
        <MdVideoFile size={16} /> View Video
      </a>
    );
  }
  const fileName = url.split("/").pop() ?? "Attachment";
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className={`flex items-center gap-1.5 text-xs mt-1.5 underline ${isOwn ? "text-white/80" : "text-primary"}`}>
      <MdAttachFile size={16} /> {fileName}
    </a>
  );
};

// ─── Day separator ────────────────────────────────────────────────────────────
export const DaySeparator = ({ timestamp }) => (
  <div className="flex items-center justify-center my-3">
    <span className="bg-white border border-gray-200 text-gray-500 text-xs font-medium px-4 py-1 rounded-full shadow-sm">
      {getDayLabel(timestamp)}
    </span>
  </div>
);

// ─── MessageBubble ────────────────────────────────────────────────────────────
/**
 * @param {object}  msg         — message object
 * @param {boolean} isOwn       — true if current user sent this
 */
const MessageBubble = ({ msg, isOwn }) => {
  const time = formatTime(msg?.created_at);

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[65%] flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
        {/* Bubble */}
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed
            ${isOwn
              ? "bg-primary text-white rounded-br-sm"
              : "bg-white text-gray-800 shadow-sm rounded-bl-sm"
            }`}
        >
          {msg?.message && <p>{msg.message}</p>}
          {msg?.attachment && <AttachmentPreview url={msg.attachment} isOwn={isOwn} />}

          {/* Time + read receipt (own messages only) */}
          <div className={`flex items-center gap-1 mt-1 ${isOwn ? "justify-end" : "justify-start"}`}>
            <span className={`text-[10px] ${isOwn ? "text-white/70" : "text-gray-400"}`}>
              {time}
            </span>
            {isOwn && (
              <MdDoneAll size={13} className="text-white/70" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
