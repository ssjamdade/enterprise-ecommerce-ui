import { api, publicApi } from "../../../api/axios";
import { useAuthStore } from "../../auth/store/authStore";
import type { ApiResponse, PageResponse } from "../../../types/api";
import type { Review, ReviewSummary, CreateReviewInput } from "../types/review";

export const getProductReviews = async (
  productId: number,
  page = 0,
  size = 10
): Promise<PageResponse<Review>> => {
  const response = await publicApi.get<ApiResponse<PageResponse<Review>>>(
    `/products/${productId}/reviews`,
    { params: { page, size } }
  );
  return response.data.data;
};

export const getProductReviewSummary = async (
  productId: number
): Promise<ReviewSummary> => {
  const hasToken = Boolean(useAuthStore.getState().accessToken);
  const client = hasToken ? api : publicApi;
  const response = await client.get<ApiResponse<ReviewSummary>>(
    `/products/${productId}/reviews/summary`
  );
  return response.data.data;
};

export const createProductReview = async (
  productId: number,
  input: CreateReviewInput
): Promise<Review> => {
  const response = await api.post<ApiResponse<Review>>(
    `/products/${productId}/reviews`,
    input
  );
  return response.data.data;
};

export const updateProductReview = async (
  reviewId: number,
  input: CreateReviewInput
): Promise<Review> => {
  const response = await api.put<ApiResponse<Review>>(
    `/reviews/${reviewId}`,
    input
  );
  return response.data.data;
};

export const deleteProductReview = async (reviewId: number): Promise<void> => {
  await api.delete<ApiResponse<void>>(`/reviews/${reviewId}`);
};
