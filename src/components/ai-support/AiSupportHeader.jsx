import React from "react";
import { IoArrowBack } from "react-icons/io5";
import { MdSupportAgent } from "react-icons/md";
import { useRouter } from "next/navigation";

/**
 * Header for the AI Support chat page.
 * Shows back button, AI avatar, name, and online status.
 *
 * @param {boolean} humanActive — when true, shows "Human Support" mode indicator
 */
const AiSupportHeader = ({ humanActive = false }) => {
  const router = useRouter();

  return (
    <div className="flex items-center gap-3 px-5 py-3.5 bg-white border-b border-gray-100 shrink-0">
      {/* Back */}
      <button
        type="button"
        onClick={() => router.back()}
        className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer text-gray-600"
        aria-label="Go back"
      >
        <IoArrowBack size={20} />
      </button>

      {/* Avatar */}
      <div className="w-11 h-11 rounded-full bg-green-100 shrink-0 flex items-center justify-center">
        <MdSupportAgent size={24} className="text-green-600" />
      </div>

      {/* Title + status */}
      <div className="flex flex-col flex-1 min-w-0">
        <p className="text-base font-semibold text-gray-900 leading-tight">
          Service Link AI Support
        </p>
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full shrink-0 ${humanActive ? "bg-orange-400" : "bg-green-500"}`} />
          <span className={`text-xs font-medium ${humanActive ? "text-orange-500" : "text-green-500"}`}>
            {humanActive ? "Human Support Active" : "Online"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AiSupportHeader;
