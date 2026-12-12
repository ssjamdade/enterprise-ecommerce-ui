import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../auth/store/authStore";
import {
  useProductReviews,
  useProductReviewSummary,
  useCreateReview,
  useUpdateReview,
  useDeleteReview,
} from "../hooks/useReviews";
import type { Review } from "../types/review";
import {
  StarIcon,
  ShieldCheckIcon,
  CheckIcon,
  EditIcon,
  TrashIcon,
  CloseIcon,
  AlertCircleIcon,
} from "../../../components/common/Icons";

interface ProductReviewsSectionProps {
  productId: number;
}

export default function ProductReviewsSection({ productId }: ProductReviewsSectionProps) {
  const user = useAuthStore((state) => state.user);
  const isAdmin = Boolean(
    user?.roles && (user.roles.includes("ROLE_ADMIN") || user.roles.includes("ADMIN"))
  );

  const [page, setPage] = useState(0);
  const { data: summary, isLoading: summaryLoading } = useProductReviewSummary(productId);
  const { data: reviewsPage, isLoading: reviewsLoading } = useProductReviews(productId, page);

  const createReviewMutation = useCreateReview(productId);
  const updateReviewMutation = useUpdateReview(productId);
  const deleteReviewMutation = useDeleteReview(productId);

  // Form state (used for both creating and editing)
  const [showForm, setShowForm] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const openCreateForm = () => {
    setEditingReview(null);
    setRating(5);
    setTitle("");
    setComment("");
    setFeedback(null);
    setShowForm(true);
  };

  const openEditForm = (review: Review) => {
    setEditingReview(review);
    setRating(review.rating);
    setTitle(review.title || "");
    setComment(review.comment);
    setFeedback(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setFeedback({ type: "error", text: "Please write your review comment." });
      return;
    }

    try {
      setFeedback(null);
      if (editingReview) {
        await updateReviewMutation.mutateAsync({
          reviewId: editingReview.id,
          input: { rating, title: title.trim() || undefined, comment: comment.trim() },
        });
        setFeedback({ type: "success", text: "Your review has been updated!" });
      } else {
        await createReviewMutation.mutateAsync({
          rating,
          title: title.trim() || undefined,
          comment: comment.trim(),
        });
        setFeedback({ type: "success", text: "Thank you! Your verified review has been published." });
      }
      setShowForm(false);
      setEditingReview(null);
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to save review.",
      });
    }
  };

  const handleDelete = async (reviewId: number) => {
    if (!window.confirm("Delete this review? This action cannot be undone.")) return;

    try {
      setFeedback(null);
      await deleteReviewMutation.mutateAsync(reviewId);
      setFeedback({ type: "success", text: "Review deleted successfully." });
      if (editingReview?.id === reviewId) {
        setShowForm(false);
        setEditingReview(null);
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to delete review.",
      });
    }
  };

  const avgRating = Number(summary?.averageRating || 0);
  const totalReviews = summary?.reviewCount || 0;
  const reviews = reviewsPage?.content || [];

  return (
    <section id="reviews-section" className="mt-14 border-t border-slate-200/80 pt-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700 mb-2">
            <ShieldCheckIcon className="w-3.5 h-3.5 text-indigo-600" />
            <span>100% Verified Buyer Feedback</span>
          </span>
          <h2 className="text-2xl font-black tracking-tight text-slate-900">
            Customer Reviews & Ratings
          </h2>
        </div>

        {user && summary?.canCurrentUserReview && !showForm && (
          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition cursor-pointer self-start sm:self-auto"
          >
            + Write a Verified Review
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`mb-6 rounded-2xl border p-4 text-xs font-semibold flex items-center justify-between ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckIcon className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircleIcon className="w-4 h-4 text-rose-600" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="p-1 cursor-pointer">
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Rating Overview & Breakdown */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
            {summaryLoading ? (
              <div className="h-44 rounded-2xl bg-slate-100 animate-pulse" />
            ) : (
              <>
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-black text-slate-900">
                    {avgRating.toFixed(1)}
                  </span>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <StarIcon
                          key={star}
                          className={`w-4 h-4 ${
                            star <= Math.round(avgRating)
                              ? "fill-amber-400 text-amber-400"
                              : "fill-slate-200 text-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs font-medium text-slate-500">
                      Based on {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>

                {/* 5-star to 1-star Breakdown Bars */}
                <div className="mt-6 space-y-2.5">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = Number(summary?.ratingBreakdown?.[String(star)] || 0);
                    const percent = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;

                    return (
                      <div key={star} className="flex items-center gap-2.5 text-xs">
                        <span className="w-8 font-bold text-slate-700">{star} ★</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-amber-400 transition-all duration-300"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="w-9 text-right text-[11px] font-semibold text-slate-500">
                          {percent}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Eligibility / Current User Review Prompt */}
            <div className="mt-6 border-t border-slate-100 pt-5 text-xs">
              {!user ? (
                <div className="space-y-2">
                  <p className="text-slate-500">
                    Purchased and received this product? Sign in to share your verified review.
                  </p>
                  <Link
                    to="/login"
                    className="inline-block rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600 transition"
                  >
                    Sign In to Review
                  </Link>
                </div>
              ) : summary?.myReview ? (
                <div className="space-y-2">
                  <p className="font-semibold text-emerald-700 flex items-center gap-1.5">
                    <CheckIcon className="w-4 h-4 text-emerald-600" />
                    <span>You reviewed this product</span>
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditForm(summary.myReview!)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 font-bold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                      <span>Edit My Review</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(summary.myReview!.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ) : summary?.canCurrentUserReview ? (
                <p className="text-emerald-700 font-semibold">
                  You have a delivered order for this item and can submit a verified review.
                </p>
              ) : (
                <p className="text-slate-500 leading-relaxed">
                  Only customers with a <strong>Delivered</strong> order for this product can post a verified review.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Review Form + Review Feed */}
        <div className="lg:col-span-8 space-y-6">
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm space-y-4 text-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  {editingReview ? "Edit Your Verified Review" : "Write a Verified Review"}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingReview(null);
                  }}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              {/* Interactive Star Picker */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Overall Rating *
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating ?? rating) >= star;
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
                          className={`w-7 h-7 ${
                            active
                              ? "fill-amber-400 text-amber-400"
                              : "fill-slate-200 text-slate-200"
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 font-bold text-slate-700">{rating} / 5</span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Review Headline (Optional)
                </label>
                <input
                  type="text"
                  maxLength={150}
                  placeholder="e.g. Excellent build quality and fast delivery"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Your Review *
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={2000}
                  placeholder="Share what you liked or disliked about this product..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingReview(null);
                  }}
                  className="rounded-xl px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createReviewMutation.isPending || updateReviewMutation.isPending}
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {createReviewMutation.isPending || updateReviewMutation.isPending
                    ? "Submitting..."
                    : editingReview
                    ? "Update Review"
                    : "Publish Review"}
                </button>
              </div>
            </form>
          )}

          {/* Reviews List */}
          {reviewsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="h-32 rounded-3xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <StarIcon className="w-10 h-10 mx-auto mb-3 text-slate-300 fill-slate-200" />
              <h3 className="text-base font-bold text-slate-800">No reviews yet</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                Be the first verified buyer to rate and review this product after delivery.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => {
                const isOwnReview = user && user.id === review.userId;

                return (
                  <div
                    key={review.id}
                    className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 text-xs">
                          {review.reviewerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {review.reviewerName}
                            </span>
                            {review.verifiedPurchase && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-600/20">
                                <CheckIcon className="w-3 h-3 text-emerald-600" />
                                Verified Purchase
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">
                            Reviewed on {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5 rounded-xl bg-amber-50 px-2.5 py-1 border border-amber-100">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <StarIcon
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= review.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "fill-slate-200 text-slate-200"
                              }`}
                            />
                          ))}
                        </div>

                        {(isOwnReview || isAdmin) && (
                          <div className="flex items-center gap-1">
                            {isOwnReview && (
                              <button
                                type="button"
                                onClick={() => openEditForm(review)}
                                title="Edit review"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                              >
                                <EditIcon className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDelete(review.id)}
                              title="Delete review"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            >
                              <TrashIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {review.title && (
                      <h4 className="text-sm font-bold text-slate-900">{review.title}</h4>
                    )}

                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {review.comment}
                    </p>
                  </div>
                );
              })}

              {/* Pagination */}
              {reviewsPage && reviewsPage.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button
                    type="button"
                    disabled={reviewsPage.first}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-semibold text-slate-500">
                    Page {reviewsPage.number + 1} of {reviewsPage.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={reviewsPage.last}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
