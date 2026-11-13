"use client"
import React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { rejectBidSchema } from '@/lib/validation';
import { MdClose } from 'react-icons/md';
import Button from '@/components/ui/Button';
import TextArea from '@/components/ui/TextArea';

// ─── Predefined options ───────────────────────────────────────────────────────
const REASONS = [
  'Not the Right Fit',
  'Incomplete Proposal',
  'Too Expensive',
  'Found Another Contractor',
  "Timeline Doesn't Work",
  'Other',
];



/**
 * @param {Function} onClose
 * @param {Function} onSubmit  — called with the final reason string
 * @param {boolean}  isSubmitting — optional external loading state
 */
const RejectReasonModal = ({bid, onClose, onSubmit, isSubmitting: externalSubmitting = false }) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting: formSubmitting },
  } = useForm({
    resolver: yupResolver(rejectBidSchema),
    defaultValues: { reason: '', custom_reason: '' },
  });

  // Watch selected reason to control textarea state
  const selectedReason  = useWatch({ control, name: 'reason' });
  const customReason    = useWatch({ control, name: 'custom_reason' });
  const isOther         = selectedReason === 'Other';
  const hasSelection    = !!selectedReason;
  const isSubmitting    = formSubmitting || externalSubmitting;

  // Submit button disabled when: nothing selected, OR "Other" selected but textarea empty
  const isDisabled = !hasSelection || (isOther && !customReason?.trim());

  const handleFormSubmit = (data) => {
    const finalReason = isOther ? data.custom_reason.trim() : data.reason;
    
    onSubmit({"reason":finalReason,"job_id":bid?.job_id,"bid_id":bid?.id});
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col overflow-hidden max-h-[90dvh]">

        {/* Header */}
        <div className="flex items-center justify-center px-5 pt-5 pb-3 relative shrink-0">
          <h2 className="text-base font-bold text-gray-900">Reject Reason</h2>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <MdClose size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 pb-2 flex flex-col gap-5">

            {/* Subtitle */}
            <p className="text-sm text-gray-500 text-center leading-relaxed">
              What seems to be the problem with this contractor's bid?
            </p>

            {/* Radio options */}
            <div className="flex flex-col gap-3">
              {REASONS.map((r) => (
                <label key={r} className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="radio"
                    value={r}
                    {...register('reason')}
                    className="w-5 h-5 accent-primary cursor-pointer shrink-0"
                  />
                  <span className={`text-sm transition-colors ${selectedReason === r ? 'text-primary font-medium' : 'text-gray-700'}`}>
                    {r}
                  </span>
                </label>
              ))}
              {errors.reason && (
                <p className="text-red-500 text-xs">{errors.reason.message}</p>
              )}
            </div>

            {/* Textarea — enabled only when "Other" is selected */}
            <div className={`transition-opacity ${isOther ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
              <TextArea
                name="custom_reason"
                register={register}
                errors={isOther ? errors : {}}
                placeholder="Reason"
                rows={4}
                className={`bg-gray-50 ${!isOther ? 'cursor-not-allowed' : ''}`}
              />
            </div>

          </div>

          {/* Footer */}
          <div className="px-5 pb-5 pt-3 shrink-0">
            <Button
              text="Submit"
              isSubmitting={isSubmitting}
              disabled={isDisabled || isSubmitting}
            />
          </div>
        </form>

      </div>
    </div>
  );
};

export default RejectReasonModal;
