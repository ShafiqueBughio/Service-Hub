import React from 'react'

const PriceAdjuster = ({setOfferPrice,offerPrice,STEP}) => {
  return (
     <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOfferPrice((p) => Math.max(1, p - STEP))}
              className="w-14 h-14 rounded-2xl bg-primary text-white text-2xl font-bold flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity shrink-0"
              aria-label="Decrease price"
            >
              −
            </button>
            <div className="flex-1 h-14 bg-white rounded-2xl border border-gray-200 shadow-sm flex items-center justify-center">
              <p className="text-lg font-bold text-gray-900">
                ${offerPrice.toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOfferPrice((p) => p + STEP)}
              className="w-14 h-14 rounded-2xl bg-primary text-white text-2xl font-bold flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity shrink-0"
              aria-label="Increase price"
            >
              +
            </button>
          </div>
  )
}

export default PriceAdjuster