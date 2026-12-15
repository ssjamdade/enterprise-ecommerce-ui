import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/Footer";
import { useAuthStore } from "../../auth/store/authStore";
import { checkSellerStatus, getMyKyc } from "../api/sellerKycApi";
import { useSellerOrders, useUpdateOrderStatus } from "../../orders/hooks/useOrders";
import OrderStatusStepper from "../../orders/components/OrderStatusStepper";
import type { Order, OrderStatus } from "../../orders/types/order";
import type { SellerKyc } from "../types/sellerKyc";
import {
  ShieldCheckIcon,
  ShoppingBagIcon,
  TruckIcon,
  CheckIcon,
  CloseIcon,
  AlertCircleIcon,
  ArrowRightIcon,
  SearchIcon,
} from "../../../components/common/Icons";

const STATUS_TABS: Array<"ALL" | OrderStatus> = [
  "ALL",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function SellerOrdersPage() {
  const [checkingSeller, setCheckingSeller] = useState(true);
  const [isApproved, setIsApproved] = useState(false);
  const [kycData, setKycData] = useState<SellerKyc | null>(null);

  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Ship Modal State
  const [shipModalOrder, setShipModalOrder] = useState<Order | null>(null);
  const [carrierName, setCarrierName] = useState("BlueDart Express");
  const [trackingNumber, setTrackingNumber] = useState("");

  // Cancel Modal State
  const [cancelModalOrder, setCancelModalOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const { data: orders = [], isLoading: ordersLoading } = useSellerOrders(isApproved);
  const updateStatusMutation = useUpdateOrderStatus();

  useEffect(() => {
    const verifySeller = async () => {
      try {
        setCheckingSeller(true);
        const [approved, kyc] = await Promise.all([
          checkSellerStatus().catch(() => false),
          getMyKyc().catch(() => null),
        ]);
        setIsApproved(approved);
        setKycData(kyc);
        if (approved) {
          useAuthStore.getState().setActingRole("SELLER");
        }
      } finally {
        setCheckingSeller(false);
      }
    };
    verifySeller();
  }, []);

  const handleQuickStatusUpdate = async (order: Order, nextStatus: OrderStatus) => {
    try {
      setBanner(null);
      await updateStatusMutation.mutateAsync({
        id: order.id,
        request: { status: nextStatus },
      });
      setBanner({
        type: "success",
        text: `Order #${order.id} updated to ${nextStatus}.`,
      });
    } catch (err: any) {
      setBanner({
        type: "error",
        text: err.response?.data?.message || `Failed to update Order #${order.id}.`,
      });
    }
  };

  const handleShipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipModalOrder) return;

    if (!carrierName.trim() || !trackingNumber.trim()) {
      setBanner({
        type: "error",
        text: "Carrier name and tracking number are required to ship.",
      });
      return;
    }

    try {
      setBanner(null);
      await updateStatusMutation.mutateAsync({
        id: shipModalOrder.id,
        request: {
          status: "SHIPPED",
          carrierName: carrierName.trim(),
          trackingNumber: trackingNumber.trim(),
        },
      });
      setBanner({
        type: "success",
        text: `Order #${shipModalOrder.id} marked as SHIPPED (${carrierName.trim()} • ${trackingNumber.trim()}).`,
      });
      setShipModalOrder(null);
      setTrackingNumber("");
    } catch (err: any) {
      setBanner({
        type: "error",
        text: err.response?.data?.message || "Failed to mark order as shipped.",
      });
    }
  };

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelModalOrder) return;

    try {
      setBanner(null);
      await updateStatusMutation.mutateAsync({
        id: cancelModalOrder.id,
        request: {
          status: "CANCELLED",
          reason: cancelReason.trim() || "Cancelled by seller",
        },
      });
      setBanner({
        type: "success",
        text: `Order #${cancelModalOrder.id} cancelled and stock restored.`,
      });
      setCancelModalOrder(null);
      setCancelReason("");
    } catch (err: any) {
      setBanner({
        type: "error",
        text: err.response?.data?.message || "Failed to cancel order.",
      });
    }
  };

  if (checkingSeller) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-sm font-medium text-slate-500">Verifying Seller Account...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!isApproved) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 py-16 w-full flex-1 flex items-center justify-center">
          <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 mb-4 ring-1 ring-amber-200">
              <ShieldCheckIcon className="w-8 h-8 text-amber-600" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Seller Verification Required</h1>
            <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
              Only approved sellers with completed KYC verification can view and fulfill customer orders.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/seller/kyc"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition"
              >
                <span>Complete Seller KYC</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const pendingFulfillmentCount = orders.filter(
    (o) => o.status === "CONFIRMED" || o.status === "PROCESSING"
  ).length;
  const shippedCount = orders.filter((o) => o.status === "SHIPPED").length;
  const deliveredCount = orders.filter((o) => o.status === "DELIVERED").length;
  const totalPaidValue = orders
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const filteredOrders = orders.filter((order) => {
    if (statusFilter !== "ALL" && order.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesId = String(order.id).includes(q);
      const matchesBuyer = order.shippingFullName.toLowerCase().includes(q);
      const matchesTracking = (order.trackingNumber || "").toLowerCase().includes(q);
      const matchesItem = (order.items || []).some((i) =>
        i.productName.toLowerCase().includes(q)
      );
      return matchesId || matchesBuyer || matchesTracking || matchesItem;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full flex-1">
        {/* Seller Portal Sub-Nav Tabs */}
        <div className="mb-6 flex items-center gap-2 border-b border-slate-200 pb-3">
          <Link
            to="/seller/products"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <ShoppingBagIcon className="w-4 h-4 text-slate-500" />
            <span>My Products</span>
          </Link>
          <Link
            to="/seller/orders"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/30"
          >
            <TruckIcon className="w-4 h-4 text-indigo-200" />
            <span>Customer Orders</span>
          </Link>
          <Link
            to="/seller/analytics"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <span>Analytics &amp; Alerts</span>
          </Link>
        </div>

        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/20 mb-2">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600" />
              <span>Order Fulfillment Console</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Customer Orders
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Store: <span className="font-semibold text-slate-800">{kycData?.storeName || "My Store"}</span> — Pack, ship with tracking, and mark deliveries complete.
            </p>
          </div>
        </div>

        {banner && (
          <div
            className={`mb-6 rounded-2xl border p-4 text-xs font-semibold flex items-center justify-between shadow-xs ${
              banner.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.type === "success" ? (
                <CheckIcon className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircleIcon className="w-4 h-4 text-rose-600" />
              )}
              <span>{banner.text}</span>
            </div>
            <button
              onClick={() => setBanner(null)}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              To Fulfill
            </span>
            <div className="mt-2 text-2xl font-black text-slate-900">
              {pendingFulfillmentCount}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
              In Transit
            </span>
            <div className="mt-2 text-2xl font-black text-slate-900">{shippedCount}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Delivered
            </span>
            <div className="mt-2 text-2xl font-black text-emerald-700">{deliveredCount}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              Paid Volume
            </span>
            <div className="mt-2 text-2xl font-black text-slate-900">
              ₹{totalPaidValue.toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        {/* Search & Filter Tabs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs mb-6 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="relative w-full lg:w-80">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Order #, buyer, item, or tracking..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-full lg:w-auto">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  statusFilter === tab
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {ordersLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-500 font-medium">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <TruckIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No matching orders found</p>
            <p className="text-xs text-slate-500 mt-1">
              Customer orders containing your products will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
                  <div className="flex flex-wrap items-center gap-5 text-xs">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Order
                      </span>
                      <span className="font-black text-slate-900">#{order.id}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Customer
                      </span>
                      <span className="font-bold text-slate-800">{order.shippingFullName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Amount
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{order.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    {order.createdAt && (
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Date
                        </span>
                        <span className="text-slate-600">
                          {new Date(order.createdAt).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        order.status === "CANCELLED"
                          ? "bg-rose-50 text-rose-700"
                          : order.status === "DELIVERED"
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
                        order.paymentStatus === "PAID"
                          ? "bg-emerald-100 text-emerald-800"
                          : order.paymentStatus === "REFUNDED"
                          ? "bg-violet-100 text-violet-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5">
                  <OrderStatusStepper order={order} />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Items */}
                    <div className="lg:col-span-7 divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/40 p-4">
                      {order.items?.map((item, idx) => (
                        <div
                          key={idx}
                          className="py-2 first:pt-0 last:pb-0 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="h-6 w-6 rounded-md bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 text-[10px]">
                              {item.quantity}x
                            </span>
                            <div>
                              <p className="font-bold text-slate-800">{item.productName}</p>
                              <p className="text-[11px] text-slate-400">
                                ₹{item.price.toLocaleString("en-IN")} each
                              </p>
                            </div>
                          </div>
                          <span className="font-bold text-slate-900">
                            ₹{item.subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Shipping Address */}
                    <div className="lg:col-span-5 rounded-2xl border border-slate-100 bg-slate-50/40 p-4 text-xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Ship To Address
                      </span>
                      <p className="mt-1 font-bold text-slate-900">{order.shippingFullName}</p>
                      <p className="mt-0.5 text-slate-600 leading-relaxed">
                        {order.shippingAddressLine}, {order.shippingCity}, {order.shippingState} - {order.shippingPincode}, {order.shippingCountry}
                      </p>
                      <p className="mt-1 text-slate-500">Phone: {order.shippingPhone}</p>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/40 px-6 py-3.5 text-xs">
                  <span className="text-[11px] text-slate-500">
                    {order.paymentStatus !== "PAID" && order.status === "PENDING"
                      ? "Awaiting buyer payment before fulfillment can begin."
                      : order.status === "DELIVERED"
                      ? "Fulfillment complete."
                      : order.status === "CANCELLED"
                      ? "Order closed."
                      : "Ready for next fulfillment step."}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === "CONFIRMED" && order.paymentStatus === "PAID" && (
                      <button
                        type="button"
                        disabled={updateStatusMutation.isPending}
                        onClick={() => handleQuickStatusUpdate(order, "PROCESSING")}
                        className="rounded-xl bg-amber-500 px-3.5 py-1.5 font-bold text-white hover:bg-amber-600 transition cursor-pointer disabled:opacity-50"
                      >
                        Start Packing (Processing)
                      </button>
                    )}

                    {(order.status === "CONFIRMED" || order.status === "PROCESSING") &&
                      order.paymentStatus === "PAID" && (
                        <button
                          type="button"
                          disabled={updateStatusMutation.isPending}
                          onClick={() => {
                            setShipModalOrder(order);
                            setCarrierName(order.carrierName || "BlueDart Express");
                            setTrackingNumber(order.trackingNumber || "");
                          }}
                          className="rounded-xl bg-indigo-600 px-3.5 py-1.5 font-bold text-white hover:bg-indigo-700 transition cursor-pointer disabled:opacity-50"
                        >
                          Ship with Tracking
                        </button>
                      )}

                    {order.status === "SHIPPED" && (
                      <button
                        type="button"
                        disabled={updateStatusMutation.isPending}
                        onClick={() => handleQuickStatusUpdate(order, "DELIVERED")}
                        className="rounded-xl bg-emerald-600 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-700 transition cursor-pointer disabled:opacity-50"
                      >
                        Mark as Delivered
                      </button>
                    )}

                    {(order.status === "PENDING" ||
                      order.status === "CONFIRMED" ||
                      order.status === "PROCESSING") && (
                      <button
                        type="button"
                        disabled={updateStatusMutation.isPending}
                        onClick={() => {
                          setCancelModalOrder(order);
                          setCancelReason("");
                        }}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer disabled:opacity-50"
                      >
                        Cancel & Refund
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Ship Order Modal */}
      {shipModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Ship Order #{shipModalOrder.id}
              </h3>
              <button
                onClick={() => setShipModalOrder(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleShipSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Courier / Carrier Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BlueDart, Delhivery, DTDC"
                  value={carrierName}
                  onChange={(e) => setCarrierName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Tracking Number (AWB) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BD-9845120394"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-mono uppercase focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShipModalOrder(null)}
                  className="rounded-xl px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateStatusMutation.isPending}
                  className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {updateStatusMutation.isPending ? "Dispatching..." : "Confirm Shipment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {cancelModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Cancel Order #{cancelModalOrder.id}
              </h3>
              <button
                onClick={() => setCancelModalOrder(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCancelSubmit} className="mt-4 space-y-4 text-xs">
              <p className="text-slate-600">
                Cancelling will restore inventory stock and trigger a refund if the customer has already paid.
              </p>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Cancellation Reason
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Out of stock, damaged batch, customer requested cancellation..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCancelModalOrder(null)}
                  className="rounded-xl px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={updateStatusMutation.isPending}
                  className="rounded-xl bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {updateStatusMutation.isPending ? "Cancelling..." : "Confirm Cancel & Refund"}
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
