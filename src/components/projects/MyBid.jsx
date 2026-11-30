import React from "react";
import MyBidDetails from "./MyBidDeatils";

const MyBid = ({bid,contractor}) => {

  return (
   <div className="w-full flex flex-col gap-4">
      <MyBidDetails 
      bid={bid}
      contractor={contractor}
      />
    </div>
  )
}

export default MyBid