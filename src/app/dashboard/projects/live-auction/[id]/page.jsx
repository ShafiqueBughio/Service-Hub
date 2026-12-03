"use client"
import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';

import { getJobById, placeBid } from '@/lib/api/dashboard';
import { connectSocket } from '@/lib/socket/socketService';
import useTokenStore from '@/lib/store/tokenStore';
import useAuthStore from '@/lib/store/store';
import useProfileStore from '@/lib/store/profileStore';
import ModalStateStore from '@/lib/store/ModalStateStore';

import PageHeader from '@/components/general/PageHeader';
import JobStatCard from '@/components/projects/JobStatCard';
import { FaUser } from 'react-icons/fa';
import { MdVerifiedUser } from 'react-icons/md';
import PriceAdjuster from '@/components/ui/PriceAdjuster';
import CreditsPlanModal from '@/components/ui/CreditsPlanModal';
import SelectPaymentMethodModal from '@/components/ui/SelectPaymentMethodModal';
import PlaceYourBidModal from '@/components/dashboard/bids/PlaceYourBidModa';
import AddNewCardModal from '@/components/ui/AddNewCardModal';
import { relativeTime, isUpdatedBid } from '@/lib/relativeTime';

// ─── Socket event names (mirror backend job.event.js) ────────────────────────
const EVENTS = {
  JOIN_JOB_ROOM:    'join_job_room',
  ROOM_JOINED:      'room_joined',
  AUCTION_MEMBERS:  'auction_members',
  BID_RECEIVED:     'bid_received',
  BID_REJECTED:     'bid_rejected',
  AUCTION_ENDED:    'auction_ended',
};

// Sort bids: own bid pinned to top (live auction), accepted bid pinned to top (ended),
// rest by lowest price below
const sortBids = (list, ownId, acceptedId) => {
  const pending = list.filter((b) => b.status === 'PENDING');
  return pending.sort((a, b) => {
    // Ended auction: accepted contractor's bid first
    if (acceptedId) {
      const aAcc = a.contractor_id === acceptedId ? 1 : 0;
      const bAcc = b.contractor_id === acceptedId ? 1 : 0;
      if (aAcc !== bAcc) return bAcc - aAcc;
    }
    const aOwn = ownId && a.contractor_id === ownId ? 1 : 0;
    const bOwn = ownId && b.contractor_id === ownId ? 1 : 0;
    if (aOwn !== bOwn) return bOwn - aOwn; // own bid first
    return Number(a.quote_price) - Number(b.quote_price); // then lowest price
  });
};

const INITIAL_METHODS = [
  { id: 'stripe',  label: 'Stripe',             icon: '💳', type: 'gateway' },
  { id: 'paypal',  label: 'PayPal',              icon: '🅿️', type: 'gateway' },
  { id: 'card-1',  label: '**** **** **** 4563', icon: '📱', type: 'card' },
  { id: 'card-2',  label: '**** **** **** 2568', icon: '💳', type: 'card' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

const expireLabel = (days, createdAt) => {
  if (!days || !createdAt) return '—';
  const rem = Math.ceil((new Date(createdAt).getTime() + days * 86400000 - Date.now()) / 86400000);
  if (rem <= 0) return 'Expired';
  return rem === 1 ? '1 Day' : `${rem} Days`;
};

// ─── Auction member row ───────────────────────────────────────────────────────
const AuctionMemberRow = ({ bid, isOwn, isAccepted, isLast }) => {
  const details  = bid?.contractor?.user_details ?? {};
  const name     = [details.first_name, details.last_name].filter(Boolean).join(' ') || 'Contractor';
  const location = details.location || details.address || '—';
  const avatar   = details.profile_picture;
  const updated  = isUpdatedBid(bid);

  // Below location: own updated bid → "Your Latest Offer"; others updated → "Updated X ago"; otherwise the bid's age
  const subLabel = isOwn
    ? (updated
        ? 'Your Latest Offer'
        : relativeTime(bid.created_at))
    : (updated
        ? `Updated ${relativeTime(bid.updated_at)}`
        : relativeTime(bid.created_at));

  return (
    <div className={`relative flex items-center gap-3 py-3 rounded-xl ${!isLast ? 'border-b border-gray-100' : ''}
      ${isAccepted ? 'bg-green-50 border-green-200' : ''}`}>
      {/* Accepted label — top right corner (for the winning contractor) */}
      {isAccepted && (
        <span className="absolute top-1.5 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500 text-white text-[10px] font-semibold shadow-sm">
          <MdVerifiedUser size={11} />
          {isOwn ? 'Your Bid Has Been Accepted' : 'Bid Accepted'}
        </span>
      )}

      {/* Avatar */}
      <div className="w-11 h-11 rounded-full overflow-hidden bg-gray-200 shrink-0 flex items-center justify-center">
        {avatar
          ? <img src={avatar} alt={name} className="w-full h-full object-cover" />
          : <FaUser size={18} className="text-gray-400" />
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
          {/* Verification Badge  */}
          {
            bid?.identity_verification?.verification_status !== 'VERIFIED' && (
              <MdVerifiedUser size={20} className="text-green-500 shrink-0" />
            )
          }
          {isOwn && !isAccepted && (
            <span className="text-xs text-primary font-medium">(Your Offer)</span>
          )}
        </div>
        <p className="text-xs text-gray-500 truncate">{location}</p>
        {/* Time / latest-offer label below location */}
        <p className={`text-[11px] font-medium ${isOwn || updated ? 'text-teal-600' : 'text-gray-400'}`}>
          {subLabel}
        </p>
      </div>

      {/* Price */}
      <p className={`text-sm font-semi-bold shrink-0 ${isAccepted ? 'text-green-700' : 'text-gray-900'}`}>
        ${Number(bid?.quote_price ?? 0).toLocaleString()}
      </p>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const Page = () => {
  const { id }         = useParams();
  const accessToken    = useTokenStore((state) => state.accessToken);
  const { role }       = useAuthStore();
  const isContractor   = role === 'CONTRACTOR';
  const currentUserId  = useProfileStore((state) => state.profile?.id);

  const {state,setState} = ModalStateStore();

  const [job,          setJob]          = useState(null);
  const [bids,         setBids]         = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [myBid,        setMyBid]        = useState(null);
  const [offerPrice,   setOfferPrice]   = useState(0);
  const [placing,      setPlacing]      = useState(false);
  const [auctionEnded, setAuctionEnded] = useState(false);
  const [acceptedContractorId, setAcceptedContractorId] = useState(null);
  const socketRef      = useRef(null);
  // Ref so socket callbacks (registered once) always read the latest accepted id
  const acceptedContractorIdRef = useRef(null);
  const setAcceptedContractor = (cid) => {
    acceptedContractorIdRef.current = cid;
    setAcceptedContractorId(cid);
  };

  // ── Modal flow state (first-time bid only) ─────────────────────────────────
  const [selectedPlan, setSelectedPlan] = useState(null);
    const [methods,   setMethods]   = useState(INITIAL_METHODS);
    const [selected,  setSelected]  = useState('stripe');

  const STEP = 100; // price increment/decrement step

  // ── Fetch job details via REST ──────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      try {
        const res = await getJobById(id);
        if (res?.status?.success) {
          setJob(res.data);
          setMyBid(res.data?.my_bid ?? null);
          // Job already closed = auction ended (bid accepted)
          if (res.data?.status && res.data.status !== 'OPEN') {
            setAuctionEnded(true);
            // Winning contractor — for accepted-bid row highlight
            const accId = res.data?.accepted_bid?.contractor_id
              ?? res.data?.my_bid?.contractor_id
              ?? null;
            if (accId) setAcceptedContractor(accId);
          }
          // Initialize offer price from existing bid or job's min_budget
          const initPrice = res.data?.my_bid?.quote_price ?? res.data?.min_budget ?? 0;
          setOfferPrice(Number(initPrice));
        } else {
          toast.error(res?.message || 'Failed to load job');
        }
      } catch (err) {
        const msg = err?.response?.data?.message;
        toast.error(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to load job');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  // ── Join socket room for live auction members ───────────────────────────────
  useEffect(() => {
    if (!id || !accessToken) return;

    const socket = connectSocket(accessToken);
    socketRef.current = socket;

    // Join the job room → backend sends AUCTION_MEMBERS
    socket.emit(EVENTS.JOIN_JOB_ROOM, { jobId: id });

    // Receive initial member list (only non-rejected bids shown in live auction)
    socket.on(EVENTS.AUCTION_MEMBERS, ({ bids: initialBids }) => {
      if (Array.isArray(initialBids)) {
        setBids(sortBids(initialBids, currentUserId, acceptedContractorIdRef.current));
      }
    });

    // Real-time: new bid placed OR existing bid updated (same contractor = one bid, own bid on top)
    socket.on(EVENTS.BID_RECEIVED, (newBid) => {
      setBids((prev) => {
        // Remove any non-pending or older version, then upsert by contractor
        const pending = prev.filter((b) => b.status === 'PENDING' && b.id !== newBid.id);
        const idx = pending.findIndex((b) => b.contractor_id === newBid.contractor_id);
        if (idx !== -1) pending[idx] = newBid;
        else pending.push(newBid);
        // Own bid on top, then lowest price
        return sortBids(pending, currentUserId, acceptedContractorIdRef.current);
      });
      // Update myBid if it's ours
      if (newBid.contractor_id === currentUserId) {
        setMyBid(newBid);
      }
    });

    // Real-time: bid rejected — remove from live auction + toast the affected contractor
    socket.on(EVENTS.BID_REJECTED, ({ contractor_id, reject_reason }) => {
      // Remove rejected contractor's bid from the list
      setBids((prev) => prev.filter((b) => b.contractor_id !== contractor_id));

      // If it's our own bid — clear myBid and show toast
      if (contractor_id === currentUserId) {
        setMyBid(null);
        toast.error(`Your bid was rejected${reject_reason ? ` — ${reject_reason}` : ''}`);
      }
    });

    // Real-time: live auction ended (bid accepted) — close bidding
    socket.on(EVENTS.AUCTION_ENDED, ({ accepted_contractor_id }) => {
      // Freeze the bidding UI for every contractor
      setAuctionEnded(true);

      // Track which contractor's bid was accepted (for row highlight + label)
      if (accepted_contractor_id) {
        setAcceptedContractor(accepted_contractor_id);
        // Re-sort: accepted bid goes to top
        setBids((prev) => sortBids(prev, currentUserId, accepted_contractor_id));
      }

      if (accepted_contractor_id === currentUserId) {
        toast.success('Congratulations! Your bid was accepted.');
      } else if (isContractor) {
        toast('This live auction has ended.');
      }
    });

    return () => {
      socket.off(EVENTS.AUCTION_MEMBERS);
      socket.off(EVENTS.BID_RECEIVED);
      socket.off(EVENTS.BID_REJECTED);
      socket.off(EVENTS.AUCTION_ENDED);
    };
  }, [id, accessToken, currentUserId, isContractor]);

  // ── Place / update offer ───────────────────────────────────────────────────
  // First-time bid (Place Your Bid modal): full details from modal values.
  // Existing bid (Make New Offer / PriceAdjuster): only quote_price changes,
  // all other details (timeline, notes, documents) stay as they were.
  const handlePlaceOffer = async (payload = {}) => {
    if (auctionEnded) { toast.error('This live auction has ended.'); return; }

    // From PlaceYourBidModal → full payload; from PriceAdjuster → only price
    const isFullPayload = payload.timeline_estimate !== undefined;

    const price = isFullPayload ? payload.quote_price : (payload.quote_price ?? offerPrice);
    if (!price || price <= 0) { toast.error('Enter a valid price'); return; }

    const bidPayload = isFullPayload
      ? {
          // First-time bid — sari details modal se
          quote_price: payload.quote_price,
          timeline_estimate: payload.timeline_estimate || '',
          notes: payload.notes || '',
          proposal_documents: payload.proposal_documents ?? [],
        }
      : {
          // Make New Offer — sirf price update, baqi details existing bid se
          quote_price: price,
          timeline_estimate: myBid?.timeline_estimate || '',
          notes: myBid?.notes || '',
          proposal_documents: myBid?.proposal_documents ?? [],
        };

    setPlacing(true);
    try {
      const res = await placeBid(id, bidPayload);
      if (res?.status?.success) {
        toast.success(myBid ? 'Offer updated!' : 'Bid placed!');
        setMyBid(res.data);
        setOfferPrice(Number(res.data?.quote_price ?? price));
      } else {
        toast.error(res?.message || 'Failed to place offer');
      }
    } catch (err) {
      const msg = err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg || 'Something went wrong');
    } finally {
      setPlacing(false);
    }
  };

  //Handle Add new Card
    const handleAddCard = (cardData) => {
    const newCard = {
      id:    `card-${Date.now()}`,
      label: `**** **** **** ${cardData.card_number.slice(-4)}`,
      icon:  '💳',
      type:  'card',
    };
    setMethods((prev) => [...prev, newCard]);
    setSelected(newCard.id);
    setState("PAYMENT");
  };

  // ── Loading ─────────────────────────────────────────────────────────────────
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
        <p className="text-gray-400 text-sm">Job not found.</p>
      </div>
    );
  }

  const expire      = expireLabel(job.expire_days, job.created_at);
  const createdDate = formatDate(job.created_at);
  const bidCount    = bids.length;

  return (
    <div className="h-full flex flex-col">

      {/* Header */}
      <div className="mb-4">
        <PageHeader title="Live Auction" />
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-5 pb-6">

        {/* ── Job summary card ── */}
        <div className="bg-gray-200 rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4">
          {/* Title + badge */}
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-base font-bold text-gray-900 flex-1 min-w-0 line-clamp-1">
              {job.title}
            </h2>
            {auctionEnded ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-500 shrink-0">
                <span className="w-2 h-2 rounded-full bg-gray-400" />
                Auction Ended
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-500 shrink-0">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                Live Auction
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">
            {job.description}
          </p>

          {/* Stats */}
          <div className="flex gap-3">
            <JobStatCard value={createdDate} label="Jobs Created" />
            <JobStatCard value={String(bidCount).padStart(2, '0')} label="Bids Requests" />
            <JobStatCard value={expire} label="Expired in" />
          </div>
        </div>

        {/* ── Auction Members ── */}
        <div className="flex flex-col gap-3">
          <h3 className="text-base font-bold text-gray-900">
            Auction Members{' '}
            <span className="text-sm font-normal text-gray-500">({bidCount})</span>
          </h3>

          {bids.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center justify-center">
              <p className="text-sm text-gray-400">No bids yet. Be the first!</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4">
              {bids.map((bid, idx) => (
                <AuctionMemberRow
                  key={bid.id ?? idx}
                  bid={bid}
                  isOwn={bid.contractor_id === currentUserId}
                  isAccepted={auctionEnded && bid.contractor_id === acceptedContractorId}
                  isLast={idx === bids.length - 1}
                />
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ── Contractor bottom section ── */}
      {isContractor && !auctionEnded && (
        <div className="flex flex-col gap-2 pt-2 shrink-0">
          {myBid ? (
            /* Has existing bid — show price adjuster + Make New Offer */
            <>
              <PriceAdjuster offerPrice={offerPrice} setOfferPrice={setOfferPrice} STEP={STEP} />
              <button
                type="button"
                disabled={placing || Number(offerPrice) === Number(myBid?.quote_price)}
                onClick={() => handlePlaceOffer()}
                className="w-full py-3.5 rounded-2xl font-semibold text-white text-sm bg-primary-gradient hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
              >
                {placing ? 'Updating...' : 'Make New Offer'}
              </button>
            </>
          ) : (
            /* No bid yet — show Place Your Bid button → credits flow */
            <button
              type="button"
              onClick={() => setState("CREDITS")}
              className="w-full py-3.5 rounded-2xl font-semibold text-white text-sm bg-primary-gradient hover:opacity-90 transition-opacity cursor-pointer"
            >
              Place Your Bid
            </button>
          )}
        </div>
      )}

      {/* ── Credits Plan Modal ── */}
      {state === "CREDITS" && (
        <CreditsPlanModal
          onClose={() => setState(null)}
          onBuyNow={(plan) => {
            setSelectedPlan(plan);
            setState("PAYMENT");
            // setShowCredits(false);
            // setShowPayment(true);
          }}
        />
      )}

      {/* ── Select Payment Method Modal ── */}
      {state === 'PAYMENT' && (
        <SelectPaymentMethodModal
          plan={selectedPlan}
          onClose={() => setState(null)}
          onPayNow={() => {
            // setShowPayment(false);
            setState("PLACE_BID");
          }}
          methods = {methods}
          setMethods={setMethods}
          selected = {selected}
          setSelected={setSelected}
        />
      )}

      {/* ── Place Your Bid Modal (after payment) ── */}
      {state === 'PLACE_BID' && (
        <PlaceYourBidModal
          onClose={() => setState(null)}
          onSubmit={async (data) => {
            // Full payload from modal — quote_price, timeline, notes, documents
            await handlePlaceOffer(data);
            setState(null);
          }}
          data={null}
          type="live"
          budget={`$${job.min_budget} - $${job.max_budget}`}
          createdAt={job.created_at}
          expireDays={job.expire_days}
        />
      )}

            {/* Add Card nested modal */}
      {state === 'NEW_CARD' && (
        <AddNewCardModal
          onClose={() => setState("PAYMENT")}
          onAdd={handleAddCard}
        />
      )}

    </div>
  );
};

export default Page;
