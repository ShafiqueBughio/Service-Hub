"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import useTokenStore from "@/lib/store/tokenStore";
import { connectSocket } from "@/lib/socket/socketService";
import SwitchNavigation from "@/components/projects/SwitchNavigation";
import ProjectSearchBar from "@/components/projects/ProjectSearchBar";
import ChatItem from "@/components/chat/ChatItem";
import Spinner from "@/components/general/Spinner";

// ─── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = [
  { key: "active",    label: "Active Job" },
  { key: "completed", label: "Completed Job" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────
const ChatsPage = () => {
  const router      = useRouter();
  const accessToken = useTokenStore((s) => s.accessToken);

  const [activeTab, setActiveTab] = useState("active");
  const [search,    setSearch]    = useState("");
  const [chats,     setChats]     = useState([]);
  const [loading,   setLoading]   = useState(true);

  const socketRef = useRef(null);

  // ── Connect socket and request chats ─────────────────────────────────────
  useEffect(() => {
    if (!accessToken) return;

    const socket = connectSocket(accessToken);
    socketRef.current = socket;

    const handleChats = (data) => {
      setChats(Array.isArray(data) ? data : []);
      setLoading(false);
    };

    const handleChatsUpdated = (data) => {
      if (Array.isArray(data)) {
        setChats(data);
      }
    };

    // Register listeners BEFORE emitting — avoids race if socket responds synchronously
    socket.on("get_chats_response", handleChats);
    socket.on("chats_updated",      handleChatsUpdated);

    // Request the initial chat list
    setLoading(true);
    socket.emit("get_chats");

    return () => {
      socket.off("get_chats_response", handleChats);
      socket.off("chats_updated",      handleChatsUpdated);
    };
  }, [accessToken]);

  // ── Filter by tab + search ─────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chats.filter((c) => {
      const matchTab =
        activeTab === "active" ? !c.is_completed : c.is_completed;
      if (!matchTab) return false;
      if (!q) return true;
      const details = c.other_participant?.user_details ?? {};
      const name = [details.first_name, details.last_name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return name.includes(q) || (c.job_title ?? "").toLowerCase().includes(q);
    });
  }, [chats, activeTab, search]);

  return (
    <div className="h-full flex flex-col gap-4">

      {/* ── Page heading ── */}
        <h1 className="font-bold text-gray-900">Chats</h1>

      {/* Tabs */}
      <SwitchNavigation
        tabs={TABS}
        activeTab={activeTab}
        handleTabChange={setActiveTab}
      />

      {/* Search bar */}
      <ProjectSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search Chat..."
      />

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-3 pb-4">
        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <p className="text-sm text-gray-400">
              {search.trim()
                ? "No chats match your search."
                : activeTab === "active"
                  ? "No active job chats yet."
                  : "No completed job chats yet."}
            </p>
          </div>
        ) : (
          filtered.map((chat) => (
            <ChatItem
              key={chat.chat_id}
              chat={chat}
              onClick={() => router.push(`/dashboard/chat/${chat.chat_id}`)}
            />
          ))
        )}
      </div>

    </div>
  );
};

export default ChatsPage;
