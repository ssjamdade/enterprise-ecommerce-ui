import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../auth/store/authStore";
import {
  getAvailableCoupons,
  validateCoupon,
  getAdminCoupons,
  createAdminCoupon,
  updateAdminCoupon,
  deleteAdminCoupon,
} from "../api/couponApi";
import type {
  Coupon,
  CreateCouponInput,
  ValidateCouponInput,
} from "../types/coupon";

export const ADMIN_COUPONS_QUERY_KEY = ["admin-coupons"] as const;
export const AVAILABLE_COUPONS_QUERY_KEY = ["available-coupons"] as const;

export function useAvailableCoupons() {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useQuery<Coupon[], Error>({
    queryKey: AVAILABLE_COUPONS_QUERY_KEY,
    queryFn: getAvailableCoupons,
    enabled: Boolean(accessToken),
  });
}

export function useValidateCoupon() {
  return useMutation({
    mutationFn: (input: ValidateCouponInput) => validateCoupon(input),
  });
}

export function useAdminCoupons() {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useQuery<Coupon[], Error>({
    queryKey: ADMIN_COUPONS_QUERY_KEY,
    queryFn: getAdminCoupons,
    enabled: Boolean(accessToken),
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCouponInput) => createAdminCoupon(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_COUPONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: AVAILABLE_COUPONS_QUERY_KEY });
    },
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: CreateCouponInput }) =>
      updateAdminCoupon(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_COUPONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: AVAILABLE_COUPONS_QUERY_KEY });
    },
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteAdminCoupon(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_COUPONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: AVAILABLE_COUPONS_QUERY_KEY });
    },
  });
}
