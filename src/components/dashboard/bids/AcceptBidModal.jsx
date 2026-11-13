"use client"
import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { acceptBidSchema } from '@/lib/validation';
import { MdClose } from 'react-icons/md';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

/**
 * Accept Bid Modal — allows the user to optionally set a final price and timeline
 * before confirming the bid acceptance.
 *
 * @param {Function} onClose
 * @param {Function} onConfirm  — called with { final_quote_price, final_timeline_estimate }
 * @param {object}   bid        — the bid being accepted (pre-fills fields if available)
 * @param {boolean}  isSubmitting — optional external loading state
 */
const AcceptBidModal = ({ onClose, onConfirm, bid, isSubmitting: externalSubmitting = false }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting: formSubmitting },
  } = useForm({
    resolver: yupResolver(acceptBidSchema),
    defaultValues: {
      final_quote_price:        bid?.quote_price        ?? '',
      final_timeline_estimate:  bid?.timeline_estimate  ?? '',
    },
  });

  const isSubmitting = formSubmitting || externalSubmitting;

  const onSubmit = (data) => {
    const payload = {};
    if (data.final_quote_price != null && data.final_quote_price !== '')
      payload.final_quote_price = Number(data.final_quote_price);
    if (data.final_timeline_estimate?.trim())
      payload.final_timeline_estimate = data.final_timeline_estimate.trim();
    // payload.bid_id = bid?.id;
    // payload.job_id = bid?.job_id;
    onConfirm({payload,"bid_id":bid?.id,"job_id":bid?.job_id});
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-center px-5 pt-5 pb-4 relative shrink-0">
          <h2 className="text-base font-bold text-gray-900">Project Detailed</h2>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <MdClose size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
          <div className="px-5 pb-5 flex flex-col gap-4">

            {/* Price */}
            <Input
              name="final_quote_price"
              label="Price"
              placeholder="Enter Project Quote"
              type="number"
              register={register}
              errors={errors}
            />

            {/* Timeline */}
            <Input
              name="final_timeline_estimate"
              label="Timeline"
              placeholder="Enter Decided Timeline"
              type="text"
              register={register}
              errors={errors}
            />

          </div>

          {/* Footer */}
          <div className="px-5 pb-5 shrink-0">
            <Button
              text="Continue"
              isSubmitting={isSubmitting}
            />
          </div>
        </form>

      </div>
    </div>
  );
};

export default AcceptBidModal;
