import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../auth/store/authStore";
import {
  getProductReviews,
  getProductReviewSummary,
  createProductReview,
  updateProductReview,
  deleteProductReview,
} from "../api/reviewApi";
import type { Review, ReviewSummary, CreateReviewInput } from "../types/review";
import type { PageResponse } from "../../../types/api";

export function useProductReviews(productId: number | undefined, page = 0) {
  return useQuery<PageResponse<Review>, Error>({
    queryKey: ["product-reviews", productId, page],
    queryFn: () => getProductReviews(productId!, page, 10),
    enabled: typeof productId === "number" && !isNaN(productId) && productId > 0,
  });
}

export function useProductReviewSummary(productId: number | undefined) {
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const actingRole = useAuthStore((state) => state.actingRole);

  return useQuery<ReviewSummary, Error>({
    queryKey: ["product-review-summary", productId, userId, actingRole],
    queryFn: () => getProductReviewSummary(productId!),
    enabled: typeof productId === "number" && !isNaN(productId) && productId > 0,
  });
}

function invalidateReviewQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  productId: number
) {
  queryClient.invalidateQueries({ queryKey: ["product-reviews", productId] });
  queryClient.invalidateQueries({ queryKey: ["product-review-summary", productId] });
  queryClient.invalidateQueries({ queryKey: ["product", productId] });
  queryClient.invalidateQueries({ queryKey: ["products"] });
}

export function useCreateReview(productId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateReviewInput) => createProductReview(productId, input),
    onSuccess: () => invalidateReviewQueries(queryClient, productId),
  });
}

export function useUpdateReview(productId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reviewId, input }: { reviewId: number; input: CreateReviewInput }) =>
      updateProductReview(reviewId, input),
    onSuccess: () => invalidateReviewQueries(queryClient, productId),
  });
}

export function useDeleteReview(productId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: number) => deleteProductReview(reviewId),
    onSuccess: () => invalidateReviewQueries(queryClient, productId),
  });
}
