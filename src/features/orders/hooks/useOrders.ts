import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../auth/store/authStore";
import {
  createOrder as createOrderApi,
  getOrderById as getOrderByIdApi,
  getMyOrders as getMyOrdersApi,
  cancelOrder as cancelOrderApi,
  getSellerOrders as getSellerOrdersApi,
  updateOrderStatus as updateOrderStatusApi,
  getAdminOrders as getAdminOrdersApi,
  confirmOrderPayment as confirmOrderPaymentApi,
} from "../api/orderApi";
import { CART_QUERY_KEY } from "../../cart/hooks/useCart";
import type {
  Order,
  CreateOrderRequest,
  CancelOrderRequest,
  UpdateOrderStatusRequest,
} from "../types/order";

export const ORDERS_QUERY_KEY = ["orders"] as const;
export const SELLER_ORDERS_QUERY_KEY = ["seller-orders"] as const;
export const ADMIN_ORDERS_QUERY_KEY = ["admin-orders"] as const;

export function useMyOrders() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<Order[], Error>({
    queryKey: ORDERS_QUERY_KEY,
    queryFn: getMyOrdersApi,
    enabled: Boolean(accessToken),
  });
}

export function useSellerOrders(enabled = true) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<Order[], Error>({
    queryKey: SELLER_ORDERS_QUERY_KEY,
    queryFn: getSellerOrdersApi,
    enabled: Boolean(accessToken) && enabled,
  });
}

export function useAdminOrders() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<Order[], Error>({
    queryKey: ADMIN_ORDERS_QUERY_KEY,
    queryFn: getAdminOrdersApi,
    enabled: Boolean(accessToken),
  });
}

export function useOrder(id: number | undefined) {
  return useQuery<Order, Error>({
    queryKey: ["order", id],
    queryFn: () => {
      if (!id) throw new Error("Order ID is required");
      return getOrderByIdApi(id);
    },
    enabled: typeof id === "number" && !isNaN(id) && id > 0,
    refetchOnMount: "always",
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data && data.status === "PENDING" && data.paymentStatus === "PENDING") {
        return 2000;
      }
      return false;
    },
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateOrderRequest) => createOrderApi(request),
    onSuccess: (newOrder) => {
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      queryClient.setQueryData(["order", newOrder.id], newOrder);
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, request }: { id: number; request?: CancelOrderRequest }) =>
      cancelOrderApi(id, request),
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(["order", updatedOrder.id], updatedOrder);
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: SELLER_ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, request }: { id: number; request: UpdateOrderStatusRequest }) =>
      updateOrderStatusApi(id, request),
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(["order", updatedOrder.id], updatedOrder);
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: SELLER_ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
    },
  });
}

export function useConfirmOrderPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => confirmOrderPaymentApi(id),
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(["order", updatedOrder.id], updatedOrder);
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: SELLER_ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
    },
  });
}
