import React from "react";

/**
 * Animated "..." typing / thinking indicator.
 *
 * Job chat usage (default):
 *   <TypingIndicator />
 *
 * AI Support usage:
 *   <TypingIndicator
 *     avatarNode={<MdSupportAgent size={16} className="text-green-600" />}
 *     avatarBg="bg-green-100"
 *     label="AI Support"
 *     labelColor="text-green-600"
 *   />
 *
 * @param {ReactNode} avatarNode  — icon inside avatar circle (optional)
 * @param {string}    avatarBg    — Tailwind bg for avatar (default "bg-gray-200")
 * @param {string}    label       — text label above bubble (optional)
 * @param {string}    labelColor  — Tailwind text colour for label (default "text-gray-500")
 */
const TypingIndicator = ({
  avatarNode,
  avatarBg = "bg-gray-200",
  label,
  labelColor = "text-gray-500",
}) => (
  <div className={`flex justify-start ${avatarNode ? "gap-2" : ""}`}>
    {/* Avatar (only when avatarNode provided) */}
    {avatarNode && (
      <div className={`w-8 h-8 rounded-full ${avatarBg} shrink-0 flex items-center justify-center self-end`}>
        {avatarNode}
      </div>
    )}

    <div className="flex flex-col items-start">
      {/* Optional label */}
      {label && (
        <span className={`text-[11px] font-semibold mb-0.5 ml-1 ${labelColor}`}>{label}</span>
      )}
      {/* Dots bubble */}
      <div className="bg-white shadow-sm rounded-2xl rounded-bl-sm px-5 py-3 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]" />
        <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" />
      </div>
    </div>
  </div>
);

export default TypingIndicator;
