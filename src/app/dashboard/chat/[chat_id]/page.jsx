"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { deleteChatById } from "@/lib/api/dashboard";
import { connectSocket } from "@/lib/socket/socketService";
import useTokenStore from "@/lib/store/tokenStore";
import useProfileStore from "@/lib/store/profileStore";

import ChatHeader from "@/components/chat/ChatHeader";
import MessageBubble, { DaySeparator } from "@/components/chat/MessageBubble";
import TypingIndicator from "@/components/chat/TypingIndicator";
import MessageInput from "@/components/chat/MessageInput";
import ConfirmationModal from "@/components/general/ConfirmationModal";
import Spinner from "@/components/general/Spinner";
import { MdDeleteOutline } from "react-icons/md";

// ─── Helper: same day check ───────────────────────────────────────────────────
const isSameDay = (a, b) => {
  if (!a || !b) return false;
  const da = new Date(a), db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth()    === db.getMonth()    &&
    da.getDate()     === db.getDate()
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const ChatPage = () => {
  const { chat_id } = useParams();
  const router      = useRouter();
  const accessToken = useTokenStore((s) => s.accessToken);
  const myProfile   = useProfileStore((s) => s.profile);
  const myId        = myProfile?.id;

  const [chatData,    setChatData]    = useState(null);
  const [messages,    setMessages]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [isTyping,    setIsTyping]    = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const socketRef   = useRef(null);
  const bottomRef   = useRef(null);

  // ── Load chat data ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!chat_id || !accessToken) return;
    const load = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:9000/api/v1";
        const res = await fetch(`${baseUrl}/chat/${chat_id}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const json = await res.json();
        if (json?.status?.success) {
          setChatData(json.data);
          setMessages(Array.isArray(json.data?.messages) ? json.data.messages : []);
        } else {
          toast.error(json?.message || "Failed to load chat");
        }
      } catch {
        toast.error("Failed to load chat");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [chat_id, accessToken]);

  // ── Socket setup ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!chat_id || !accessToken || !chatData) return;
    const socket = connectSocket(accessToken);
    socketRef.current = socket;

    socket.emit("join_private_chat", {
      chat_id,
      job_id:       chatData?.job?.id ?? chatData?.job_id,
      recipient_id: chatData?.other_participant?.id ?? null,
    });

    const handleMessage = (msg) => {
      if (msg?.chat_id !== chat_id) return;
      setMessages((prev) => [...prev, msg]);
    };
    const handleTyping = ({ status }) => setIsTyping(!!status);

    socket.on("private_message", handleMessage);
    socket.on("is_typing",       handleTyping);

    return () => {
      socket.off("private_message", handleMessage);
      socket.off("is_typing",       handleTyping);
      socket.emit("leave_chat", { chat_id });
    };
  }, [chat_id, accessToken, chatData]);

  // ── Auto-scroll ───────────────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // ── Send ──────────────────────────────────────────────────────────────────
  const handleSend = useCallback(({ message, file }) => {
    const socket = socketRef.current;
    if (!socket) return;
    const recipientId = chatData?.other_participant?.id ?? null;
    const jobId       = chatData?.job?.id ?? chatData?.job_id ?? null;

    const emit = (attachment) =>
      socket.emit("private_chat_message", {
        chat_id,
        job_id:       jobId,
        recipient_id: recipientId,
        message:      message || null,
        attachment:   attachment ?? null,
      });

    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => emit(e.target.result);
      reader.readAsDataURL(file);
    } else {
      emit(null);
    }
  }, [chat_id, chatData]);

  // ── Typing ────────────────────────────────────────────────────────────────
  const handleTypingStart = useCallback(() => {
    socketRef.current?.emit("typing_starting", { chat_id });
  }, [chat_id]);

  const handleTypingStop = useCallback(() => {
    socketRef.current?.emit("typing_stopping", { chat_id });
  }, [chat_id]);

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDeleteChat = async () => {
    try {
      const res = await deleteChatById(chat_id);
      if (res?.status?.success) {
        toast.success("Chat deleted.");
        setDeleteModal(false);
        router.replace("/dashboard/chats");
      } else {
        toast.error(res?.message || "Failed to delete chat");
      }
    } catch {
      toast.error("Failed to delete chat");
    }
  };

  // ── Derived ───────────────────────────────────────────────────────────────
  const otherParticipant = chatData?.other_participant;
  const chatAllowed      = chatData?.chat_allowed ?? false;
  const otherName = (() => {
    const d = otherParticipant?.user_details ?? {};
    return [d.first_name, d.last_name].filter(Boolean).join(" ") || "User";
  })();

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <Spinner />
      </div>
    );
  }

  console.log(chatData,"Chat Data")

  return (
    <div className="h-full flex flex-col bg-slate-100">

      {/* ── Header ── */}
      <ChatHeader
        participant={otherParticipant}
        onDeleteChat={() => setDeleteModal(true)}
      />

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-3">
        {messages.length === 0 && (
          <p className="text-center text-sm text-gray-400 mt-12">
            No messages yet. Start the conversation!
          </p>
        )}

        {messages.map((msg, idx) => {
          const prev        = messages[idx - 1];
          const showSep     = !prev || !isSameDay(prev.created_at, msg.created_at);
          const isOwn       = msg.sender_id === myId;

          return (
            <React.Fragment key={msg.id ?? idx}>
              {showSep && <DaySeparator timestamp={msg.created_at} />}
              <MessageBubble msg={msg} isOwn={isOwn} />
            </React.Fragment>
          );
        })}

        {/* Typing indicator */}
        {isTyping && <TypingIndicator />}

        {/* Scroll anchor */}
        <div ref={bottomRef} />
      </div>

      {/* ── Footer ── */}
      {chatAllowed ? (
        <MessageInput
          onSend={handleSend}
          onTypingStart={handleTypingStart}
          onTypingStop={handleTypingStop}
        />
      ) : (
        <div className="bg-white border-t border-gray-100 px-6 py-4 shrink-0">
          <div className="w-full border border-red-200 bg-red-50 rounded-2xl py-3 px-4 text-center">
            <p className="text-sm text-red-500 font-medium">
              You can't send messages for a completed job
            </p>
          </div>
        </div>
      )}

      {/* ── Delete confirmation ── */}
      <ConfirmationModal
        isOpen={deleteModal}
        icon={<MdDeleteOutline size={40} />}
        onClose={() => setDeleteModal(false)}
        onConfirm={handleDeleteChat}
        title="Delete Chat"
        description={`Are you sure you want to delete chat with ${otherName}?`}
        cancelText="No, I don't"
        confirmText="Yes, Sure"
      />
    </div>
  );
};

export default ChatPage;
