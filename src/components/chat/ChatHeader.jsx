"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IoArrowBack } from "react-icons/io5";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FaUser } from "react-icons/fa";
import { MdDeleteOutline, MdFlag } from "react-icons/md";

/**
 * Generic chat header — reused by both the job chat and the AI Support chat.
 *
 * Job chat usage:
 *   <ChatHeader participant={otherParticipant} onDeleteChat={...} />
 *
 * AI Support usage:
 *   <ChatHeader
 *     title="Service Link AI Support"
 *     subtitle="Online"
 *     subtitleColor="text-green-500"
 *     subtitleDotColor="bg-green-500"
 *     avatarNode={<MdSupportAgent size={22} className="text-green-600" />}
 *     avatarBg="bg-green-100"
 *     menuItems={[]}           // empty → no menu button shown
 *   />
 *
 * Props
 * ─────
 * @param {object}   participant      — { user_details: { first_name, last_name, profile_picture } }
 *                                      Takes precedence over title/avatarNode when provided.
 * @param {string}   title            — Header title (used when participant is not provided)
 * @param {string}   subtitle         — Status text below title
 * @param {string}   subtitleColor    — Tailwind text colour for subtitle  (default "text-green-500")
 * @param {string}   subtitleDotColor — Tailwind bg colour for status dot  (default "bg-green-500")
 * @param {ReactNode} avatarNode      — Custom avatar content (icon/image)
 * @param {string}   avatarBg         — Tailwind bg class for avatar circle (default "bg-indigo-100")
 * @param {object[]} menuItems        — Array of { label, icon: ReactNode, onClick, className }
 *                                      If omitted → default Delete Chat + Report User shown.
 *                                      Pass [] to hide the menu button entirely.
 * @param {Function} onDeleteChat     — Shortcut for the default "Delete Chat" action.
 */
const ChatHeader = ({
  participant,
  title,
  subtitle = "Online",
  subtitleColor = "text-green-500",
  subtitleDotColor = "bg-green-500",
  avatarNode,
  avatarBg = "bg-indigo-100",
  menuItems,
  onDeleteChat,
}) => {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Derive display values from participant (job chat) or explicit props (support)
  const details = participant?.user_details ?? {};
  const name    = participant
    ? ([details.first_name, details.last_name].filter(Boolean).join(" ") || "Chat")
    : (title ?? "Chat");
  const avatar  = details.profile_picture;

  // Default menu items for job chat
  const resolvedMenuItems = menuItems !== undefined
    ? menuItems
    : [
        {
          label: "Delete Chat",
          icon: <MdDeleteOutline size={18} />,
          onClick: onDeleteChat,
          className: "text-red-500 hover:bg-red-50",
        },
        {
          label: "Report User",
          icon: <MdFlag size={18} />,
          onClick: undefined,
          className: "text-gray-600 hover:bg-gray-50",
        },
      ];

  const showMenu = resolvedMenuItems.length > 0;

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="flex items-center gap-3 px-5 py-3.5 bg-white border-b border-gray-100 shrink-0">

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
      <div className={`w-11 h-11 rounded-full overflow-hidden ${avatarBg} shrink-0 flex items-center justify-center`}>
        {avatar
          ? <img src={avatar} alt={name} className="w-full h-full object-cover" />
          : (avatarNode ?? <FaUser size={18} className="text-indigo-400" />)
        }
      </div>

      {/* Name + status */}
      <div className="flex flex-col flex-1 min-w-0">
        <p className="text-base font-semibold text-gray-900 truncate leading-tight">{name}</p>
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full shrink-0 ${subtitleDotColor}`} />
          <span className={`text-xs font-medium ${subtitleColor}`}>{subtitle}</span>
        </div>
      </div>

      {/* Three-dots menu */}
      {showMenu && (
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
              {resolvedMenuItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => { setMenuOpen(false); item.onClick?.(); }}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors cursor-pointer ${item.className}`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChatHeader;
