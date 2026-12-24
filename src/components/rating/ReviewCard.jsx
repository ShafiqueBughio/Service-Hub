import React from 'react'
import { FaUser } from 'react-icons/fa';
import { StarRating } from './reviewModal';
import { MdVerifiedUser } from "react-icons/md";

const ReviewCard = ({ review,status,onClick }) => {
     const name = [review.reviewer?.user_details?.first_name, review.reviewer?.user_details?.last_name]
    .filter(Boolean).join(' ') || 'User';

    const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
};
  return (
    <div
    onClick={onClick}
    className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3 ${onClick && "cursor-pointer"}`}>
          {/* Reviewer info */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 shrink-0 flex items-center justify-center">
              {review.reviewer?.user_details?.profile_picture ? (
                <img src={review.reviewer.user_details.profile_picture} alt={name} className="w-full h-full object-cover" />
              ) : (
                <FaUser size={16} className="text-gray-400" />
              )}
            </div>
            <div className='flex flex-col space-y-0'>
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-gray-900">{name}</p>
                  {status !== "VERIFIED" && (
                                <MdVerifiedUser size={20} className="text-green-500 shrink-0" />
                              )}
              </div>
              <span className="text-xs text-gray-400">{formatDate(review.created_at)}</span>
            </div>
          </div>
    
          {/* Stars + rating number */}
          <div className="flex items-center gap-2">
            <StarRating value={review.rating} readOnly size={18} />
            <span className="text-sm font-semibold text-gray-700">{review.rating}.0</span>
          </div>
    
          {/* Review text */}
          {review.review_text && (
            <p className="text-sm font-base text-gray-500 leading-relaxed">{review.review_text}</p>
          )}
        </div>
  )
}

export default ReviewCard