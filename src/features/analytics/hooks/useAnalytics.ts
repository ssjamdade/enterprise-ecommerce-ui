import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../auth/store/authStore";
import { getAdminAnalytics, getSellerAnalytics } from "../api/analyticsApi";
import { updateProductStock } from "../../products/api/productApi";
import type { AdminAnalytics, SellerAnalytics } from "../types/analytics";

export const SELLER_ANALYTICS_KEY = ["seller-analytics"] as const;
export const ADMIN_ANALYTICS_KEY = ["admin-analytics"] as const;

export function useSellerAnalytics(enabled = true) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<SellerAnalytics, Error>({
    queryKey: SELLER_ANALYTICS_KEY,
    queryFn: getSellerAnalytics,
    enabled: Boolean(accessToken) && enabled,
  });
}

export function useAdminAnalytics() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<AdminAnalytics, Error>({
    queryKey: ADMIN_ANALYTICS_KEY,
    queryFn: getAdminAnalytics,
    enabled: Boolean(accessToken),
  });
}

export function useQuickRestock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: number; quantity: number }) =>
      updateProductStock(productId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SELLER_ANALYTICS_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_ANALYTICS_KEY });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
