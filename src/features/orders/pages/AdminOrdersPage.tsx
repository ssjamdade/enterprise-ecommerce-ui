import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/Footer";
import {
  useAdminOrders,
  useUpdateOrderStatus,
  useConfirmOrderPayment,
} from "../hooks/useOrders";
import OrderStatusStepper from "../components/OrderStatusStepper";
import type { Order, OrderStatus } from "../types/order";
import {
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
  CheckIcon,
  CloseIcon,
  AlertCircleIcon,
  SearchIcon,
} from "../../../components/common/Icons";

const STATUS_TABS: Array<"ALL" | OrderStatus> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [shipModalOrder, setShipModalOrder] = useState<Order | null>(null);
  const [carrierName, setCarrierName] = useState("BlueDart Express");
  const [trackingNumber, setTrackingNumber] = useState("");

  const { data: orders = [], isLoading } = useAdminOrders();
  const updateStatusMutation = useUpdateOrderStatus();
  const confirmPaymentMutation = useConfirmOrderPayment();

  const handleConfirmPayment = async (order: Order) => {
    try {
      setBanner(null);
      await confirmPaymentMutation.mutateAsync(order.id);
      setBanner({
        type: "success",
        text: `Order #${order.id} payment confirmed and status set to CONFIRMED.`,
      });
    } catch (err: any) {
      setBanner({
        type: "error",
        text: err.response?.data?.message || `Failed to confirm payment for Order #${order.id}.`,
      });
    }
  };

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    try {
      setBanner(null);
      await updateStatusMutation.mutateAsync({
        id: order.id,
        request: {
          status: nextStatus,
          ...(nextStatus === "CANCELLED" ? { reason: "Cancelled by administrator" } : {}),
        },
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
        text: `Order #${shipModalOrder.id} marked as SHIPPED.`,
      });
      setShipModalOrder(null);
      setTrackingNumber("");
    } catch (err: any) {
      setBanner({
        type: "error",
        text: err.response?.data?.message || "Failed to ship order.",
      });
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (statusFilter !== "ALL" && order.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        String(order.id).includes(q) ||
        order.shippingFullName.toLowerCase().includes(q) ||
        (order.trackingNumber || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalGmv = orders
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full flex-1">
        {/* Admin Portal Sub-Navigation */}
        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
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
            <SparklesIcon className="w-4 h-4 text-slate-500" />
            <span>Product Categories</span>
          </Link>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/30"
          >
            <TruckIcon className="w-4 h-4 text-indigo-200" />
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
            to="/admin/analytics"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <span>Platform Analytics</span>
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

        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white mb-2">
            <TruckIcon className="w-3.5 h-3.5 text-indigo-400" />
            <span>Platform Order Operations</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            All Marketplace Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor order lifecycle states, payment settlements, tracking numbers, and handle cancellations.
          </p>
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
            <button onClick={() => setBanner(null)} className="p-1 cursor-pointer">
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Orders
            </span>
            <div className="mt-2 text-2xl font-black text-slate-900">{orders.length}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Paid GMV
            </span>
            <div className="mt-2 text-2xl font-black text-emerald-700">
              ₹{totalGmv.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Awaiting Fulfillment
            </span>
            <div className="mt-2 text-2xl font-black text-slate-900">
              {orders.filter((o) => o.status === "CONFIRMED" || o.status === "PROCESSING").length}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
              Cancelled
            </span>
            <div className="mt-2 text-2xl font-black text-rose-700">
              {orders.filter((o) => o.status === "CANCELLED").length}
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs mb-6 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="relative w-full lg:w-80">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search Order #, recipient, or tracking..."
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

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-500 font-medium">Loading platform orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <TruckIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No orders match your filter</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-5 text-xs">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Order #
                      </span>
                      <span className="font-black text-slate-900">#{order.id}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Buyer
                      </span>
                      <span className="font-bold text-slate-800">
                        {order.shippingFullName} (User #{order.userId})
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Total
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{order.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-800">
                      {order.status}
                    </span>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <OrderStatusStepper order={order} />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
                  <div className="text-slate-500">
                    Items:{" "}
                    <span className="font-semibold text-slate-800">
                      {order.items.map((i) => `${i.quantity}× ${i.productName}`).join(", ")}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === "PENDING" && order.paymentStatus !== "PAID" && (
                      <button
                        type="button"
                        disabled={confirmPaymentMutation.isPending}
                        onClick={() => handleConfirmPayment(order)}
                        className="rounded-xl bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                      >
                        Confirm Payment (Mark Paid)
                      </button>
                    )}
                    {order.status === "CONFIRMED" && order.paymentStatus === "PAID" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order, "PROCESSING")}
                        className="rounded-xl bg-amber-500 px-3 py-1.5 font-bold text-white hover:bg-amber-600 cursor-pointer"
                      >
                        Mark Processing
                      </button>
                    )}
                    {(order.status === "CONFIRMED" || order.status === "PROCESSING") &&
                      order.paymentStatus === "PAID" && (
                        <button
                          type="button"
                          onClick={() => {
                            setShipModalOrder(order);
                            setCarrierName(order.carrierName || "BlueDart Express");
                            setTrackingNumber(order.trackingNumber || "");
                          }}
                          className="rounded-xl bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700 cursor-pointer"
                        >
                          Ship Order
                        </button>
                      )}
                    {order.status === "SHIPPED" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order, "DELIVERED")}
                        className="rounded-xl bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        Mark Delivered
                      </button>
                    )}
                    {(order.status === "PENDING" ||
                      order.status === "CONFIRMED" ||
                      order.status === "PROCESSING") && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Cancel Order #${order.id}?`)) {
                            handleStatusChange(order, "CANCELLED");
                          }
                        }}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Ship Modal */}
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
                <label className="block font-bold text-slate-700 mb-1">Carrier Name *</label>
                <input
                  type="text"
                  required
                  value={carrierName}
                  onChange={(e) => setCarrierName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tracking Number *</label>
                <input
                  type="text"
                  required
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-mono uppercase outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShipModalOrder(null)}
                  className="rounded-xl px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Confirm Shipment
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
