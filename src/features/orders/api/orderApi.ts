import { api } from "../../../api/axios";
import type { ApiResponse } from "../../../types/api";
import type {
  Order,
  CreateOrderRequest,
  CancelOrderRequest,
  UpdateOrderStatusRequest,
} from "../types/order";

/**
 * Create a new order from current cart items with shipping address
 */
export const createOrder = async (request: CreateOrderRequest): Promise<Order> => {
  const response = await api.post<ApiResponse<Order>>("/orders", request);
  return response.data.data;
};

/**
 * Fetch specific order details by ID
 */
export const getOrderById = async (id: number): Promise<Order> => {
  const response = await api.get<ApiResponse<Order>>(`/orders/${id}`);
  return response.data.data;
};

/**
 * Fetch authenticated user's order history
 */
export const getMyOrders = async (): Promise<Order[]> => {
  const response = await api.get<ApiResponse<Order[]>>("/orders/my-orders");
  return response.data.data;
};

/**
 * Cancel an order (customer, seller, or admin)
 */
export const cancelOrder = async (
  id: number,
  request?: CancelOrderRequest
): Promise<Order> => {
  const response = await api.post<ApiResponse<Order>>(
    `/orders/${id}/cancel`,
    request || {}
  );
  return response.data.data;
};

/**
 * Fetch orders containing items belonging to the current seller
 */
export const getSellerOrders = async (): Promise<Order[]> => {
  const response = await api.get<ApiResponse<Order[]>>("/orders/seller-orders");
  return response.data.data;
};

/**
 * Update order fulfillment status (seller or admin)
 */
export const updateOrderStatus = async (
  id: number,
  request: UpdateOrderStatusRequest
): Promise<Order> => {
  const response = await api.patch<ApiResponse<Order>>(
    `/orders/${id}/status`,
    request
  );
  return response.data.data;
};

/**
 * Fetch all platform orders (admin only)
 */
export const getAdminOrders = async (): Promise<Order[]> => {
  const response = await api.get<ApiResponse<Order[]>>("/admin/orders");
  return response.data.data;
};

/**
 * Confirm / mark payment paid for a pending order (admin only, for COD/dev test orders)
 */
export const confirmOrderPayment = async (id: number): Promise<Order> => {
  const response = await api.post<ApiResponse<Order>>(
    `/admin/orders/${id}/confirm-payment`
  );
  return response.data.data;
};
