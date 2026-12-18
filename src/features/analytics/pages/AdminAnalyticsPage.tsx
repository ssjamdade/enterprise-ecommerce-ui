import { useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/Footer";
import { useAuthStore } from "../../auth/store/authStore";
import { useAdminAnalytics } from "../hooks/useAnalytics";
import {
  LowStockAlertsCard,
  OrderStatusBreakdownCard,
  RevenueTrendChart,
  TopSellingProductsCard,
} from "../components/AnalyticsVisuals";
import {
  AlertCircleIcon,
  FilterIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
} from "../../../components/common/Icons";

export default function AdminAnalyticsPage() {
  useEffect(() => {
    useAuthStore.getState().setActingRole("ADMIN");
  }, []);

  const { data: analytics, isLoading, isError, refetch, isFetching } = useAdminAnalytics();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Admin Portal Sub-Nav Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <Link
            to="/admin/analytics"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/30"
          >
            <svg className="w-4 h-4 text-indigo-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <span>Platform Analytics</span>
          </Link>
          <Link
            to="/admin/kyc"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <ShieldCheckIcon className="w-4 h-4 text-slate-500" />
            <span>Seller KYC Approvals</span>
          </Link>
          <Link
            to="/admin/categories"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <FilterIcon className="w-4 h-4 text-slate-500" />
            <span>Product Categories</span>
          </Link>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <TruckIcon className="w-4 h-4 text-slate-500" />
            <span>Platform Orders</span>
          </Link>
          <Link
            to="/admin/coupons"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <SparklesIcon className="w-4 h-4 text-slate-500" />
            <span>Promo Coupons</span>
          </Link>
          <Link
            to="/admin/notifications"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            <span>Email Queue</span>
          </Link>
        </div>

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Platform Analytics &amp; Operations
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Real-time GMV, seller compliance queue, catalog health, and low-stock monitoring.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50 transition self-start sm:self-auto cursor-pointer"
          >
            <RefreshCwIcon className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
            <span>{isFetching ? "Refreshing..." : "Refresh Dashboard"}</span>
          </button>
        </div>

        {isLoading ? (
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
              Unable to load platform analytics right now.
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
                  Platform GMV (Paid)
                </p>
                <p className="mt-2 text-2xl font-black text-slate-900">
                  ₹{Number(analytics.totalGmv || 0).toLocaleString("en-IN")}
                </p>
                <p className="mt-1.5 text-xs font-medium text-emerald-600">
                  ₹{Number(analytics.totalDiscountsGiven || 0).toLocaleString("en-IN")} coupon discounts given
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Order Volume
                </p>
                <p className="mt-2 text-2xl font-black text-slate-900">
                  {analytics.totalOrders}
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  {analytics.paidOrders} paid · {analytics.cancelledOrders} cancelled (
                  {analytics.totalOrders > 0
                    ? Math.round((analytics.cancelledOrders / analytics.totalOrders) * 100)
                    : 0}
                  %)
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Users &amp; Seller KYC
                </p>
                <p className="mt-2 text-2xl font-black text-slate-900">
                  {analytics.totalUsers}
                  <span className="ml-1.5 text-sm font-semibold text-slate-400">users</span>
                </p>
                <p className="mt-1.5 text-xs font-medium text-indigo-600">
                  {analytics.approvedSellers} sellers ·{" "}
                  <Link to="/admin/kyc" className="underline font-bold">
                    {analytics.pendingKycCount} pending KYC
                  </Link>
                  {analytics.actionRequiredKycCount > 0
                    ? ` (${analytics.actionRequiredKycCount} action req.)`
                    : ""}
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Catalog &amp; Coupons
                </p>
                <p className="mt-2 text-2xl font-black text-slate-900">
                  {analytics.activeProducts}
                  <span className="ml-1.5 text-sm font-semibold text-slate-400">
                    / {analytics.totalProducts} active
                  </span>
                </p>
                <p className="mt-1.5 text-xs font-medium text-rose-600">
                  {analytics.lowStockCount} low stock ({analytics.outOfStockCount} out) ·{" "}
                  <Link to="/admin/coupons" className="text-emerald-700 underline font-bold">
                    {analytics.activeCouponsCount} coupons
                  </Link>
                </p>
              </div>
            </div>

            {/* Revenue Trend & Order Status */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <RevenueTrendChart
                  title="7-Day Platform GMV Trend"
                  subtitle="Daily paid order gross volume"
                  points={analytics.revenueTrend}
                />
              </div>
              <OrderStatusBreakdownCard
                breakdown={analytics.orderStatusBreakdown}
                totalOrders={analytics.totalOrders}
              />
            </div>

            {/* Platform Low Stock Alerts & Top Products */}
            <LowStockAlertsCard alerts={analytics.lowStockAlerts} />

            <TopSellingProductsCard products={analytics.topSellingProducts} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
