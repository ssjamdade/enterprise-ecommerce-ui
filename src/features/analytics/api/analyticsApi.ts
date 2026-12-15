import { api } from "../../../api/axios";
import type { ApiResponse } from "../../../types/api";
import type { AdminAnalytics, SellerAnalytics } from "../types/analytics";

export const getSellerAnalytics = async (): Promise<SellerAnalytics> => {
  const response = await api.get<ApiResponse<SellerAnalytics>>("/seller/analytics");
  return response.data.data;
};

export const getAdminAnalytics = async (): Promise<AdminAnalytics> => {
  const response = await api.get<ApiResponse<AdminAnalytics>>("/admin/analytics");
  return response.data.data;
};
