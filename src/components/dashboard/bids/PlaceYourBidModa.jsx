
"use client";

import React, { useEffect,useState } from "react";
import { useForm, useController } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { MdClose, MdInfoOutline } from "react-icons/md";

import Input from "@/components/ui/Input";
import TextArea from "@/components/ui/TextArea";
import Button from "@/components/ui/Button";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import { placeYourBidSchema } from "@/lib/validation";
import { MdAccessTime } from "react-icons/md";
import { HiOutlineCurrencyDollar } from "react-icons/hi2";

// Field label
const FieldLabel = ({ children, optional = false }) => (
  <p className="text-sm font-medium text-gray-800 mb-2">
    {children}
    {optional && (
      <span className="text-gray-400 font-normal ml-1">
        (Optional)
      </span>
    )}
  </p>
);

// Proposal documents upload
const ProposalDocumentsField = ({ control, errors }) => {
  const { field } = useController({
    name: "proposal_documents",
    control,
  });

  return (
    <div className="flex flex-col gap-2">
      <FieldLabel>Project Proposal</FieldLabel>

      <MultiImageUpload
        value={field.value ?? []}
        onChange={field.onChange}
        error={errors?.proposal_documents?.message}
        accept="image/*,.pdf,.doc,.docx,.txt"
      />

      <p className="text-xs text-gray-400">
        Upload documents related to your project proposal.
      </p>
    </div>
  );
};

const PlaceYourBidModal = ({
  onClose,
  onSubmit,
  type = "regular",
  data = null,
  budget,
  createdAt,
  expireDays
}) => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(placeYourBidSchema),
    defaultValues: {
      quote_price: "",
      timeline_estimate: "",
      notes: "",
      proposal_documents: [],
    },
  });

  const [countdown, setCountdown] = useState("00:00:00");

  // Existing bid data form mein fill karna
  useEffect(() => {
    const documents = Array.isArray(data?.proposal_documents)
      ? data.proposal_documents
      : [];
    reset({
      quote_price: data?.quote_price ?? "",
      timeline_estimate: data?.timeline_estimate ?? "",
      notes: data?.notes ?? "",
      proposal_documents: documents.map((doc) => ({
        type: "existing",
        url: typeof doc === "string" ? doc : doc.url,
      })),
    });
  }, [data, reset]);

  const submitBid = async (values) => {
    const payload = {
      quote_price: Number(values.quote_price),
      timeline_estimate: values.timeline_estimate.trim(),
      notes: values.notes?.trim() || "",
      proposal_documents: values.proposal_documents ?? [],
    };

    await onSubmit(payload);
  };

 useEffect(() => {
  // Deadline = job post time + expire_days (not modal open time)
  const deadline = new Date(createdAt).getTime() + Number(expireDays) * 86400000;

  if (!Number.isFinite(deadline) || Number.isNaN(deadline)) {
    setCountdown("00:00:00");
    return;
  }

  const updateCountdown = () => {
    const remaining = Math.max(
      0,
      Math.floor((deadline - Date.now()) / 1000)
    );

    const days = Math.floor(remaining / 86400);
    const hours = Math.floor((remaining % 86400) / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);
    const seconds = remaining % 60;

    const hhmmss = [
      String(hours).padStart(2, "0"),
      String(minutes).padStart(2, "0"),
      String(seconds).padStart(2, "0"),
    ].join(":");

    setCountdown(days > 0 ? `${days}d ${hhmmss}` : hhmmss);
  };

  updateCountdown();

  const interval = setInterval(updateCountdown, 1000);

  return () => clearInterval(interval);
}, [createdAt, expireDays]);

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 px-4">
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-center px-5 pt-5 pb-4 border-b border-gray-100 shrink-0 relative">
          <h2 className="text-lg font-bold text-gray-900">
            {data ? "Update Your Bid" : "Place Your Bid"}
          </h2>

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
        <form
          onSubmit={handleSubmit(submitBid)}
          className="flex-1 overflow-y-auto flex flex-col min-h-0"
        >
          <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">

            {/* Credit Information */}
            {!data && type !== "live" && (
              <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
                <MdInfoOutline
                  size={20}
                  className="text-primary shrink-0 mt-0.5"
                />
                <p className="text-xs leading-relaxed text-gray-700">
                  This job costs 5 credits. If it's rejected,
                  your credits will be refunded.
                </p>
              </div>
            )}

            {
              type === "live" && (
                <div className="w-full flex items-center justify-between gap-5">
                  {/* Budget */}
                  <div className="flex items-center gap-2.5">
                    <HiOutlineCurrencyDollar
                      size={24}
                      className="text-teal-600 shrink-0"
                    />

                    <div className="flex flex-col">
                      <span className="text-base text-gray-500 font-medium">
                        Budget
                      </span>

                      <span className="text-sm font-semibold text-gray-800">
                        {budget}
                      </span>
                    </div>
                  </div>

                  {/* Time Left */}
                  <div className="flex items-center gap-2.5">
                    <MdAccessTime
                      size={24}
                      className="text-teal-600 shrink-0"
                    />

                    <div className="flex flex-col">
                      <span className="text-base text-gray-500 font-medium">
                        Time Left
                      </span>

                      <span className="text-sm text-center font-semibold text-gray-800">
                        {countdown}
                      </span>
                    </div>
                  </div>
                </div>
              )
            }

            {/* Quote Price */}
            <Input
              name="quote_price"
              label="Quote (Price)"
              placeholder="Enter quotation price"
              register={register}
              errors={errors}
              type="number"
            />

            {/* Timeline Estimate */}
            <Input
              name="timeline_estimate"
              label="Timeline Estimate"
              placeholder="Enter estimated timeline"
              register={register}
              errors={errors}
              type="text"
            />

            {/* Notes */}
            <div>
              <FieldLabel optional>Notes</FieldLabel>

              <TextArea
                name="notes"
                placeholder="Enter here..."
                register={register}
                errors={errors}
                rows={4}
              />
            </div>

            {/* Project Proposal */}
            <ProposalDocumentsField
              control={control}
              errors={errors}
            />

          </div>

          {/* Sticky Footer */}
          <div className="px-5 pb-5 pt-3 border-t border-gray-100 shrink-0">
            <Button
              text={type === 'live' ? "Place Your Offer" : "Submit"}
              isSubmitting={isSubmitting}
            />
          </div>
        </form>

      </div>
    </div>
  );
};

export default PlaceYourBidModal;
