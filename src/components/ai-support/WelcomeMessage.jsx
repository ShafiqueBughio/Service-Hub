import React from "react";
import { MdSupportAgent } from "react-icons/md";

const HINTS = [
  "How do I place a bid?",
  "Track my project",
  "Payment help",
];

/**
 * Shown when the conversation has no messages yet.
 *
 * @param {Function} onHintClick — called with the hint text string;
 *                                 the parent should put it into the input field.
 */
const WelcomeMessage = ({ onHintClick }) => (
  <div className="flex flex-col items-center justify-center gap-4 py-16 px-6 text-center">
    <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
      <MdSupportAgent size={34} className="text-green-600" />
    </div>
    <div className="flex flex-col gap-1.5">
      <p className="text-base font-bold text-gray-800">Service Link AI Support</p>
      <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
        Hello! I'm your AI assistant. Ask me anything about Service Link — bids,
        jobs, payments, or account help.
      </p>
    </div>
    <div className="flex flex-wrap justify-center gap-2 mt-2">
      {HINTS.map((hint) => (
        <button
          key={hint}
          type="button"
          onClick={() => onHintClick?.(hint)}
          className="text-xs text-green-600 border border-green-200 bg-green-50 px-3 py-1.5 rounded-full
            hover:bg-green-100 hover:border-green-300 transition-colors cursor-pointer"
        >
          {hint}
        </button>
      ))}
    </div>
  </div>
);

export default WelcomeMessage;
