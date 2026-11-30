"use client"
import MyBidDetails from '@/components/projects/MyBidDeatils';
import Button from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { MdClose } from 'react-icons/md';



const BidActionModal = ({bid,onAccept,onReject,onClose}) => {
    const buttonsAction = [
        {id:1,txt:"Reject Bid",onAction: () => onReject?.(bid),classname:"!bg-none !bg-gray-200 hover:!bg-gray-300 !text-gray-800"},
        {id:2,txt:"Accept Bid",onAction: () => onAccept?.(bid),}
    ]

    const router = useRouter();
    
    console.log(bid,"Bid Details");

  return (
    <div className='fixed inset-0 z-[999] flex items-center justify-center bg-black/40 px-4'>
    <div className='relative bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden'>

    {/* ── Header ── */}
            <div className="flex items-center justify-center px-5 pt-5 pb-4 border-b border-gray-100 shrink-0 relative">
              <h2 className="text-lg font-bold text-gray-900">Bid Action</h2>
              <button type="button" onClick={onClose}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
                aria-label="Close">
                <MdClose size={20} className="text-gray-500" />
              </button>
            </div>

        {/* Details  */}
        <div className='p-4 '>
        <MyBidDetails
        bid={bid}
        contractor={bid?.contractor?.user_details}
        verification = {bid?.contractor?.identity_verification?.verification_status}
        mode={"action"}
        handleProfileClick={()=>router.push(`/dashboard/profile/${bid?.contractor_id}`)}
        />
        <div className='flex gap-4 pt-4'>
       {
        buttonsAction.map((btn)=>(
            <Button
             key={btn.id} 
             text={btn.txt} 
             handleSubmit={btn.onAction}
             className={btn?.classname}
             />
        ))
       }
        </div>
        </div>
    </div>
    </div>
  )
}

export default BidActionModal