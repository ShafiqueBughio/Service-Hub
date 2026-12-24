
"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";
import PageHeader from "@/components/general/PageHeader";
import { getMyReviews } from "@/lib/api/dashboard";
import toast from "react-hot-toast";
import Spinner from "@/components/general/Spinner";
import ReviewCard from "@/components/rating/ReviewCard";
import { useRouter } from "next/navigation";
import useAuthStore from "@/lib/store/store";

const LIMIT = 20;

const Page = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const router = useRouter();
  const { role } = useAuthStore();

  // Prevent multiple simultaneous API calls
  const isFetching = useRef(false);

  const getErrorMessage = (error, fallback) => {
    const message = error?.response?.data?.message;
    return Array.isArray(message)
      ? message.join(", ")
      : message || fallback;
  };

  const getMyreviewCall = useCallback(async () => {
    if (isFetching.current || !hasMore) return;

    isFetching.current = true;
    setLoading(true);

    try {
      const offset = reviews.length;

      const res = await getMyReviews(LIMIT, offset);

      if (res?.status?.success) {
        const newReviews = res?.data || [];

        setReviews((prev) => [...prev, ...newReviews]);

        // Stop fetching when fewer than LIMIT records are returned
        if (newReviews.length < LIMIT) {
          setHasMore(false);
        }
      } else {
        toast.error("Failed to get My Reviews");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to get reviews"));
    } finally {
      setLoading(false);
      isFetching.current = false;
    }
  }, [reviews.length, hasMore]);

  useEffect(() => {
    getMyreviewCall();
  }, [getMyreviewCall]);

  // Detect scroll near bottom
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;

    if (scrollHeight - scrollTop - clientHeight < 150) {
      getMyreviewCall();
    }
  };

  // Navigate to completed project
  const handleReviewClick = (review) => {
    const jobId = review?.job?.id;

    if (!jobId) {
      toast.error("Job ID not found");
      return;
    }

    router.push(
      `/dashboard/projects/${jobId}?tab=${role?.toLowerCase()}-completed`
    );
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4">
        <PageHeader title="Rating & Reviews History" />
      </div>

      <div
        onScroll={handleScroll}
        className="w-full flex-1 overflow-y-auto space-y-4"
      >
        {reviews.length === 0 && !loading ? (
          <p className="text-center py-10 text-gray-500">
            No reviews found.
          </p>
        ) : (
          <>
            {reviews.map((review, index) => (
              <ReviewCard
                key={review.id || index}
                review={review}
                onClick={() => handleReviewClick(review)}
              />
            ))}
          </>
        )}

        {loading && (
          <div className="flex justify-center py-4">
            <Spinner />
          </div>
        )}

        {!hasMore && reviews.length > 0 && (
          <p className="text-center text-sm text-gray-400 py-4">
            No more reviews.
          </p>
        )}
      </div>
    </div>
  );
};

export default Page;
