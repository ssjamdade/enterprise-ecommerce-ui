export interface DailyRevenuePoint {
  date: string;
  revenue: number;
  orderCount: number;
}

export interface TopProductMetric {
  productId: number;
  productName: string;
  sku: string;
  unitsSold: number;
  revenue: number;
  currentStock: number;
  averageRating: number;
}

export interface LowStockProductMetric {
  productId: number;
  productName: string;
  sku: string;
  categoryName: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
  active: boolean;
}

export interface SellerAnalytics {
  totalRevenue: number;
  totalOrders: number;
  pendingFulfillmentOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  totalProducts: number;
  activeProducts: number;
  outOfStockCount: number;
  lowStockCount: number;
  averageProductRating: number;
  revenueTrend: DailyRevenuePoint[];
  orderStatusBreakdown: Record<string, number>;
  topSellingProducts: TopProductMetric[];
  lowStockAlerts: LowStockProductMetric[];
}

export interface AdminAnalytics {
  totalGmv: number;
  totalDiscountsGiven: number;
  totalOrders: number;
  paidOrders: number;
  cancelledOrders: number;
  totalUsers: number;
  approvedSellers: number;
  pendingKycCount: number;
  actionRequiredKycCount: number;
  totalProducts: number;
  activeProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  activeCouponsCount: number;
  revenueTrend: DailyRevenuePoint[];
  orderStatusBreakdown: Record<string, number>;
  topSellingProducts: TopProductMetric[];
  lowStockAlerts: LowStockProductMetric[];
}
