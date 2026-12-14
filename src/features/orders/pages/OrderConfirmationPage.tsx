import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/Footer";
import { useOrder, useCancelOrder } from "../hooks/useOrders";
import OrderStatusStepper from "../components/OrderStatusStepper";
import {
  CheckIcon,
  TruckIcon,
  ArrowRightIcon,
  AlertCircleIcon,
} from "../../../components/common/Icons";

export default function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const orderId = id ? Number(id) : undefined;

  const { data: order, isLoading, isError } = useOrder(orderId);
  const cancelOrderMutation = useCancelOrder();
  const [cancelFeedback, setCancelFeedback] = useState<string | null>(null);

  const handleQuickCancel = async () => {
    if (!order) return;
    if (!window.confirm(`Cancel Order #${order.id}?`)) return;
    try {
      await cancelOrderMutation.mutateAsync({
        id: order.id,
        request: { reason: "Cancelled by customer from order receipt" },
      });
      setCancelFeedback("Order cancelled successfully.");
    } catch (err: any) {
      setCancelFeedback(err.response?.data?.message || "Unable to cancel order.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 animate-pulse">
          <div className="h-64 rounded-3xl bg-slate-200 animate-shimmer" />
        </main>
        <Footer />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center p-6 text-center">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Order Not Found</h2>
            <p className="mt-2 text-xs text-slate-500">
              We couldn't retrieve details for this order.
            </p>
            <Link
              to="/orders"
              className="mt-6 inline-block rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white"
            >
              View Order History
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isCancelled = order.status === "CANCELLED";
  const isPendingPayment = order.status === "PENDING" && order.paymentStatus === "PENDING";
  const canCancel =
    order.status === "PENDING" ||
    order.status === "CONFIRMED" ||
    order.status === "PROCESSING";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm text-center">
          {/* Status Icon */}
          {isCancelled ? (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-8 ring-rose-50/50">
              <AlertCircleIcon className="w-8 h-8 text-rose-600" />
            </div>
          ) : isPendingPayment ? (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/50">
              <AlertCircleIcon className="w-8 h-8 text-amber-600" />
            </div>
          ) : (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
              <CheckIcon className="w-8 h-8 text-emerald-600" />
            </div>
          )}

          <span
            className={`mt-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${
              isCancelled
                ? "bg-rose-50 text-rose-700"
                : isPendingPayment
                ? "bg-amber-50 text-amber-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {isPendingPayment && (
              <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
            )}
            <span>Order Status: {order.status}</span>
          </span>

          <h1 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900">
            {isCancelled
              ? "Order Cancelled"
              : isPendingPayment
              ? "Order Placed (Awaiting Payment)"
              : "Thank you for your order!"}
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Order <strong>#{order.id}</strong>{" "}
            {isCancelled
              ? "has been cancelled."
              : "is registered in our system and tracked below."}
          </p>

          {cancelFeedback && (
            <div className="mt-4 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700">
              {cancelFeedback}
            </div>
          )}

          {/* Lifecycle Progress */}
          <div className="mt-6 text-left">
            <OrderStatusStepper order={order} />
          </div>

          {/* Delivery & Payment Info Grid */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Shipping Destination
              </span>
              <p className="mt-1 text-xs font-bold text-slate-800">{order.shippingFullName}</p>
              <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                {order.shippingAddressLine}, {order.shippingCity}, {order.shippingState} - {order.shippingPincode}
              </p>
              <p className="mt-1 text-xs text-slate-400">Phone: {order.shippingPhone}</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Payment Status
              </span>
              <p className="mt-1 text-xs font-bold text-slate-800">
                Status:{" "}
                <span
                  className={`uppercase font-black ${
                    order.paymentStatus === "PAID"
                      ? "text-emerald-600"
                      : order.paymentStatus === "REFUNDED"
                      ? "text-violet-600"
                      : "text-amber-600"
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </p>
              {order.discountAmount && order.discountAmount > 0 ? (
                <div className="mt-1 space-y-0.5 text-xs text-slate-500">
                  <p>
                    Subtotal: ₹{(order.subtotalAmount ?? order.totalAmount + order.discountAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-emerald-600 font-semibold">
                    Promo ({order.couponCode}): −₹{order.discountAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </p>
                  <p>
                    Total Amount: <strong className="text-slate-900">₹{order.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
                  </p>
                </div>
              ) : (
                <p className="mt-1 text-xs text-slate-500">
                  Total Amount: <strong>₹{order.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
                </p>
              )}
              <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                <TruckIcon className="w-3.5 h-3.5 text-indigo-600" />
                <span>
                  {order.deliveredAt
                    ? `Delivered on ${new Date(order.deliveredAt).toLocaleDateString()}`
                    : order.shippedAt
                    ? `Shipped on ${new Date(order.shippedAt).toLocaleDateString()}`
                    : "Estimated dispatch within 24 hours of confirmation"}
                </span>
              </div>
            </div>
          </div>

          {/* Items Purchased List */}
          <div className="mt-8 border-t border-slate-100 pt-6 text-left">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Items in this Order ({order.items?.length || 0})
            </h3>
            <div className="divide-y divide-slate-100">
              {order.items?.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 font-bold text-slate-500 text-[10px]">
                      {item.quantity}x
                    </span>
                    <span className="font-semibold text-slate-800">{item.productName}</span>
                  </div>
                  <span className="font-bold text-slate-900">
                    ₹{item.subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-slate-100">
            <Link
              to="/orders"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-indigo-600 transition"
            >
              <span>View All Orders</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
            {canCancel && (
              <button
                type="button"
                onClick={handleQuickCancel}
                disabled={cancelOrderMutation.isPending}
                className="w-full sm:w-auto rounded-xl border border-rose-200 bg-rose-50 px-6 py-3 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer disabled:opacity-50"
              >
                {cancelOrderMutation.isPending ? "Cancelling..." : "Cancel Order"}
              </button>
            )}
            <Link
              to="/products"
              className="w-full sm:w-auto rounded-xl border border-slate-200 px-6 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
