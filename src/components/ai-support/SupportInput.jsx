"use client";
import React, { useRef, useState } from "react";
import { IoSend } from "react-icons/io5";

/**
 * Message input bar for the AI Support chat.
 * Enter → send, Shift+Enter → newline. Disabled while AI is responding.
 *
 * @param {Function} onSend      — called with the trimmed message string
 * @param {boolean}  isLoading   — disables input while AI is responding
 */
const SupportInput = ({ onSend, isLoading = false }) => {
  const [text, setText] = useState("");
  const textareaRef = useRef(null);

  const canSend = text.trim().length > 0 && !isLoading;

  const submit = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText("");
    // Reset textarea height
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    // Auto-grow
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
    }
  };

  return (
    <div className="flex items-end gap-3 bg-white border-t border-gray-100 px-4 py-3 shrink-0">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
        placeholder="Type your message..."
        rows={1}
        className="flex-1 resize-none bg-gray-100 rounded-2xl px-4 py-2.5 text-sm text-gray-800 outline-none
          placeholder:text-gray-400 leading-relaxed disabled:opacity-60 disabled:cursor-not-allowed
          max-h-[120px] overflow-y-auto"
      />
      <button
        type="button"
        onClick={submit}
        disabled={!canSend}
        className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white
          hover:bg-green-600 transition-colors cursor-pointer shrink-0
          disabled:opacity-40 disabled:cursor-not-allowed self-end"
        aria-label="Send message"
      >
        <IoSend size={17} />
      </button>
    </div>
  );
};

export default SupportInput;
