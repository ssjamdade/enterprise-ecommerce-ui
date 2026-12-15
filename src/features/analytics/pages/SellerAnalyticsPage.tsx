import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/Footer";
import { useAuthStore } from "../../auth/store/authStore";
import { checkSellerStatus, getMyKyc } from "../../seller/api/sellerKycApi";
import type { SellerKyc } from "../../seller/types/sellerKyc";
import { useSellerAnalytics, useQuickRestock } from "../hooks/useAnalytics";
import {
  LowStockAlertsCard,
  OrderStatusBreakdownCard,
  RevenueTrendChart,
  TopSellingProductsCard,
} from "../components/AnalyticsVisuals";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  StarIcon,
  TruckIcon,
} from "../../../components/common/Icons";

export default function SellerAnalyticsPage() {
  const [loadingGate, setLoadingGate] = useState(true);
  const [isApprovedSeller, setIsApprovedSeller] = useState(false);
  const [kycData, setKycData] = useState<SellerKyc | null>(null);
  const [restockingProductId, setRestockingProductId] = useState<number | null>(null);
  const [actionBanner, setActionBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const verifySeller = async () => {
      try {
        setLoadingGate(true);
        const approved = await checkSellerStatus();
        setIsApprovedSeller(approved);
        if (approved) {
          useAuthStore.getState().setActingRole("SELLER");
          const kyc = await getMyKyc();
          setKycData(kyc);
        }
      } catch {
        setIsApprovedSeller(false);
      } finally {
        setLoadingGate(false);
      }
    };
    verifySeller();
  }, []);

  const {
    data: analytics,
    isLoading: analyticsLoading,
    isError,
    refetch,
    isFetching,
  } = useSellerAnalytics(isApprovedSeller);

  const restockMutation = useQuickRestock();

  const handleRestock = async (productId: number, quantity: number) => {
    setActionBanner(null);
    setRestockingProductId(productId);
    try {
      const updated = await restockMutation.mutateAsync({ productId, quantity });
      setActionBanner({
        type: "success",
        text: `Updated stock for "${updated.name}" to ${updated.quantity} units.`,
      });
    } catch (err: any) {
      setActionBanner({
        type: "error",
        text: err?.response?.data?.message || "Failed to update product stock.",
      });
    } finally {
      setRestockingProductId(null);
    }
  };

  if (loadingGate) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </main>
      </div>
    );
  }

  if (!isApprovedSeller) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="max-w-md w-full rounded-3xl bg-white p-8 shadow-sm border border-slate-200 text-center">
            <ShieldCheckIcon className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900">Approved Sellers Only</h2>
            <p className="mt-2 text-sm text-slate-500">
              Complete and verify your Seller KYC to unlock storefront analytics and inventory alerts.
            </p>
            <Link
              to="/seller/kyc"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition"
            >
              <span>Check KYC Status</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Seller Portal Sub-Nav Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <Link
            to="/seller/products"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <ShoppingBagIcon className="w-4 h-4 text-slate-500" />
            <span>My Products</span>
          </Link>
          <Link
            to="/seller/orders"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <TruckIcon className="w-4 h-4 text-slate-500" />
            <span>Customer Orders</span>
          </Link>
          <Link
            to="/seller/analytics"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/30"
          >
            <svg className="w-4 h-4 text-indigo-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <span>Analytics &amp; Alerts</span>
          </Link>
        </div>

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Seller Analytics &amp; Stock Alerts
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Store:{" "}
              <span className="font-semibold text-slate-800">
                {kycData?.storeName || "My Store"}
              </span>{" "}
              {kycData?.companyName ? `(${kycData.companyName})` : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50 transition self-start sm:self-auto cursor-pointer"
          >
            <RefreshCwIcon className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
            <span>{isFetching ? "Refreshing..." : "Refresh Metrics"}</span>
          </button>
        </div>

        {actionBanner && (
          <div
            className={`mb-6 rounded-2xl border p-4 text-xs font-semibold flex items-center justify-between ${
              actionBanner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            <span>{actionBanner.text}</span>
            <button
              type="button"
              onClick={() => setActionBanner(null)}
              className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {analyticsLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-3xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : isError || !analytics ? (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center">
            <AlertCircleIcon className="mx-auto mb-2 h-8 w-8 text-rose-500" />
            <p className="text-sm font-bold text-rose-800">
              Unable to load seller analytics right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 4 KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Paid Store Revenue
                </p>
                <p className="mt-2 text-2xl font-black text-slate-900">
                  ₹{Number(analytics.totalRevenue || 0).toLocaleString("en-IN")}
                </p>
                <p className="mt-1.5 text-xs font-medium text-emerald-600">
                  Across {analytics.totalOrders} orders ({analytics.deliveredOrders} delivered)
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Fulfillment Pipeline
                </p>
                <p className="mt-2 text-2xl font-black text-slate-900">
                  {analytics.pendingFulfillmentOrders}
                  <span className="ml-1.5 text-sm font-semibold text-slate-400">to ship</span>
                </p>
                <p className="mt-1.5 text-xs font-medium text-sky-600">
                  {analytics.shippedOrders} currently in transit
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Low-Stock Alerts
                </p>
                <p
                  className={`mt-2 text-2xl font-black ${
                    analytics.lowStockCount > 0 ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {analytics.lowStockCount}
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  {analytics.outOfStockCount} out of stock · {analytics.activeProducts}/
                  {analytics.totalProducts} active
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Customer Rating
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <p className="text-2xl font-black text-slate-900">
                    {Number(analytics.averageProductRating || 0).toFixed(1)}
                  </p>
                  <StarIcon className="h-5 w-5 fill-amber-400 text-amber-400" />
                </div>
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  Avg rating across your catalog
                </p>
              </div>
            </div>

            {/* Revenue Trend & Order Status */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <RevenueTrendChart
                  title="7-Day Revenue Trend"
                  subtitle="Paid earnings from your storefront line items"
                  points={analytics.revenueTrend}
                />
              </div>
              <OrderStatusBreakdownCard
                breakdown={analytics.orderStatusBreakdown}
                totalOrders={analytics.totalOrders}
              />
            </div>

            {/* Low Stock Alerts & Top Products */}
            <LowStockAlertsCard
              alerts={analytics.lowStockAlerts}
              allowQuickRestock
              onRestock={handleRestock}
              restockingProductId={restockingProductId}
            />

            <TopSellingProductsCard products={analytics.topSellingProducts} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
