import { useState, useEffect } from "react";
import { useCreateReview, useUpdateReview } from "../hooks/useReviews";
import type { Review } from "../types/review";
import {
  StarIcon,
  CloseIcon,
  AlertCircleIcon,
  CheckIcon,
} from "../../../components/common/Icons";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Average",
  4: "Good",
  5: "Excellent",
};

interface ReviewModalProps {
  isOpen: boolean;
  productId: number;
  productName?: string;
  existingReview?: Review | null;
  onClose: () => void;
  onSuccess?: (message: string) => void;
}

export default function ReviewModal({
  isOpen,
  productId,
  productName,
  existingReview = null,
  onClose,
  onSuccess,
}: ReviewModalProps) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const createReviewMutation = useCreateReview(productId);
  const updateReviewMutation = useUpdateReview(productId);

  useEffect(() => {
    if (isOpen) {
      if (existingReview) {
        setRating(existingReview.rating);
        setTitle(existingReview.title || "");
        setComment(existingReview.comment);
      } else {
        setRating(5);
        setTitle("");
        setComment("");
      }
      setHoverRating(null);
      setErrorMsg(null);
    }
  }, [isOpen, existingReview, productId]);

  if (!isOpen) return null;

  const isSubmitting =
    createReviewMutation.isPending || updateReviewMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!comment.trim()) {
      setErrorMsg("Please enter your review details.");
      return;
    }

    try {
      if (existingReview) {
        await updateReviewMutation.mutateAsync({
          reviewId: existingReview.id,
          input: {
            rating,
            title: title.trim() || undefined,
            comment: comment.trim(),
          },
        });
        onSuccess?.("Your review has been updated!");
      } else {
        await createReviewMutation.mutateAsync({
          rating,
          title: title.trim() || undefined,
          comment: comment.trim(),
        });
        onSuccess?.("Thank you! Your verified review has been published.");
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || "Failed to submit review. Please try again."
      );
    }
  };

  const activeStar = hoverRating ?? rating;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-100">
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {existingReview ? "Edit Your Review" : "Write a Product Review"}
            </h3>
            {productName && (
              <p className="mt-0.5 text-xs font-semibold text-indigo-600 line-clamp-1">
                {productName}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Error banner */}
        {errorMsg && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 flex items-start gap-2">
            <AlertCircleIcon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          {/* Star Rating Picker */}
          <div>
            <label className="block font-bold text-slate-700 mb-2">
              Rate this product *
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = activeStar >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() => setRating(star)}
                    className="p-1 transition-transform hover:scale-110 cursor-pointer"
                    title={`${star} Star${star > 1 ? "s" : ""}`}
                  >
                    <StarIcon
                      className={`w-8 h-8 ${
                        filled
                          ? "fill-amber-400 text-amber-400"
                          : "fill-slate-200 text-slate-200"
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                {activeStar} / 5 • {RATING_LABELS[activeStar]}
              </span>
            </div>
          </div>

          {/* Headline */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Review Headline (Optional)
            </label>
            <input
              type="text"
              maxLength={150}
              placeholder="e.g. Great quality and fast delivery!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 outline-none"
            />
          </div>

          {/* Detailed Review */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Review Details *
            </label>
            <textarea
              rows={4}
              required
              maxLength={2000}
              placeholder="Share your experience — build quality, performance, value for money..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 outline-none"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <CheckIcon className="w-4 h-4 text-white" />
                  <span>{existingReview ? "Save Review" : "Submit Review"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
