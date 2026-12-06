"use client"
import React from 'react';
import { StarRating } from './reviewModal';
import ReviewCard from './ReviewCard';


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
