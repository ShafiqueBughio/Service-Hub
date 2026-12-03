
"use client";

import React, { useEffect, useState, lazy, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

import { FaEdit } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";

import {
  AcceptBid,
  createJob,
  deleteJobById,
  editJobById,
  getAllBids,
  getJobById,
  giveReview,
  markBidAsCompleted,
  placeBid,
  rejectBid,
} from "@/lib/api/dashboard";

import useAuthStore from "@/lib/store/store";
import useTokenStore from "@/lib/store/tokenStore";
import { connectSocket } from "@/lib/socket/socketService";

import PageHeader from "@/components/general/PageHeader";
import Button from "@/components/ui/Button";
import ConfirmationModal from "@/components/general/ConfirmationModal";
import CreateJobModal from "@/components/Job/CreateJobModal";

import JobStatCard from "@/components/projects/JobStatCard";
import JobAttachmentRow from "@/components/projects/JobAttachmentRow";
import BidderRow from "@/components/projects/BidderRow";
import MyBid from "@/components/projects/MyBid";

import PlaceYourBidModal from "@/components/dashboard/bids/PlaceYourBidModa";
import BidActionModal from "@/components/dashboard/bids/BidActionModal";
import RejectReasonModal from "@/components/dashboard/bids/RejectReasonModal";
import AcceptBidModal from "@/components/dashboard/bids/AcceptBidModal";
import PersonInfoCard from "@/components/projects/PersonInfoCard";
import ReviewModal from "@/components/rating/reviewModal";

const ServiceAreasDisplayMap = lazy(() =>
  import("@/components/ui/ServiceAreasDisplayMap")
);

// ─── Helpers ─────────────────────────────────────────────

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    : "—";

const expireLabel = (days, createdAt) => {
  if (!days || !createdAt) return "—";

  const expirationDate = new Date(createdAt).getTime() + days * 86400000;
  const remainingDays = Math.ceil(
    (expirationDate - Date.now()) / 86400000
  );

  if (remainingDays <= 0) return "Expired";
  return remainingDays === 1 ? "1 Day" : `${remainingDays} Days`;
};

const jobStatus = (job) => {
  if (job?.is_cancelled) return "Cancelled";
  if (job?.is_completed) return "Completed";
  if (job?.accepted_bid_id) return "Active";

  return "Pending";
};

// ─── Reusable Components ──────────────────────────────────

const Section = ({ title, children, action }) => (
  <div className="flex flex-col gap-3">
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-bold text-gray-900">{title}</h3>
      {action}
    </div>

    {children}
  </div>
);

const StatusBadge = ({ label }) => (
  <span className="px-3 py-1 rounded-full border border-gray-200 text-xs font-medium text-gray-600 bg-white">
    {label}
  </span>
);

const JobTypeBadge = ({ type }) => {
  const isLive = type === "LIVE";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
        ${isLive ? "bg-red-50 text-red-500" : "bg-primary/10 text-primary"}`}
    >
      <span
        className={`w-2 h-2 rounded-full ${isLive ? "bg-red-500" : "bg-primary"
          }`}
      />
      {isLive ? "Live Auction" : "Regular Bidding"}
    </span>
  );
};

// ─── Job Detail Page ──────────────────────────────────────

const Page = () => {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  const { id } = useParams();
  const router = useRouter();

  // ─── Global State ──────────────────────────────────────

  const { role, isRoleLoading } = useAuthStore();

  const isContractor = role === "CONTRACTOR";

  // ─── Local State ───────────────────────────────────────

  const [job, setJob] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  const [projectPhotos, setProjectPhotos] = useState([]);

  const [openConfirmModal, setOpenConfirmModal] = useState(false);
  const [editJobModal, setEditJobModal] = useState(false);
  const [placeBidModal, setPlaceBidModal] = useState(false);

  const [bidActionModal, setBidActionModal] = useState(null);
  const [rejectBidModal, setRejectBidModal] = useState(null);
  const [acceptBidModal, setAcceptBidModal] = useState(null);

  const [requestServiceModal, setRequestServiceModal] = useState(false);
  const [reviewModal, setReviewModal] = useState(false);


  const isPendingBid = job?.my_bid?.status === "PENDING";

  // ─── Fetch Job Details ─────────────────────────────────

  const fetchJobDetails = async () => {
    try {
      const res = await getJobById(id);

      if (res?.status?.success) {
        console.log(job, "JOB");

        setJob(res.data);

        const attachments = Array.isArray(res.data.attachments)
          ? res.data.attachments
          : JSON.parse(res.data.attachments || "[]");

        const photos = attachments.filter(
          (item) => item.type === "image"
        );

        setProjectPhotos(photos);

        console.log("Job", res?.data);
      } else {
        toast.error(res?.message || "Failed to load job");
      }
    } catch (err) {
      const msg = err?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Failed to load job"
      );
    } finally {
      setLoading(false);
    }
  };

  // ─── Fetch All Bids ────────────────────────────────────

  const fetchAllBidsForJob = async () => {
    try {
      const res = await getAllBids(id);

      if (res?.status?.success) {
        setBids(res?.data?.bids || []);
        console.log(res?.data?.bids, "Total Bids");
      } else {
        toast.error(res?.message || "Failed to load Bids");
      }
    } catch (err) {
      const msg = err?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Failed to load Bids"
      );
    }
  };

  // ─── Initial Data Fetch ────────────────────────────────

  useEffect(() => {
    if (!id || isRoleLoading) return;

    fetchJobDetails();

    if (role === "USER") {
      fetchAllBidsForJob();
    } else {
      setBids([]);
    }
  }, [id, role, isRoleLoading]);

  // ─── Real-time Bidding Requests (LIVE auction jobs only) ─
  // Regular bidding jobs: refresh-based flow unchanged (as requested)

  const accessToken = useTokenStore((state) => state.accessToken);

  useEffect(() => {
    // Only user (job owner) + LIVE auction jobs get real-time bid updates
    if (!id || !accessToken || role !== "USER") return;
    if (!job || job.job_type !== "LIVE") return;

    const socket = connectSocket(accessToken);

    // Join job room so server pushes bid_received / auction_ended events
    socket.emit("join_job_room", { jobId: id });

    const upsertBid = (newBid) => {
      setBids((prev) => {
        const idx = prev.findIndex(
          (b) => b.contractor_id === newBid.contractor_id
        );
        if (idx !== -1) {
          const updated = [...prev];
          updated[idx] = newBid;
          return updated;
        }
        return [...prev, newBid];
      });
    };

    const handleBidReceived = (newBid) => {
      if (newBid?.job_id !== id) return;
      upsertBid(newBid);
    };

    const handleBidRejected = ({ contractor_id }) => {
      setBids((prev) => prev.filter((b) => b.contractor_id !== contractor_id));
    };

    const handleAuctionEnded = () => {
      fetchAllBidsForJob();
      fetchJobDetails();
    };

    socket.on("bid_received", handleBidReceived);
    socket.on("bid_rejected", handleBidRejected);
    socket.on("auction_ended", handleAuctionEnded);

    return () => {
      socket.off("bid_received", handleBidReceived);
      socket.off("bid_rejected", handleBidRejected);
      socket.off("auction_ended", handleAuctionEnded);
    };
  }, [id, accessToken, role, job?.job_type, job?.status]);

  // ─── Loading & Not Found ───────────────────────────────

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-400 text-sm">Project not found.</p>
      </div>
    );
  }

  // ─── Parse Job Data ───────────────────────────────────

  const attachments = Array.isArray(job.attachments)
    ? job.attachments
    : (() => {
      try {
        return JSON.parse(job.attachments || "[]");
      } catch {
        return [];
      }
    })();

  const preferences = Array.isArray(job.provider_preferences)
    ? job.provider_preferences
    : (() => {
      try {
        return JSON.parse(job.provider_preferences || "[]");
      } catch {
        return [];
      }
    })();

  const status = jobStatus(job);
  const bidCount = job._count?.bids ?? 0;
  const expire = expireLabel(job.expire_days, job.created_at);
  const createdDate = formatDate(job.created_at);

  // ─── Attachments ───────────────────────────────────────

  const photoAttachments = projectPhotos;
  const docAttachments = attachments.filter(
    (attachment) => attachment.type !== "image"
  );

  // ─── Delete Job ───────────────────────────────────────

  const handleDeleteJob = async () => {
    try {
      const res = await deleteJobById(id);

      if (res?.status?.success) {
        toast.success(res?.message);
        setOpenConfirmModal(false);
        router.push("/dashboard/projects");
      } else {
        toast.error(res?.message || "Failed to delete job");
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Failed to delete the job"
      );
    }
  };

  // ─── Edit Job ─────────────────────────────────────────

  const handleEditJob = async (data) => {
    try {
      const payload = {
        job_type: data.job_type,
        title: data.title,
        description: data.description,
        expire_days: Number(data.expire_days),
        min_budget: Number(data.min_budget),
        max_budget: Number(data.max_budget),
        timeline: data.timeline || null,
        location: data.location || null,
        provider_preferences: data.provider_preferences ?? [],
        // Pass raw attachment items — buildJobFormData separates Files from existing URLs
        attachments: data.attachments ?? [],
      };

      const res = await editJobById(id, payload);

      if (res?.status?.success) {
        setJob(res?.data);

        const updatedAttachments = Array.isArray(res.data.attachments)
          ? res.data.attachments
          : JSON.parse(res.data.attachments || "[]");

        setProjectPhotos(
          updatedAttachments.filter((item) => item.type === "image")
        );

        toast.success("Changes Saved successfully!");
        setEditJobModal(false);
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Something went wrong"
      );
    }
  };

  // ─── Place / Update Bid ────────────────────────────────

  const handlePlaceBid = async (data) => {
    try {
      const payload = {
        quote_price: data?.quote_price,
        timeline_estimate: data?.timeline_estimate,
        notes: data?.notes,
        proposal_documents: data?.proposal_documents ?? [],
      };

      const res = await placeBid(id, payload);

      if (res?.status?.success) {
        toast.success(res?.message || "Bid Placed Successfully!");

        setJob((prev) => ({
          ...prev,
          my_bid: res.data,
        }));

        setPlaceBidModal(false);
      } else {
        toast.error(res?.message || "Failed to Place Bid!");
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Something went wrong"
      );
    }
  };

  // ─── Reject Bid ───────────────────────────────────────

  const handleRejectBid = async (data) => {
    try {
      const res = await rejectBid(data.job_id, data.bid_id, {
        reason: data?.reason,
      });

      if (res?.status?.success) {
        console.log(res);

        setRejectBidModal(null);
        fetchAllBidsForJob();
      } else {
        toast.error(res?.message || "Failed to reject bid!");
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Something went wrong"
      );
    }
  };

  // ─── Accept Bid ───────────────────────────────────────

  const handleAcceptBid = async (data) => {
    try {
      console.log(data);

      const res = await AcceptBid(data.job_id, data.bid_id, { "final_quote_price": data?.payload?.final_quote_price, "final_timeline_estimate": data?.payload?.final_timeline_estimate });

      if (res?.status?.success) {
        console.log(res);
        setAcceptBidModal(null);
        router.push("/dashboard/projects?tab=active")
      } else {
        toast.error(res?.message || "Failed to Accept bid!");
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Something went wrong"
      );
    }
  };

  const handleMarkAsCompleted = async (job_id) => {
    try {
      const res = await markBidAsCompleted(job_id);
      if (res?.status?.success) {
        router.push(`/dashboard/projects/${job_id}?tab=user-completed`)
        fetchJobDetails();
      } else {
        toast.error(res?.message || "Failed to Mark as completed!");
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Something went wrong"
      );
    }
  }

  //Handle request service modal 
  const handleRequestService = async (data) => {
    try {
      const payload = {
        title: data.title,
        description: data.description,
        expire_days: data.expire_days,
        min_budget: Number(data.min_budget),
        max_budget: Number(data.max_budget),

        ...(data.timeline && {
          timeline: data.timeline,
        }),

        ...(data.location && {
          location: data.location,
        }),

        attachments: data.attachments ?? [],
        ...(job?.is_completed && {
          invited_contractor_id: job?.accepted_bid?.contractor_id,
        }),
      };

      const res = await createJob(payload);

      if (res?.status?.success) {
        toast.success(res?.message);
        setRequestServiceModal(false);
        router.push(`/dashboard/projects?tab=completed`)
      } else {
        toast.error(res?.message || "Failed to create requeest service");
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Something went wrong"
      );
    }
  };

  //Handle give reviews
  const handleGiveReviews = async (data) => {
    try {
      const payload = {
        rating: data.rating,
        review_text: data.review_text,
      };

      const res = await giveReview(payload, job?.id);

      if (res?.status?.success) {
        toast.success(res?.message);
        setReviewModal(false);
        router.push(`/dashboard/projects?tab=completed`)
      } else {
        toast.error(res?.message || "Failed to create requeest service");
      }
    } catch (error) {
      const msg = error?.response?.data?.message;

      toast.error(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg || "Something went wrong"
      );
    }
  };

  // ─── Main UI ──────────────────────────────────────────

  return (
    <div className="h-full flex flex-col">

      {/* Header */}
      <div className="mb-4">
        <PageHeader title={"Project Detail"} />
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-6 pb-6">

        {
          !isContractor && (tab === 'user-active' || tab === 'user-completed') && (
            <div className="w-full flex-col gap-2">
              <p className="text-base font-semibold">Contractor</p>
              <div className="w-full bg-white rounded-md p-4">
                <PersonInfoCard
                  showStatus={false}
                  verification={job?.accepted_bid?.contractor?.identity_verification?.verification_status}
                  contractor={job?.accepted_bid?.contractor?.user_details}
                  showChat={true}
                  onChat={() => router.push(`/dashboard/chat`)}
                  handleProfileClick={() => router.push(`/dashboard/profile/${job?.accepted_bid?.contractor?.id}`)}
                />
              </div>
            </div>
          )
        }

        {
          isContractor && (
            <div className="w-full flex-col gap-2">
              <p className="text-base font-semibold">Posted By</p>
              <div className="w-full bg-white rounded-md p-4">
                <PersonInfoCard
                  showStatus={true}
                  // verification={job?.accepted_bid?.contractor?.identity_verification?.verification_status}
                  contractor={job?.user?.user_details}
                // onChat={()=>router.push(`/dashboard/chat`)}
                />
              </div>
            </div>
          )
        }

        {/* Status Badges & Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Status Badges */}
          <div className="flex items-center gap-2 flex-wrap order-2 md:order-1">
            {!isContractor && (
              <>
                <StatusBadge label={status} />
                <StatusBadge label={`#ProjectId ${id.slice(0, 8).toUpperCase()}`} />
              </>
            )}

            <JobTypeBadge type={job.job_type} />
          </div>

          {/* Action Buttons */}
          {!isContractor && tab === "user-pending" && (
            <div className="w-full flex justify-end items-center gap-4 pr-4 order-1 md:order-2">
              <button
                onClick={() => setEditJobModal(true)}
                className="px-3 py-2 bg-primary-gradient text-white cursor-pointer rounded-md flex gap-2 items-center hover:shadow-md"
              >
                <FaEdit size={16} />
                <span className="text-sm">Edit Job</span>
              </button>

              <button
                onClick={() => setOpenConfirmModal(true)}
                className="px-3 py-2 bg-red-600 text-white cursor-pointer rounded-md flex gap-2 items-center hover:shadow-lg"
              >
                <RiDeleteBinLine size={16} />
                <span className="text-sm">Delete Job</span>
              </button>
            </div>
          )}
        </div>

        {/* Title & Description */}
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-bold text-gray-900">{job.title}</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            {job.description || "—"}
          </p>
        </div>

        {/* Stats */}
        <div className="flex gap-3">
          <JobStatCard value={createdDate} label="Jobs Created" />
          <JobStatCard
            value={String(bidCount).padStart(2, "0")}
            label="Bids Requests"
          />
          <JobStatCard value={expire} label="Expired in" />
        </div>

        {/* Budget */}
        {(job.min_budget != null || job.max_budget != null) && (
          <Section title="Budget">
            <p className="text-sm text-gray-600">
              ${(job.min_budget ?? 0).toLocaleString()} — $
              {(job.max_budget ?? 0).toLocaleString()}
            </p>
          </Section>
        )}
        {/* Project decided cost  */}
        {((tab === 'user-active' || tab === 'user-completed') && job.accepted_bid?.quote_price != null) && (
          <Section title="Project Decided Cost">
            <p className="text-sm text-gray-600">
              {(job.accepted_bid.quote_price ?? 0).toLocaleString()}
            </p>
          </Section>
        )}

        {/* Timeline */}
        {job.timeline && (
          <Section title="Timeline">
            <p className="text-sm text-gray-600">{job.timeline}</p>
          </Section>
        )}

        {/* Decided Timeline  */}
        {tab === 'user-active' && job.accepted_bid.timeline_estimate && (
          <Section title="Decided Timeline">
            <p className="text-sm text-gray-600">{job.accepted_bid.timeline_estimate}</p>
          </Section>
        )}

        {/* Project Documents */}
        {docAttachments.length > 0 && (
          <Section
            title="Project Attached Files"
            action={
              <a
                href={docAttachments[0]?.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-primary border border-primary/30 px-3 py-1.5 rounded-full hover:bg-primary/5 transition-colors"
              >
                ↓ Download All
              </a>
            }
          >
            <div className="flex flex-col gap-2">
              {docAttachments.map((attachment, index) => (
                <JobAttachmentRow
                  key={index}
                  attachment={attachment}
                  index={index}
                />
              ))}
            </div>
          </Section>
        )}

        {/* Project Photos */}
        {photoAttachments.length > 0 && (
          <Section title="Project Photos">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {photoAttachments.map((attachment, index) => (
                <a
                  key={attachment.url || index}
                  href={attachment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={attachment.url}
                    alt={`Project photo ${index + 1}`}
                    className="w-full aspect-video object-cover rounded-xl border border-gray-200 hover:opacity-80 transition-opacity"
                  />
                </a>
              ))}
            </div>
          </Section>
        )}

        {/* Provider Preferences */}
        {preferences.length > 0 && (
          <Section title="Service Provider Preferences">
            <div className="flex flex-wrap gap-2">
              {preferences.map((preference, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded-full"
                >
                  {preference}
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* Location */}
        {job.location && (
          <Section title="Location">
            <Suspense
              fallback={
                <div className="w-full h-52 rounded-xl bg-gray-100 animate-pulse" />
              }
            >
              <ServiceAreasDisplayMap
                location={job.location.loc}
                lat={job.location.latitude}
                lng={job.location.longitude}
              />
            </Suspense>
          </Section>
        )}

        {/* Bidding Requests */}
        {!isContractor && tab === "user-pending" && (
          <Section title="Bidding Requests">
            {bids?.filter((bid) => bid.status === "PENDING").length > 0 ? (
              <div className="flex flex-col gap-3">
                {bids
                  ?.filter((bid) => bid.status === "PENDING")
                  .map((bid) => (
                    <BidderRow
                      key={bid.id}
                      bid={bid}
                      onBidClick={() => setBidActionModal(bid)}
                      onAccept={() => setAcceptBidModal(bid)}
                      onReject={() => setRejectBidModal(bid)}
                      onChat={() => router.push("/dashboard/chat")}
                    />
                  ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                No pending bidding requests.
              </p>
            )}
          </Section>
        )}

        {/* Contractor Bid Details */}
        {isContractor && isPendingBid && (
          <>
            <Section title="My Bid" />

            <MyBid
              bid={job?.my_bid}
              contractor={job?.my_bid?.contractor?.user_details}
            />
          </>
        )}
      </div>

      {/* Place Bid Button */}
      {isContractor && (job?.job_type === 'LIVE' || !isPendingBid) && (
        <Button
          text={
            job?.job_type === 'LIVE'
              ? isPendingBid
                ? "Make New Offer"
                : "Start Live Auction"
              : "Place Your Bid"
          }
          className={"hover:bg-shadow"}
          handleSubmit={() => {
            if (job?.job_type === 'LIVE') {
              router.push(`/dashboard/projects/live-auction/${id}`);
            } else {
              setPlaceBidModal(true);
            }
          }}
        />
      )}

      {!isContractor && tab === "user-active" && (
        <Button
          text={"Mark as Completed"}
          handleSubmit={() => handleMarkAsCompleted(job?.id)}
          disabled={job?.is_completed}
        />
      )}

      {!isContractor && tab === "user-completed" && (
        <div className="w-full flex gap-2">
          <Button
            text={"Request Service"}
            className={`!bg-none !bg-gray-500`}
            handleSubmit={() => setRequestServiceModal(true)}
          />
          {
            !job?.review && (
              <Button
                text={"Give Review"}
                handleSubmit={() => setReviewModal(true)}
              />
            )
          }
        </div>
      )}

      {/* ─── Modals ─────────────────────────────────────── */}

      {/* Delete Confirmation Modal */}
      {openConfirmModal && (
        <ConfirmationModal
          isOpen={openConfirmModal}
          icon={<RiDeleteBinLine size={40} />}
          onClose={() => setOpenConfirmModal(false)}
          onConfirm={handleDeleteJob}
          cancelText="No, I don't"
          confirmText="Yes, Sure"
          title="Delete Job"
          description="Are you sure you want to delete this job?"
        />
      )}

      {/* Edit Job Modal */}
      {editJobModal && (
        <CreateJobModal
          data={{
            ...job,
            provider_preferences: preferences,
          }}
          projectPhotos={projectPhotos}
          setProjectPhotos={setProjectPhotos}
          mode="edit"
          onClose={() => setEditJobModal(false)}
          onSubmit={handleEditJob}
        />
      )}

      {/* Place / Update Bid Modal */}
      {isContractor && placeBidModal && (
        <PlaceYourBidModal
          onClose={() => setPlaceBidModal(false)}
          data={isPendingBid ? job?.my_bid : null}
          onSubmit={handlePlaceBid}
        />
      )}

      {/* Bid Action Modal */}
      {bidActionModal !== null && (
        <BidActionModal
          bid={bidActionModal}
          onClose={() => setBidActionModal(null)}
          onReject={(bid) => {
            setBidActionModal(null);
            setRejectBidModal(bid);
          }}
          onAccept={(bid) => {
            setBidActionModal(null);
            setAcceptBidModal(bid);
          }}
        />
      )}

      {/* Reject Reason Modal */}
      {rejectBidModal !== null && (
        <RejectReasonModal
          bid={rejectBidModal}
          onClose={() => setRejectBidModal(null)}
          onSubmit={handleRejectBid}
        />
      )}
      {/* Accept Bid Modal  */}
      {
        acceptBidModal !== null && (
          <AcceptBidModal
            onClose={() => { setAcceptBidModal(null) }}
            bid={acceptBidModal}
            onConfirm={handleAcceptBid}
          />
        )
      }

      {/* Request Service Modal  */}
      {
        !isContractor && requestServiceModal && (
          <CreateJobModal
            mode="request"
            onClose={() => setRequestServiceModal(false)}
            onSubmit={handleRequestService}
          />
        )
      }

      {
        !isContractor && reviewModal && (
          <ReviewModal
            onClose={() => setReviewModal(false)}
            onSubmit={handleGiveReviews}
            contractor={job?.accepted_bid?.contractor}
          />
        )
      }
    </div>
  );
};

export default Page;
