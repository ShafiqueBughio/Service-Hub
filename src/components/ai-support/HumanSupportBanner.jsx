import React from "react";
import { MdAdminPanelSettings } from "react-icons/md";

/**
 * Banner shown when human_support_active = true.
 * Informs the user that an admin will respond.
 */
const HumanSupportBanner = ({ ticket }) => (
  <div className="mx-4 my-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 flex items-start gap-3">
    <div className="w-9 h-9 rounded-full bg-orange-100 shrink-0 flex items-center justify-center mt-0.5">
      <MdAdminPanelSettings size={20} className="text-orange-500" />
    </div>
    <div className="flex flex-col gap-0.5">
      <p className="text-sm font-semibold text-orange-700">
        Forwarded to Human Support
      </p>
      <p className="text-xs text-orange-600 leading-relaxed">
        Your request has been escalated to our support team. An Admin will
        respond shortly. You can still send messages below.
      </p>
      {ticket?.ticket_number && (
        <p className="text-[11px] text-orange-500 font-medium mt-1">
          Ticket #{ticket.ticket_number}
        </p>
      )}
    </div>
  </div>
);

export default HumanSupportBanner;
