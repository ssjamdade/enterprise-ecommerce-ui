import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/Footer";
import { useAuthStore } from "../../auth/store/authStore";
import { useMyOrders, useCancelOrder } from "../hooks/useOrders";
import OrderStatusStepper from "../components/OrderStatusStepper";
import ReviewModal from "../../reviews/components/ReviewModal";
import { getProductReviewSummary } from "../../reviews/api/reviewApi";
import type { Review } from "../../reviews/types/review";
import type { Order } from "../types/order";
import {
  ShoppingBagIcon,
  TruckIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  CloseIcon,
  AlertCircleIcon,
  CheckIcon,
} from "../../../components/common/Icons";

export default function OrderHistoryPage() {
  const { user, actingRole, setActingRole } = useAuthStore();
  const { data: orders = [], isLoading } = useMyOrders();
  const cancelOrderMutation = useCancelOrder();

  useEffect(() => {
    if (actingRole === "SELLER") {
      setActingRole("CUSTOMER");
    }
  }, [actingRole, setActingRole]);

  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [bannerMsg, setBannerMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Review Popup State
  const [reviewTarget, setReviewTarget] = useState<{
    productId: number;
    productName: string;
    existingReview: Review | null;
  } | null>(null);
  const [openingReviewForProductId, setOpeningReviewForProductId] = useState<number | null>(null);

  const handleOpenReviewPopup = async (productId: number, productName: string) => {
    try {
      setOpeningReviewForProductId(productId);
      setBannerMsg(null);
      const summary = await getProductReviewSummary(productId);
      setReviewTarget({
        productId,
        productName,
        existingReview: summary.myReview || null,
      });
    } catch {
      // Even if summary prefetch fails, still open modal so user can submit
      setReviewTarget({
        productId,
        productName,
        existingReview: null,
      });
    } finally {
      setOpeningReviewForProductId(null);
    }
  };

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderToCancel) return;

    try {
      setBannerMsg(null);
      await cancelOrderMutation.mutateAsync({
        id: orderToCancel.id,
        request: { reason: cancelReason.trim() || "Cancelled by customer" },
      });
      setBannerMsg({
        type: "success",
        text: `Order #${orderToCancel.id} has been cancelled and inventory has been released.`,
      });
      setOrderToCancel(null);
      setCancelReason("");
    } catch (err: any) {
      setBannerMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to cancel order.",
      });
      setOrderToCancel(null);
    }
  };

  const canCancel = (status: Order["status"]) =>
    status === "PENDING" || status === "CONFIRMED" || status === "PROCESSING";

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center p-6 text-center">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Sign in to view orders</h2>
            <p className="mt-2 text-xs text-slate-500">
              Please sign in to your account to review your past purchases and track deliveries.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-block rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-indigo-600 transition"
            >
              Sign In
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Order History
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Track shipments, review receipts, rate delivered products, or cancel eligible orders.
          </p>
        </div>

        {bannerMsg && (
          <div
            className={`mb-6 rounded-2xl border p-4 text-xs font-semibold flex items-center justify-between shadow-xs ${
              bannerMsg.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {bannerMsg.type === "success" ? (
                <CheckIcon className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircleIcon className="w-4 h-4 text-rose-600" />
              )}
              <span>{bannerMsg.text}</span>
            </div>
            <button
              onClick={() => setBannerMsg(null)}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-36 rounded-3xl bg-slate-200 animate-shimmer" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <ShoppingBagIcon className="w-8 h-8" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">No orders yet</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              You haven't placed any orders yet. Discover our latest items and get started.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-indigo-600 transition"
            >
              <span>Explore Products</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const isPaid = order.paymentStatus === "PAID";
              const isRefunded = order.paymentStatus === "REFUNDED";
              const isDelivered = order.status === "DELIVERED";
              const isCancelled = order.status === "CANCELLED";

              return (
                <div
                  key={order.id}
                  className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition hover:border-slate-300"
                >
                  {/* Order Card Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/60 px-6 py-4">
                    <div className="flex flex-wrap items-center gap-5 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Order Number
                        </span>
                        <span className="font-extrabold text-slate-900">#{order.id}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Total Amount
                        </span>
                        <span className="font-extrabold text-slate-900">
                          ₹{order.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </span>
                        {order.discountAmount && order.discountAmount > 0 && (
                          <span className="ml-1.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            Saved ₹{order.discountAmount.toLocaleString("en-IN")} ({order.couponCode})
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Ship To
                        </span>
                        <span className="font-bold text-slate-700">{order.shippingFullName}</span>
                      </div>
                      {order.createdAt && (
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Placed On
                          </span>
                          <span className="font-semibold text-slate-600">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Status Pills */}
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          isCancelled
                            ? "bg-rose-50 text-rose-700"
                            : isDelivered
                            ? "bg-indigo-50 text-indigo-700"
                            : order.status === "SHIPPED"
                            ? "bg-sky-50 text-sky-700"
                            : order.status === "CONFIRMED" || order.status === "PROCESSING"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {order.status}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isPaid
                            ? "bg-emerald-100 text-emerald-800"
                            : isRefunded
                            ? "bg-violet-100 text-violet-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  {/* Visual Lifecycle Stepper */}
                  <div className="px-6 pt-5 pb-2">
                    <OrderStatusStepper order={order} />
                  </div>

                  {/* Order Items */}
                  <div className="px-6 py-4 divide-y divide-slate-100">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 font-bold text-slate-500 text-[10px]">
                            {item.quantity}x
                          </span>
                          <div>
                            <Link
                              to={`/products/${item.productId}`}
                              className="font-bold text-slate-900 hover:text-indigo-600 transition"
                            >
                              {item.productName}
                            </Link>
                            <p className="text-[11px] text-slate-400">
                              ₹{item.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })} each
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {isDelivered && (
                            <button
                              type="button"
                              disabled={openingReviewForProductId === item.productId}
                              onClick={() =>
                                handleOpenReviewPopup(item.productId, item.productName)
                              }
                              className="rounded-lg bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-700 border border-amber-200 hover:bg-amber-100 transition cursor-pointer disabled:opacity-50"
                            >
                              {openingReviewForProductId === item.productId
                                ? "Opening..."
                                : "★ Write a Review"}
                            </button>
                          )}
                          <span className="font-bold text-slate-900">
                            ₹{item.subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Card Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/30 px-6 py-3 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <TruckIcon className="w-4 h-4 text-indigo-600" />
                      <span>Delivery Address: {order.shippingCity}, {order.shippingState}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      {canCancel(order.status) && (
                        <button
                          type="button"
                          onClick={() => {
                            setOrderToCancel(order);
                            setCancelReason("");
                          }}
                          className="font-bold text-rose-600 hover:text-rose-800 transition cursor-pointer"
                        >
                          Cancel Order
                        </button>
                      )}
                      <Link
                        to={`/orders/${order.id}/confirmation`}
                        className="flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800 transition"
                      >
                        <span>View Receipt</span>
                        <ChevronRightIcon className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Review Popup Modal */}
      {reviewTarget && (
        <ReviewModal
          isOpen={true}
          productId={reviewTarget.productId}
          productName={reviewTarget.productName}
          existingReview={reviewTarget.existingReview}
          onClose={() => setReviewTarget(null)}
          onSuccess={(msg) => setBannerMsg({ type: "success", text: msg })}
        />
      )}

      {/* Cancel Order Modal */}
      {orderToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Cancel Order #{orderToCancel.id}
              </h3>
              <button
                onClick={() => setOrderToCancel(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCancel} className="mt-4 space-y-4 text-xs">
              <p className="text-slate-600 leading-relaxed">
                Are you sure you want to cancel this order?{" "}
                {orderToCancel.paymentStatus === "PAID"
                  ? "Your payment will be marked for refund and product stock will be restored."
                  : "Reserved inventory for this order will be released immediately."}
              </p>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Reason for Cancellation (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Ordered by mistake, found better price, changing delivery address..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setOrderToCancel(null)}
                  className="rounded-xl px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelOrderMutation.isPending}
                  className="rounded-xl bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {cancelOrderMutation.isPending ? "Cancelling..." : "Confirm Cancellation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
