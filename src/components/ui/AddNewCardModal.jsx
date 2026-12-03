"use client"
import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { MdClose, MdCalendarMonth } from 'react-icons/md';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { cardSchema } from '@/lib/validation';


/**
 * @param {Function} onClose
 * @param {Function} onAdd   — called with card data, returns to SelectPaymentMethod
 */
const AddNewCardModal = ({ onClose, onAdd }) => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(cardSchema),
    defaultValues: { card_number: '', card_holder: '', expiry: '', cvc: null },
  });

  const onSubmit = (data) => {
    // TODO: wire to real card-add API
    onAdd(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden max-h-[90dvh]">

        {/* Header */}
        <div className="flex items-center justify-center px-5 pt-5 pb-4 border-b border-gray-100 shrink-0 relative">
          <h2 className="text-lg font-semibold text-gray-900">Add New Card</h2>
          <button type="button" onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer">
            <MdClose size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-4">
            <Input name="card_number" label="Card Number"  placeholder="Enter Card Number"      register={register} errors={errors} type="text" />
            <Input name="card_holder" label="Card Holder"  placeholder="Enter Card Holder Name" register={register} errors={errors} type="text" />
            <div className="grid grid-cols-2 gap-3">
              {/* Expiry with calendar icon */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Expiry</label>
                <div className="relative">
                  <input
                    {...register('expiry')}
                    placeholder="MM/YY"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm outline-none focus:border-primary transition-colors"
                  />
                  <MdCalendarMonth size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
                {errors.expiry && <p className="text-red-500 text-xs">{errors.expiry.message}</p>}
              </div>
              <Input name="cvc" label="CVC" placeholder="Enter CVC" register={register} errors={errors} type="number" />
            </div>
          </div>

          <div className="px-5 pb-5 pt-3 border-t border-gray-100 shrink-0">
            <Button text="Add Now" isSubmitting={isSubmitting} />
          </div>
        </form>

      </div>
    </div>
  );
};

export default AddNewCardModal;
