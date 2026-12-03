"use client"
import React, { useState } from 'react';
import { MdClose } from 'react-icons/md';
import { FaCrown, FaCoins } from 'react-icons/fa';
import Button from '@/components/ui/Button';

const PLANS = [
  { id: 'pro',     label: 'Pro Plan',     price: 10, credits: 80  },
  { id: 'premium', label: 'Premium Plan', price: 20, credits: 100 },
  { id: 'elite',   label: 'Elite Plan',   price: 30, credits: 120 },
];

/**
 * @param {Function} onClose
 * @param {Function} onBuyNow  — called with selected plan
 */
const CreditsPlanModal = ({ onClose, onBuyNow }) => {
  const [selected, setSelected] = useState(null);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-xl w-full max-w-md flex flex-col overflow-hidden">

        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-gray-300" />
        </div>

        {/* Close (desktop) */}
        <div className="hidden sm:flex items-center justify-between px-5 pt-4 pb-2">
          <span />
          <button type="button" onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer">
            <MdClose size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="px-5 pb-6 flex flex-col gap-5">
          {/* Title */}
          <h2 className="text-xl font-semibold text-gray-900 text-center">Credits Plan</h2>

          {/* Crown icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-yellow-400 flex items-center justify-center shadow-lg">
                <FaCrown size={40} className="text-white" />
              </div>
              {/* Decorative dots */}
              <span className="absolute -top-1 -left-2 w-3 h-3 rounded-full bg-yellow-400" />
              <span className="absolute top-2 -right-3 w-2 h-2 rounded-full bg-yellow-400" />
              <span className="absolute -bottom-1 right-0 w-2.5 h-2.5 rounded-full bg-yellow-400" />
            </div>
          </div>

          {/* Plan cards */}
          <div className="grid grid-cols-3 gap-3">
            {PLANS.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelected(plan)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all cursor-pointer
                  ${selected?.id === plan.id
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-100 bg-white hover:border-primary/40'
                  }`}
              >
                <FaCoins size={28} className="text-yellow-400" />
                <p className="text-xs text-gray-600 font-medium">{plan.label}</p>
                <p className="text-base font-bold text-primary">${plan.price}.00</p>
                <p className="text-xs text-gray-800 font-semibold">
                  <span className="font-bold">{plan.credits}</span> Credits
                </p>
              </button>
            ))}
          </div>

          {/* Buy Now */}
          <Button
            text="Buy Now"
            disabled={!selected}
            handleSubmit={() => selected && onBuyNow(selected)}
          />
        </div>
      </div>
    </div>
  );
};

export default CreditsPlanModal;
