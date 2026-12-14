export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface OrderItem {
  productId: number;
  productName: string;
  sellerId?: number;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  userId: number;
  subtotalAmount?: number;
  discountAmount?: number;
  couponCode?: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  shippingFullName: string;
  shippingPhone: string;
  shippingAddressLine: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  shippingCountry: string;
  trackingNumber?: string;
  carrierName?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  createdAt?: string;
}

export interface CreateOrderRequest {
  addressId: number;
  couponCode?: string;
}

export interface CancelOrderRequest {
  reason?: string;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  trackingNumber?: string;
  carrierName?: string;
  reason?: string;
}
