"use client"
import React, { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { MdClose } from 'react-icons/md';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

/**
 * Accept Bid Modal
 *
 * Regular usage (user accepts a contractor bid):
 *   Both price and timeline are editable, no budget limits.
 *
 * Service-request usage (contractor accepts a user's service-request job):
 *   - minBudget / maxBudget passed → price is editable but must stay within range
 *   - timeline is fixed (read-only), shown as a display box
 *
 * @param {Function} onClose
 * @param {Function} onConfirm       — called with { payload, bid_id, job_id }
 * @param {object}   bid             — pre-fills fields; for service requests pass min_budget/timeline here
 * @param {number}   [minBudget]     — when set, enables budget-range validation on price
 * @param {number}   [maxBudget]     — when set, enables budget-range validation on price
 * @param {boolean}  [isSubmitting]  — optional external loading state
 */
const AcceptBidModal = ({
  onClose,
  onConfirm,
  bid,
  minBudget,
  maxBudget,
  isSubmitting: externalSubmitting = false,
}) => {
  const hasRange = minBudget != null && maxBudget != null;

  // Build schema dynamically based on whether a budget range is enforced
  const schema = useMemo(() =>
    yup.object({
      final_quote_price: hasRange
        ? yup
            .number()
            .typeError('Enter a valid price')
            .min(minBudget, `Price must be at least $${Number(minBudget).toLocaleString()}`)
            .max(maxBudget, `Price must be at most $${Number(maxBudget).toLocaleString()}`)
            .required('Price is required')
        : yup
            .number()
            .typeError('Enter a valid price')
            .min(0, 'Price must be ≥ 0')
            .optional()
            .nullable(),
      final_timeline_estimate: yup
        .string()
        .trim()
        .max(255, 'Timeline too long')
        .optional(),
    }),
  [hasRange, minBudget, maxBudget]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting: formSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      final_quote_price:       bid?.quote_price       ?? '',
      final_timeline_estimate: bid?.timeline_estimate ?? '',
    },
  });

  const isSubmitting = formSubmitting || externalSubmitting;

  const onSubmit = (data) => {
    const payload = {};
    if (data.final_quote_price != null && data.final_quote_price !== '')
      payload.final_quote_price = Number(data.final_quote_price);
    if (data.final_timeline_estimate?.trim())
      payload.final_timeline_estimate = data.final_timeline_estimate.trim();
    onConfirm({ payload, bid_id: bid?.id, job_id: bid?.job_id });
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-center px-5 pt-5 pb-4 relative shrink-0">
          <h2 className="text-base font-bold text-gray-900">Project Details</h2>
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

            {/* Price — editable, with optional budget-range hint */}
            <div className="flex flex-col gap-1">
              <Input
                name="final_quote_price"
                label="Price"
                placeholder={hasRange
                  ? `$${Number(minBudget).toLocaleString()} – $${Number(maxBudget).toLocaleString()}`
                  : "Enter Project Quote"}
                type="number"
                register={register}
                errors={errors}
              />
              {hasRange && (
                <p className="text-xs text-gray-400">
                  Budget range: ${Number(minBudget).toLocaleString()} – ${Number(maxBudget).toLocaleString()}
                </p>
              )}
            </div>

            {/* Timeline — fixed (read-only) for service requests, editable otherwise */}
            {hasRange ? (
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium text-gray-700">Timeline</p>
                <div className="w-full border border-gray-200 rounded-lg px-4 py-2.5 bg-gray-50 text-sm text-gray-600">
                  {bid?.timeline_estimate || '—'}
                </div>
              </div>
            ) : (
              <Input
                name="final_timeline_estimate"
                label="Timeline"
                placeholder="Enter Decided Timeline"
                type="text"
                register={register}
                errors={errors}
              />
            )}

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
