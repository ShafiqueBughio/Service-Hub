"use client";
import React, { Suspense, lazy } from "react";
import { MdClose, MdAttachFile, MdImage, MdAccessTime } from "react-icons/md";
import { HiOutlineCurrencyDollar } from "react-icons/hi2";
import { FaUser } from "react-icons/fa";
import { RiVerifiedBadgeFill } from "react-icons/ri";
import Button from "@/components/ui/Button";

const ServiceAreasDisplayMap = lazy(() =>
  import("@/components/ui/ServiceAreasDisplayMap")
);

/**
 * ServiceRequestModal
 * Shows an invited (service-request) job's details to the contractor,
 * with Accept and Reject buttons at the bottom.
 *
 * @param {object}   job       — the pending service-request job object
 * @param {Function} onClose
 * @param {Function} onAccept  — called when contractor taps Accept
 * @param {Function} onReject  — called when contractor taps Reject
 */
const ServiceRequestModal = ({ job, onClose, onAccept, onReject }) => {
  if (!job) return null;

  const userDetails = job?.user?.user_details ?? {};
  const userName =
    [userDetails.first_name, userDetails.last_name].filter(Boolean).join(" ") ||
    "Client";
  const userAvatar = userDetails.profile_picture;

  const attachments = Array.isArray(job.attachments)
    ? job.attachments
    : (() => {
        try { return JSON.parse(job.attachments || "[]"); }
        catch { return []; }
      })();

  const docAttachments  = attachments.filter((a) => a.type !== "image");
  const photoAttachments = attachments.filter((a) => a.type === "image");

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 px-4">
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden">

        {/* ── Header ── */}
        <div className="flex items-center justify-center px-5 pt-5 pb-4 border-b border-gray-100 shrink-0 relative">
          <h2 className="text-base font-bold text-gray-900">Service Request</h2>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer"
          >
            <MdClose size={20} className="text-gray-500" />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">

          {/* Client info */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Client</p>
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 shrink-0 flex items-center justify-center">
                {userAvatar
                  ? <img src={userAvatar} alt={userName} className="w-full h-full object-cover" />
                  : <FaUser size={18} className="text-gray-400" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{userName}</p>
                {userDetails.contact_phone && (
                  <p className="text-xs text-gray-500 truncate">{userDetails.contact_phone}</p>
                )}
              </div>
            </div>
          </div>

          {/* Job title & description */}
          <div className="flex flex-col gap-1.5">
            <h3 className="text-base font-bold text-gray-900">{job.title}</h3>
            {job.description && (
              <p className="text-sm text-gray-500 leading-relaxed">{job.description}</p>
            )}
          </div>

          {/* Budget */}
          {(job.min_budget != null || job.max_budget != null) && (
            <div className="flex items-center gap-2.5">
              <HiOutlineCurrencyDollar size={18} className="text-primary shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Budget</p>
                <p className="text-sm font-semibold text-gray-800">
                  ${(job.min_budget ?? 0).toLocaleString()} — ${(job.max_budget ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {/* Timeline */}
          {job.timeline && (
            <div className="flex items-center gap-2.5">
              <MdAccessTime size={18} className="text-primary shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Timeline</p>
                <p className="text-sm font-semibold text-gray-800">{job.timeline}</p>
              </div>
            </div>
          )}

          {/* Documents */}
          {docAttachments.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Project Attached Files</p>
              {docAttachments.map((file, idx) => (
                <a
                  key={idx}
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-2.5 hover:bg-gray-100 transition-colors"
                >
                  <MdAttachFile size={18} className="text-primary shrink-0" />
                  <span className="text-sm text-gray-700 truncate">
                    {file.url?.split("/").pop() ?? `File ${idx + 1}`}
                  </span>
                </a>
              ))}
            </div>
          )}

          {/* Photos */}
          {photoAttachments.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Project Photos</p>
              <div className="grid grid-cols-2 gap-2">
                {photoAttachments.map((photo, idx) => (
                  <a
                    key={idx}
                    href={photo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={photo.url}
                      alt={`Photo ${idx + 1}`}
                      className="w-full aspect-video object-cover rounded-xl border border-gray-200 hover:opacity-80 transition-opacity"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Location map */}
          {job.location && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Location</p>
              <Suspense
                fallback={<div className="w-full h-40 rounded-xl bg-gray-100 animate-pulse" />}
              >
                <ServiceAreasDisplayMap
                  location={job.location.loc}
                  lat={job.location.latitude}
                  lng={job.location.longitude}
                />
              </Suspense>
            </div>
          )}

        </div>

        {/* ── Footer: Accept / Reject ── */}
        <div className="px-5 pb-5 pt-3 border-t border-gray-100 shrink-0 flex gap-3">
          <button
            type="button"
            onClick={onReject}
            className="flex-1 py-3 rounded-2xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="flex-1 py-3 rounded-2xl text-white text-sm font-semibold bg-primary-gradient hover:opacity-90 transition-opacity cursor-pointer"
          >
            Accept
          </button>
        </div>

      </div>
    </div>
  );
};

export default ServiceRequestModal;
