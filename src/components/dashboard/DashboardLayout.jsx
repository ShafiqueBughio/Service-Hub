
"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Toaster } from "react-hot-toast";
import { getUserProfile } from "@/lib/api/auth";
import useProfileStore from "@/lib/store/profileStore";
import Notification from "../ui/Notification";
import useNotificationStore from "@/lib/store/notificationStore";
import useTokenStore from "@/lib/store/tokenStore";
import { connectSocket, disconnectSocket } from "@/lib/socket/socketService";
import useAuthStore from "@/lib/store/store";
import useChatStore from "@/lib/store/chatStore";

const DashboardLayout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [toggle, setToggle] = useState(false);

  const {profile,setProfile} = useProfileStore();
  const { setIsRoleLoading } = useAuthStore();
  const { setUnreadCount, addNotification } = useNotificationStore();

  const setChatUnreadCount = useChatStore(
    (state) => state.setUnreadCount
  );

  const accessToken = useTokenStore((state) => state.accessToken);

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getUserProfile();
        if (res?.status?.success) setProfile(res.data);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      } finally {
        setIsRoleLoading(false);
      }
    };

    fetchProfile();
  }, []);


  // Socket connection + notification + chat unread count
  
  // Socket connection + notification + chat unread count
  useEffect(() => {
    if (!accessToken) return;

    const socket = connectSocket(accessToken);

    // Get logged-in user ID
    const userId = profile?.id;

    // Chat unread count listener
    const unreadEvent = userId
      ? `unread_count_${userId}`
      : null;

    const handleChatUnreadCount = (count) => {
      console.log("[Socket] Chat unread count:", count);
      setChatUnreadCount(count);
    };

    const handleConnect = () => {
      console.log("[Socket] Fetching chat unread count...");
      socket.emit("get_unread_count");
    };

    if (unreadEvent) {
      socket.on(unreadEvent, handleChatUnreadCount);

      socket.on("connect", handleConnect);

      // Already connected socket
      if (socket.connected) {
        handleConnect();
      }
    }

    // Existing notification listener - unchanged
    const handleNewNotification = (notification) => {
      const added = addNotification(notification);

      if (added) {
        console.log(
          "[Socket] Notification added:",
          notification.title
        );
      }
    };

    socket.on("new_notification", handleNewNotification);

    return () => {
      if (unreadEvent) {
        socket.off(unreadEvent, handleChatUnreadCount);
        socket.off("connect", handleConnect);
      }

      socket.off("new_notification", handleNewNotification);
    };
  }, [accessToken,profile?.id, setChatUnreadCount, addNotification]);


  // Disconnect socket on layout unmount
  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, []);

  // Responsive sidebar
  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      setIsCollapsed(mobile);
    };

    check();
    window.addEventListener("resize", check);

    return () => window.removeEventListener("resize", check);
  }, []);

  const toggleCollapse = () =>
    setIsCollapsed((prev) => !prev);

  return (
    <div className="flex h-[100dvh] w-[100vw] overflow-hidden bg-gray-50">

      {isMobile && (
        <>
          <div
            className="fixed top-0 left-0 h-full z-40 transition-all duration-300"
            style={{ width: isCollapsed ? "64px" : "224px" }}
          >
            <Sidebar
              isCollapsed={isCollapsed}
              onLogoClick={toggleCollapse}
              onNavClick={() => setIsCollapsed(true)}
            />
          </div>

          {!isCollapsed && (
            <div
              className="fixed inset-0 z-30 bg-black/30"
              onClick={toggleCollapse}
            />
          )}

          <div className="shrink-0 w-16" />
        </>
      )}

      {!isMobile && (
        <div
          className="shrink-0 h-full transition-all duration-300"
          style={{ width: isCollapsed ? "64px" : "224px" }}
        >
          <Sidebar
            isCollapsed={isCollapsed}
            onLogoClick={toggleCollapse}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        <Navbar toggle={toggle} setToggle={setToggle} />

        {toggle && (
          <Notification onClose={() => setToggle(false)} />
        )}

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Toaster position="top-right" />
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
