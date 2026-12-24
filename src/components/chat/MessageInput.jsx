"use client";
import React, { useRef, useState } from "react";
import { MdAttachFile } from "react-icons/md";
import { IoSend } from "react-icons/io5";

/**
 * Message input bar — matches the design image.
 * Attachment icon on the left, rounded pill text input, send button on right.
 *
 * @param {Function} onSend         — called with { message: string, file: File|null }
 * @param {Function} onTypingStart  — called when user starts typing
 * @param {Function} onTypingStop   — called when user stops typing
 */
const MessageInput = ({ onSend, onTypingStart, onTypingStop }) => {
  const [text,    setText]    = useState("");
  const [preview, setPreview] = useState(null); // { name, dataUrl, file }
  const fileRef               = useRef(null);
  const typingRef             = useRef(false);

  const handleChange = (e) => {
    const val = e.target.value;
    setText(val);
    if (val.trim() && !typingRef.current) {
      typingRef.current = true;
      onTypingStart?.();
    } else if (!val.trim() && typingRef.current) {
      typingRef.current = false;
      onTypingStop?.();
    }
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPreview({ name: file.name, dataUrl: ev.target.result, file });
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSend = () => {
    if (!text.trim() && !preview) return;
    onSend?.({ message: text.trim(), file: preview?.file ?? null });
    setText("");
    setPreview(null);
    typingRef.current = false;
    onTypingStop?.();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleBlur = () => {
    if (typingRef.current) {
      typingRef.current = false;
      onTypingStop?.();
    }
  };

  const canSend = !!(text.trim() || preview);

  return (
    <div className="flex flex-col bg-white border-t border-gray-100 px-4 py-3 gap-2 shrink-0 rounded-md">
      {/* Attachment preview */}
      {preview && (
        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
          {preview.dataUrl?.startsWith("data:image") ? (
            <img src={preview.dataUrl} alt={preview.name}
              className="w-10 h-10 rounded-lg object-cover shrink-0" />
          ) : (
            <MdAttachFile size={20} className="text-indigo-500 shrink-0" />
          )}
          <p className="text-xs text-gray-700 truncate flex-1">{preview.name}</p>
          <button type="button" onClick={() => setPreview(null)}
            className="text-gray-400 hover:text-red-500 font-bold text-sm cursor-pointer shrink-0">
            ×
          </button>
        </div>
      )}

      {/* Input row */}
      <div className="flex items-center gap-3">
        {/* Attachment */}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer shrink-0"
          aria-label="Attach file"
        >
          <MdAttachFile size={22} />
        </button>
        <input ref={fileRef} type="file" className="hidden" onChange={handleFile} />

        {/* Text input */}
        <input
          type="text"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder="Type your message..."
          className="flex-1 bg-slate-100 rounded-full px-5 py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400 leading-normal"
        />

        {/* Send button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className="w-10 h-10 rounded-full bg-[#4F46E5] flex items-center justify-center text-white hover:bg-[#4338CA] transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Send message"
        >
          <IoSend size={17} />
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
