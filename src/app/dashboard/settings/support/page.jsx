"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { MdSupportAgent, MdRefresh } from "react-icons/md";

import { getConversation, sendSupportMessage } from "@/lib/api/aiSupport";

// ── Shared chat components (also used by /dashboard/chat/[chat_id]) ───────────
import ChatHeader       from "@/components/chat/ChatHeader";
import TypingIndicator  from "@/components/chat/TypingIndicator";
import MessageInput     from "@/components/chat/MessageInput";

// ── AI Support–specific components ───────────────────────────────────────────
import SupportMessageBubble from "@/components/ai-support/SupportMessageBubble";
import HumanSupportBanner   from "@/components/ai-support/HumanSupportBanner";
import WelcomeMessage       from "@/components/ai-support/WelcomeMessage";
import MessageListSkeleton  from "@/components/ai-support/MessageListSkeleton";

// ─── Page ─────────────────────────────────────────────────────────────────────
const SupportPage = () => {
  const [messages,     setMessages]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [sending,      setSending]      = useState(false);
  const [error,        setError]        = useState(null);
  const [humanActive,  setHumanActive]  = useState(false);
  const [activeTicket, setActiveTicket] = useState(null);

  // Controlled input value — lets hint chips inject text into the input
  const [inputText, setInputText] = useState("");

  const bottomRef = useRef(null);

  // ── Load conversation ─────────────────────────────────────────────────────
  const loadConversation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getConversation();
      if (res?.status?.success) {
        const data = res.data;
        const sorted = Array.isArray(data.messages)
          ? [...data.messages].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
          : [];
        setMessages(sorted);
        setHumanActive(!!data.human_support_active);
        setActiveTicket(data.active_ticket ?? null);
      } else {
        setError(res?.message || "Failed to load conversation.");
      }
    } catch (err) {
      const msg = err?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(", ") : msg || "Failed to load conversation.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadConversation(); }, [loadConversation]);

  // ── Auto-scroll ───────────────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSend = useCallback(async (text) => {
    if (!text.trim() || sending) return;

    const tempId  = `temp-${Date.now()}`;
    const userMsg = { id: tempId, sender_type: "USER", message: text, created_at: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await sendSupportMessage(text);
      if (res?.status?.success) {
        const data   = res.data;
        const sorted = Array.isArray(data.messages)
          ? [...data.messages].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
          : [];
        setMessages(sorted);
        setHumanActive(!!data.human_support_active);
        if (data.ticket) setActiveTicket(data.ticket);
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        toast.error(res?.message || "Failed to send message.");
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      const msg = err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg.join(", ") : msg || "Something went wrong.");
    } finally {
      setSending(false);
    }
  }, [sending]);

  // ── Hint chip clicked → fill input ───────────────────────────────────────
  const handleHintClick = (hint) => {
    setInputText(hint);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="h-full flex flex-col bg-gray-50">

      {/* ── Header (shared ChatHeader, support-specific props) ── */}
      <ChatHeader
        title="Service Link AI Support"
        subtitle={humanActive ? "Human Support Active" : "Online"}
        subtitleColor={humanActive ? "text-orange-500" : "text-green-500"}
        subtitleDotColor={humanActive ? "bg-orange-400" : "bg-green-500"}
        avatarNode={<MdSupportAgent size={22} className="text-green-600" />}
        avatarBg="bg-green-100"
        menuItems={[]}
      />

      {/* ── Human support banner ── */}
      {humanActive && <HumanSupportBanner ticket={activeTicket} />}

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-3">

        {loading && <MessageListSkeleton />}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center gap-4 py-16">
            <p className="text-sm text-gray-500 text-center px-6">{error}</p>
            <button
              type="button"
              onClick={loadConversation}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary text-white text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              <MdRefresh size={18} />
              Retry
            </button>
          </div>
        )}

        {!loading && !error && messages.length === 0 && (
          <WelcomeMessage onHintClick={handleHintClick} />
        )}

        {!loading && !error && messages.map((msg) => (
          <SupportMessageBubble key={msg.id} msg={msg} />
        ))}

        {/* ── AI typing indicator (shared TypingIndicator, support-specific props) ── */}
        {sending && !humanActive && (
          <TypingIndicator
            avatarNode={<MdSupportAgent size={16} className="text-green-600" />}
            avatarBg="bg-green-100"
            label="AI Support"
            labelColor="text-green-600"
          />
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input (shared MessageInput, support-specific props) ── */}
      <MessageInput
        onSend={handleSend}
        isLoading={sending}
        showAttachment={false}
        sendButtonColor="bg-green-500 hover:bg-green-600"
        value={inputText}
        onValueChange={setInputText}
        useTextarea
        placeholder="Type your message..."
      />

    </div>
  );
};

export default SupportPage;
