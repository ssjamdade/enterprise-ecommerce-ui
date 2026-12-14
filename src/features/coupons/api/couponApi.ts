import { api } from "../../../api/axios";
import type { ApiResponse } from "../../../types/api";
import type {
  Coupon,
  CreateCouponInput,
  ValidateCouponInput,
  CouponValidationResult,
} from "../types/coupon";

export const getAvailableCoupons = async (): Promise<Coupon[]> => {
  const response = await api.get<ApiResponse<Coupon[]>>("/coupons/available");
  return response.data.data;
};

export const validateCoupon = async (
  input: ValidateCouponInput
): Promise<CouponValidationResult> => {
  const response = await api.post<ApiResponse<CouponValidationResult>>(
    "/coupons/validate",
    input
  );
  return response.data.data;
};

export const getAdminCoupons = async (): Promise<Coupon[]> => {
  const response = await api.get<ApiResponse<Coupon[]>>("/admin/coupons");
  return response.data.data;
};

export const createAdminCoupon = async (
  input: CreateCouponInput
): Promise<Coupon> => {
  const response = await api.post<ApiResponse<Coupon>>("/admin/coupons", input);
  return response.data.data;
};

export const updateAdminCoupon = async (
  id: number,
  input: CreateCouponInput
): Promise<Coupon> => {
  const response = await api.put<ApiResponse<Coupon>>(
    `/admin/coupons/${id}`,
    input
  );
  return response.data.data;
};

export const deleteAdminCoupon = async (id: number): Promise<void> => {
  await api.delete<ApiResponse<void>>(`/admin/coupons/${id}`);
};
