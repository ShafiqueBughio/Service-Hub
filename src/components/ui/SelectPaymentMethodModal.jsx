"use client"
import React from 'react';
import { MdClose, MdAdd, MdDelete } from 'react-icons/md';
import Button from '@/components/ui/Button';
import ModalStateStore from '@/lib/store/ModalStateStore';

// Hard-coded saved cards — replace with real API data


/**
 * @param {Function} onClose
 * @param {Function} onPayNow   — called with selected payment method
 * @param {object}   plan       — the chosen credits plan { label, price, credits }
 */
const SelectPaymentMethodModal = ({ onClose, onPayNow, plan,methods,setMethods,selected,setSelected}) => {

  const {setState} = ModalStateStore();

  const removeCard = (id, e) => {
    e.stopPropagation();
    setMethods((prev) => prev.filter((m) => m.id !== id));
    if (selected === id) setSelected('stripe');
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden max-h-[90dvh]">

          {/* Header */}
          <div className="flex items-center justify-center px-5 pt-5 pb-4 border-b border-gray-100 shrink-0 relative">
            <h2 className="text-lg font-semibold text-gray-900">Select Payment Method</h2>
            <button type="button" onClick={onClose}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer">
              <MdClose size={20} className="text-gray-500" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-3">

            {/* Plan summary */}
            {plan && (
              <div className="bg-primary/5 rounded-xl px-4 py-3 flex items-center justify-between">
                <span className="text-sm text-gray-600">{plan.label}</span>
                <span className="text-sm font-bold text-primary">${plan.price}.00</span>
              </div>
            )}

            {/* Payment method rows */}
            {methods.map((method) => (
              <button
                key={method.id}
                type="button"
                onClick={() => setSelected(method.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all cursor-pointer text-left
                  ${selected === method.id ? 'border-primary bg-primary/5' : 'border-gray-100 bg-white hover:border-primary/30'}`}
              >
                <span className="text-xl shrink-0">{method.icon}</span>
                <span className="flex-1 text-sm font-medium text-gray-800">{method.label}</span>
                {method.type === 'card' && (
                  <button type="button" onClick={(e) => removeCard(method.id, e)}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-red-400 hover:bg-red-50 cursor-pointer shrink-0">
                    <MdDelete size={16} />
                  </button>
                )}
                <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0
                  ${selected === method.id ? 'border-primary' : 'border-gray-300'}`}>
                  {selected === method.id && <span className="w-2.5 h-2.5 rounded-full bg-primary" />}
                </span>
              </button>
            ))}

            {/* Add New Card */}
            <button
              type="button"
              onClick={() => setState("NEW_CARD")}
              className="flex items-center gap-2 text-sm text-primary font-medium ml-auto cursor-pointer hover:underline"
            >
              <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                <MdAdd size={16} />
              </span>
              Add New Card
            </button>

          </div>

          {/* Footer */}
          <div className="px-5 pb-5 pt-3 border-t border-gray-100 shrink-0">
            <Button
              text="Pay Now"
              disabled={!selected}
              handleSubmit={() => onPayNow(methods.find((m) => m.id === selected))}
            />
          </div>

        </div>
      </div>
    </>
  );
};

export default SelectPaymentMethodModal;
