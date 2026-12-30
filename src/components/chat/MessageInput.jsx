"use client";
import React, { useRef, useState } from "react";
import { MdAttachFile } from "react-icons/md";
import { IoSend } from "react-icons/io5";

/**
 * Shared message input bar.
 *
 * Job chat usage (default — with attachment, indigo send button):
 *   <MessageInput onSend={fn} onTypingStart={fn} onTypingStop={fn} />
 *
 * AI Support usage (no attachment, green send button, controlled value for hint chips):
 *   <MessageInput
 *     onSend={fn}
 *     isLoading={sending}
 *     showAttachment={false}
 *     sendButtonColor="bg-green-500 hover:bg-green-600"
 *     value={inputText}
 *     onValueChange={setInputText}
 *     useTextarea
 *   />
 *
 * @param {Function} onSend            — job chat: called with { message, file }
 *                                       AI support (useTextarea=true): called with string
 * @param {Function} onTypingStart     — socket typing start (job chat)
 * @param {Function} onTypingStop      — socket typing stop (job chat)
 * @param {boolean}  isLoading         — disables input while waiting for response
 * @param {boolean}  showAttachment    — show attachment button (default true)
 * @param {string}   sendButtonColor   — Tailwind classes for send button bg (default indigo)
 * @param {string}   value             — controlled input value (optional; for hint chip injection)
 * @param {Function} onValueChange     — setter for controlled value
 * @param {boolean}  useTextarea       — use textarea instead of input (auto-grow, Shift+Enter newline)
 * @param {string}   placeholder       — input placeholder text
 */
const MessageInput = ({
  onSend,
  onTypingStart,
  onTypingStop,
  isLoading = false,
  showAttachment = true,
  sendButtonColor = "bg-[#4F46E5] hover:bg-[#4338CA]",
  value: controlledValue,
  onValueChange,
  useTextarea = false,
  placeholder = "Type your message...",
}) => {
  // If value/onValueChange provided → controlled; otherwise uncontrolled
  const isControlled = controlledValue !== undefined && onValueChange !== undefined;
  const [internalText, setInternalText] = useState("");
  const text    = isControlled ? controlledValue : internalText;
  const setText = isControlled ? onValueChange   : setInternalText;

  const [preview, setPreview]   = useState(null);
  const fileRef                 = useRef(null);
  const typingRef               = useRef(false);
  const textareaRef             = useRef(null);

  const handleChange = (e) => {
    const val = e.target.value;
    setText(val);
    // Auto-grow textarea
    if (useTextarea && textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
    // Typing indicators (job chat)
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
    if (isLoading) return;
    if (!text.trim() && !preview) return;

    if (useTextarea) {
      // AI support mode — send plain string
      if (!text.trim()) return;
      onSend?.(text.trim());
      setText("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    } else {
      // Job chat mode — send { message, file }
      onSend?.({ message: text.trim(), file: preview?.file ?? null });
      setPreview(null);
    }
    setText("");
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

  const canSend = !isLoading && !!(text.trim() || preview);

  return (
    <div className="flex flex-col bg-white border-t border-gray-100 px-4 py-3 gap-2 shrink-0">
      {/* Attachment preview (job chat only) */}
      {showAttachment && preview && (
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
      <div className="flex items-end gap-3">
        {/* Attachment icon */}
        {showAttachment && (
          <>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer shrink-0"
              aria-label="Attach file"
            >
              <MdAttachFile size={22} />
            </button>
            <input ref={fileRef} type="file" className="hidden" onChange={handleFile} />
          </>
        )}

        {/* Text field — textarea (support) or input (chat) */}
        {useTextarea ? (
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            disabled={isLoading}
            placeholder={placeholder}
            rows={1}
            className="flex-1 resize-none bg-gray-100 rounded-2xl px-4 py-2.5 text-sm text-gray-800 outline-none
              placeholder:text-gray-400 leading-relaxed disabled:opacity-60 disabled:cursor-not-allowed
              max-h-[120px] overflow-y-auto"
          />
        ) : (
          <input
            type="text"
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            disabled={isLoading}
            placeholder={placeholder}
            className="flex-1 bg-slate-100 rounded-full px-5 py-2.5 text-sm text-gray-800 outline-none
              placeholder:text-gray-400 leading-normal disabled:opacity-60 disabled:cursor-not-allowed"
          />
        )}

        {/* Send button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-white
            transition-colors cursor-pointer shrink-0 self-end
            disabled:opacity-40 disabled:cursor-not-allowed ${sendButtonColor}`}
          aria-label="Send message"
        >
          <IoSend size={17} />
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
