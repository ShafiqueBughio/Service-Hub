import React from "react";
import { MdSupportAgent } from "react-icons/md";

/**
 * Animated "AI is thinking..." indicator shown while awaiting a response.
 */
const AiTypingIndicator = () => (
  <div className="flex justify-start gap-2">
    <div className="w-8 h-8 rounded-full bg-green-100 shrink-0 flex items-center justify-center self-end">
      <MdSupportAgent size={16} className="text-green-600" />
    </div>
    <div className="flex flex-col items-start">
      <span className="text-[11px] font-semibold text-green-600 mb-0.5 ml-1">AI Support</span>
      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-bl-sm px-5 py-3 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]" />
        <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" />
      </div>
    </div>
  </div>
);

export default AiTypingIndicator;
