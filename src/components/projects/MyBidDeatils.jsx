
import React from "react";
import { MdDownload } from "react-icons/md";
import { FaFilePdf, FaFileAlt } from "react-icons/fa";
import { RiVerifiedBadgeFill } from "react-icons/ri"
import {MdChat } from 'react-icons/md';

const MyBidDetails = ({ bid, contractor,verification,mode,onChat}) => {
  const firstName = contractor?.first_name?.trim() || "";
  const lastName = contractor?.last_name?.trim() || "";
  const fullName = `${firstName} ${lastName}`.trim() || "Contractor";

  const documents = (bid?.proposal_documents || [])
    .map((doc) => {
      const url = typeof doc === "string" ? doc : doc?.url;

      return {
        url,
        name: decodeURIComponent(
          url?.split("/").pop()?.split("?")[0] || "Document"
        ),
      };
    })
    .filter((doc) => doc.url);

  const handleDownloadAll = () => {
    documents.forEach((doc, index) => {
      setTimeout(() => {
        const link = document.createElement("a");
        link.href = doc.url;
        link.download = doc.name;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, index * 500);
    });
  };

  const handleDownload = (doc) => {
    const link = document.createElement("a");
    link.href = doc.url;
    link.download = doc.name;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.click();
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Contractor Details */}
      <div className="flex items-center justify-between pr-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Avatar  */}
          <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-200 shrink-0">
            {contractor?.profile_picture ? (
              <img
                src={contractor.profile_picture}
                alt={fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-semibold text-gray-600">
                {firstName.charAt(0).toUpperCase() || "?"}
              </div>
            )}
          </div>

          <div className="flex gap-4 justify-center items-center">
          <div className="flex flex-col gap-0 min-w-0">
            <div className="flex gap-2 justify-start items-center">
            <p className="text-sm font-semibold text-gray-800 truncate">
              {fullName}
            </p>
                       {
               verification === "VERIFIED" && (
                            <RiVerifiedBadgeFill size={16} className='text-green-500'/>
                          )
            }
            </div>
            <p className="text-xs text-gray-500">
              {contractor?.address}
            </p>
          </div>
          {
            mode === "action" && (
              <button type="button"
              onClick={onChat}
              className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center text-white hover:bg-gray-700 transition-colors cursor-pointer"
            aria-label="Chat">
             <MdChat size={16} />
            </button>
            )
          }
          </div>
        </div>

        {
            mode !== "action" && (
        <span className="text-sm font-medium bg-gray-200 px-3 py-1 rounded-md text-gray-700 capitalize">
          {(bid?.status || "PENDING").toLowerCase().replaceAll("_", " ")}
        </span>
            )
        }
      </div>

      {/* Quote Price */}
      <div className="flex flex-col gap-1">
        <h4 className="text-sm font-bold text-gray-900">
          Project Quote (price)
        </h4>
        <p className="text-base text-gray-500">
          ${Number(bid?.quote_price || 0).toLocaleString()}
        </p>
      </div>

      {/* Timeline */}
      <div className="flex flex-col gap-1">
        <h4 className="text-sm font-bold text-gray-900">
          Timeline Estimate
        </h4>
        <p className="text-base text-gray-500">
          {bid?.timeline_estimate || "Not specified"}
        </p>
      </div>

      {/* Proposal Documents */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-bold text-gray-900">
            Project Proposal
          </h4>

          {documents.length > 0 && (
            <button
              type="button"
              onClick={handleDownloadAll}
              className="flex items-center gap-1 text-sm font-medium text-primary bg-white px-2.5 py-1.5 rounded-md hover:bg-blue-50"
            >
              <MdDownload size={14} />
              Download All
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {documents.map((doc, index) => {
            const isPdf = doc.name.toLowerCase().endsWith(".pdf");

            return (
              <div
                key={index}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {isPdf ? (
                    <FaFilePdf className="text-red-500 text-xl shrink-0" />
                  ) : (
                    <FaFileAlt className="text-gray-500 text-xl shrink-0" />
                  )}

                  <span className="text-xs text-gray-600 truncate">
                    {doc.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleDownload(doc)}
                  className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-primary hover:bg-blue-100 shrink-0"
                  title="Download"
                >
                  <MdDownload size={15} />
                </button>
              </div>
            );
          })}

          {documents.length === 0 && (
            <p className="text-xs text-gray-400">
              No proposal documents uploaded.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyBidDetails;
