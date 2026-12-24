"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IoArrowBack } from "react-icons/io5";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FaUser } from "react-icons/fa";
import { MdDeleteOutline, MdFlag } from "react-icons/md";

/**
 * Chat page header — back arrow, avatar, name + online badge, three-dots menu.
 *
 * @param {object}   participant — the other person { user_details: { first_name, last_name, profile_picture } }
 * @param {Function} onDeleteChat
 */
const ChatHeader = ({ participant, onDeleteChat }) => {
  const router   = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef  = useRef(null);

  const details = participant?.user_details ?? {};
  const name    = [details.first_name, details.last_name].filter(Boolean).join(" ") || "Chat";
  const avatar  = details.profile_picture;

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="flex items-center gap-3 px-5 py-3.5 bg-white border-b border-gray-100 shrink-0 rounded-md">

      {/* Back button */}
      <button
        type="button"
        onClick={() => router.back()}
        className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer text-gray-600"
        aria-label="Go back"
      >
        <IoArrowBack size={20} />
      </button>

      {/* Avatar */}
      <div className="w-11 h-11 rounded-full overflow-hidden bg-indigo-100 shrink-0 flex items-center justify-center">
        {avatar
          ? <img src={avatar} alt={name} className="w-full h-full object-cover" />
          : <FaUser size={18} className="text-indigo-400" />
        }
      </div>

      {/* Name + online */}
      <div className="flex flex-col flex-1 min-w-0">
        <p className="text-base font-semibold text-gray-900 truncate leading-tight">{name}</p>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
          <span className="text-xs text-green-500 font-medium">Online</span>
        </div>
      </div>

      {/* Three-dots menu — no call/video icons per requirement */}
      <div className="relative shrink-0" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((p) => !p)}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer text-gray-500"
          aria-label="More options"
        >
          <BsThreeDotsVertical size={18} />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-11 z-50 bg-white rounded-2xl shadow-lg border border-gray-100 w-44 py-1 overflow-hidden">
            <button
              type="button"
              onClick={() => { setMenuOpen(false); onDeleteChat?.(); }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <MdDeleteOutline size={18} />
              Delete Chat
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <MdFlag size={18} />
              Report User
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatHeader;
