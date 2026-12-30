import React from "react";

const SkeletonBubble = ({ own }) => (
  <div className={`flex ${own ? "justify-end" : "justify-start gap-2"}`}>
    {!own && <div className="w-8 h-8 rounded-full bg-gray-200 shrink-0 animate-pulse" />}
    <div className={`flex flex-col ${own ? "items-end" : "items-start"} gap-1`}>
      {!own && <div className="h-3 w-16 bg-gray-200 rounded animate-pulse ml-1" />}
      <div
        className={`h-10 rounded-2xl bg-gray-200 animate-pulse ${own ? "w-48 rounded-br-sm" : "w-56 rounded-bl-sm"}`}
      />
      <div className="h-2.5 w-12 bg-gray-100 rounded animate-pulse" />
    </div>
  </div>
);

/**
 * Loading skeleton shown while the initial conversation loads.
 */
const MessageListSkeleton = () => (
  <div className="flex flex-col gap-4 px-6 py-6">
    <SkeletonBubble own={false} />
    <SkeletonBubble own={true} />
    <SkeletonBubble own={false} />
    <SkeletonBubble own={true} />
    <SkeletonBubble own={false} />
  </div>
);

export default MessageListSkeleton;
