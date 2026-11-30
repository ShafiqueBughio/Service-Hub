
import React from "react";
import { MdDownload } from "react-icons/md";
import { FaFilePdf, FaFileAlt } from "react-icons/fa";
import PersonInfoCard from "./PersonInfoCard";

const MyBidDetails = ({ bid, contractor,verification,handleProfileClick}) => {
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
      <PersonInfoCard
      status={bid?.status}
      firstName = {contractor?.first_name?.trim() || ""}
      lastName = {contractor?.last_name?.trim() || ""}
      contractor={contractor}
      verification ={verification}
      handleProfileClick={handleProfileClick}
      />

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

      {
        bid?.notes && (
           <div className="flex flex-col gap-1">
        <h4 className="text-sm font-bold text-gray-900">
          Notes
        </h4>
        <p className="text-sm text-gray-500">
          {bid?.notes}
        </p>
      </div>
        )
      }
     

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
