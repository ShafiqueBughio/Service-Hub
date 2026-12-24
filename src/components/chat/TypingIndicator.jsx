import React from "react";

/**
 * Animated "..." typing indicator shown when the other person is typing.
 * Matches the left-side bubble style.
 */
const TypingIndicator = () => (
  <div className="flex justify-start">
    <div className="bg-white shadow-sm rounded-2xl rounded-bl-sm px-5 py-3 flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]" />
      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]" />
      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" />
    </div>
  </div>
);

export default TypingIndicator;
