"use client"
import React, { useState } from 'react';
import { useForm, useController } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { giveReviewSchema } from '@/lib/validation';
import { MdClose } from 'react-icons/md';
import { FaUser } from 'react-icons/fa';
import { FaStar } from 'react-icons/fa';
import TextArea from '@/components/ui/TextArea';
import Button from '@/components/ui/Button';
import { MdVerifiedUser } from "react-icons/md";

// ─── Star Rating input (also exported for reuse in display-only mode) ─────────
export const StarRating = ({ value, onChange, error, size = 32, readOnly = false }) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type={readOnly ? 'button' : 'button'}
            onClick={() => !readOnly && onChange?.(star)}
            onMouseEnter={() => !readOnly && setHovered(star)}
            onMouseLeave={() => !readOnly && setHovered(0)}
            className={`transition-transform ${readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
            aria-label={`${star} star`}
            disabled={readOnly}
          >
            <FaStar
              size={size}
              className={`transition-colors ${
                star <= (hovered || value)
                  ? 'text-yellow-400'
                  : 'text-gray-200'
              }`}
            />
          </button>
        ))}
      </div>
      {error && <p className="text-red-500 text-xs">{error}</p>}
    </div>
  );
};

/**
 * Give Review Modal
 *
 * @param {Function} onClose
 * @param {Function} onSubmit   — called with { rating: number, review_text: string }
 * @param {object}   contractor — { first_name, last_name, profile_picture }
 * @param {boolean}  isSubmitting
 */
const ReviewModal = ({
  onClose,
  onSubmit,
  contractor,
  isSubmitting: externalSubmitting = false,
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting: formSubmitting },
  } = useForm({
    resolver: yupResolver(giveReviewSchema),
    defaultValues: { rating: 0, review_text: '' },
  });

  // Wire star rating to RHF
  const { field: ratingField } = useController({ name: 'rating', control });

  const isSubmitting = formSubmitting || externalSubmitting;

  const name = [contractor?.user_details?.first_name, contractor?.user_details?.last_name]
    .filter(Boolean)
    .join(' ') || 'Contractor';

    const verificationStatus = contractor?.identity_verification?.verification_status;

  const handleFormSubmit = (data) => {
    onSubmit({ rating: data.rating, review_text: data.review_text?.trim() || '' });
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 px-4">
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden max-h-[90dvh]">

        {/* ── Header ── */}
        <div className="flex items-center justify-center px-5 pt-5 pb-4 border-b border-gray-100 shrink-0 relative">
          <h2 className="text-lg font-bold text-gray-900">Give Review</h2>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <MdClose size={20} className="text-gray-500" />
          </button>
        </div>

        {/* ── Scrollable form ── */}
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="flex-1 overflow-y-auto flex flex-col min-h-0"
        >
          <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">

            {/* Title + Subtitle */}
            <div className="text-center">
              <h3 className="text-base font-bold text-gray-900">How was your Service?</h3>
              <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                Help us improve our services and your experience by rating this Service provider
              </p>
            </div>

            {/* Contractor card */}
            <div className="flex flex-col items-center gap-3">
              {/* Avatar */}
              <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center shrink-0">
                {contractor?.user_details?.profile_picture ? (
                  <img
                    src={contractor.user_details.profile_picture}
                    alt={name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FaUser size={28} className="text-gray-400" />
                )}
              </div>

              {/* Name */}
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-bold text-gray-900">{name}</p>
                {verificationStatus !== "VERIFIED" && (
              <MdVerifiedUser size={20} className="text-green-500 shrink-0" />
            )}
              </div>

              {/* Star Rating */}
              <StarRating
                value={ratingField.value}
                onChange={ratingField.onChange}
                error={errors.rating?.message}
              />
            </div>

            {/* Review text */}
            <TextArea
              name="review_text"
              register={register}
              errors={errors}
              placeholder="Write a review"
              rows={5}
            />

          </div>

          {/* ── Sticky footer ── */}
          <div className="px-5 pb-5 pt-3 border-t border-gray-100 shrink-0">
            <Button
              text="Submit Review"
              isSubmitting={isSubmitting}
              disabled={isSubmitting}
            />
          </div>
        </form>

      </div>
    </div>
  );
};

export default ReviewModal;
