import React from "react";
import { MdDownload } from "react-icons/md";
import { FaFilePdf, FaFileAlt } from "react-icons/fa";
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