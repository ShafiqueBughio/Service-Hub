"use client"
import React from 'react';
import { FaUser } from 'react-icons/fa';
import { StarRating } from './reviewModal';
import { MdVerifiedUser } from "react-icons/md";


// ─── Date formatter ───────────────────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
};

// ─── Single review card ───────────────────────────────────────────────────────
const ReviewCard = ({ review,status }) => {
  const name = [review.reviewer?.user_details?.first_name, review.reviewer?.user_details?.last_name]
    .filter(Boolean).join(' ') || 'User';

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3">
      {/* Reviewer info */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 shrink-0 flex items-center justify-center">
          {review.reviewer?.user_details?.profile_picture ? (
            <img src={review.reviewer.user_details.profile_picture} alt={name} className="w-full h-full object-cover" />
          ) : (
            <FaUser size={16} className="text-gray-400" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold text-gray-900">{name}</p>
              {status !== "VERIFIED" && (
                            <MdVerifiedUser size={20} className="text-green-500 shrink-0" />
                          )}
          </div>
          <p className="text-xs text-gray-400">{formatDate(review.created_at)}</p>
        </div>
      </div>

      {/* Stars + rating number */}
      <div className="flex items-center gap-2">
        <StarRating value={review.rating} readOnly size={18} />
        <span className="text-sm font-semibold text-gray-700">{review.rating}.0</span>
      </div>

      {/* Review text */}
      {review.review_text && (
        <p className="text-sm text-gray-500 leading-relaxed">{review.review_text}</p>
      )}
    </div>
  );
};


const ShowRating = ({reviews=[],avg_rating,total_reviews,verificationStatus}) => {
  return (
    <div className="flex flex-col gap-5">

      {/* ── Overall rating summary ── */}
      <div className="flex flex-col items-center gap-2 py-4">
        <p className="text-5xl font-bold text-gray-900">{Number(avg_rating).toFixed(1)}</p>
        <StarRating value={Math.round(avg_rating)} readOnly size={28} />
        <p className="text-sm text-gray-400">{total_reviews} Reviews</p>
      </div>

      {/* ── Individual reviews ── */}
      <div className="flex flex-col gap-4">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} status={verificationStatus} />
        ))}
      </div>

    </div>
  );
};

export default ShowRating;
