import { useState } from "react";
import { Link } from "react-router-dom";
import type {
  DailyRevenuePoint,
  LowStockProductMetric,
  TopProductMetric,
} from "../types/analytics";
import {
  AlertCircleIcon,
  StarIcon,
  SparklesIcon,
  CheckIcon,
} from "../../../components/common/Icons";

export function RevenueTrendChart({
  title,
  subtitle,
  points,
}: {
  title: string;
  subtitle: string;
  points: DailyRevenuePoint[];
}) {
  const maxRevenue = Math.max(...points.map((p) => Number(p.revenue || 0)), 1);

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
          Last 7 Days
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-48 pt-6">
        {points.map((pt) => {
          const rev = Number(pt.revenue || 0);
          const heightPct = Math.max(rev > 0 ? 12 : 4, Math.round((rev / maxRevenue) * 100));
          const shortDate = new Date(`${pt.date}T00:00:00`).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
          });

          return (
            <div key={pt.date} className="group flex flex-col items-center h-full justify-end">
              <div className="relative w-full flex-1 flex items-end justify-center">
                {/* Hover Tooltip */}
                <div className="pointer-events-none absolute -top-9 z-10 hidden group-hover:flex flex-col items-center whitespace-nowrap rounded-lg bg-slate-900 px-2 py-1 text-[10px] font-bold text-white shadow-lg">
                  <span>₹{rev.toLocaleString("en-IN")}</span>
                  <span className="text-slate-300 font-normal">{pt.orderCount} orders</span>
                </div>

                <div
                  className={`w-full max-w-[38px] rounded-t-xl transition-all duration-300 ${
                    rev > 0
                      ? "bg-linear-to-t from-indigo-600 to-indigo-400 group-hover:from-indigo-700 group-hover:to-indigo-500"
                      : "bg-slate-100"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span className="mt-2 text-[10px] font-semibold text-slate-500 text-center">
                {shortDate}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function OrderStatusBreakdownCard({
  breakdown,
  totalOrders,
}: {
  breakdown: Record<string, number>;
  totalOrders: number;
}) {
  const statusStyles: Record<string, string> = {
    DELIVERED: "bg-emerald-500",
    SHIPPED: "bg-sky-500",
    PROCESSING: "bg-amber-500",
    CONFIRMED: "bg-indigo-500",
    PENDING: "bg-slate-400",
    CANCELLED: "bg-rose-500",
  };

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <h3 className="text-sm font-bold text-slate-900">Order Status Breakdown</h3>
      <p className="text-xs text-slate-400 mb-5">
        Distribution across {totalOrders} total orders
      </p>

      <div className="space-y-3">
        {Object.entries(breakdown).map(([status, count]) => {
          const pct = totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0;
          return (
            <div key={status} className="space-y-1 text-xs">
              <div className="flex items-center justify-between font-semibold">
                <span className="text-slate-700">{status}</span>
                <span className="text-slate-500">
                  {count} <span className="text-[11px] text-slate-400">({pct}%)</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    statusStyles[status] || "bg-indigo-500"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TopSellingProductsCard({ products }: { products: TopProductMetric[] }) {
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Top-Selling Products</h3>
          <p className="text-xs text-slate-400">Ranked by paid revenue</p>
        </div>
        <SparklesIcon className="w-4 h-4 text-amber-500" />
      </div>

      {products.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400">
          No paid sales recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Product</th>
                <th className="py-2.5 px-3">Units</th>
                <th className="py-2.5 px-3">Revenue</th>
                <th className="py-2.5 px-3">Rating</th>
                <th className="py-2.5 pl-3 text-right">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.productId} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3">
                    <Link
                      to={`/products/${p.productId}`}
                      className="font-bold text-slate-900 hover:text-indigo-600 line-clamp-1"
                    >
                      {p.productName}
                    </Link>
                    <span className="text-[10px] font-mono text-slate-400">{p.sku}</span>
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-700">{p.unitsSold}</td>
                  <td className="py-3 px-3 font-bold text-emerald-700">
                    ₹{Number(p.revenue).toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <StarIcon className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {Number(p.averageRating || 0).toFixed(1)}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        p.currentStock <= 5
                          ? "bg-rose-50 text-rose-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {p.currentStock}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function LowStockAlertsCard({
  alerts,
  allowQuickRestock = false,
  onRestock,
  restockingProductId,
}: {
  alerts: LowStockProductMetric[];
  allowQuickRestock?: boolean;
  onRestock?: (productId: number, newQty: number) => void;
  restockingProductId?: number | null;
}) {
  const [draftQuantities, setDraftQuantities] = useState<Record<number, string>>({});

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircleIcon className="w-4 h-4 text-rose-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Low-Stock & Out-of-Stock Alerts ({alerts.length})
            </h3>
            <p className="text-xs text-slate-400">
              Items at or below their low-stock threshold
            </p>
          </div>
        </div>
        {alerts.length === 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
            <CheckIcon className="w-3.5 h-3.5 text-emerald-600" />
            All Healthy
          </span>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500">
          Every product is currently above its low-stock threshold.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Product</th>
                <th className="py-2.5 px-3">Available</th>
                <th className="py-2.5 px-3">Reserved</th>
                <th className="py-2.5 px-3">Threshold</th>
                {allowQuickRestock && <th className="py-2.5 pl-3 text-right">Quick Restock</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {alerts.map((item) => {
                const isOut = item.availableQuantity === 0;
                const draft =
                  draftQuantities[item.productId] ?? String(Math.max(item.quantity + 10, 20));

                return (
                  <tr key={item.productId} className="hover:bg-rose-50/30">
                    <td className="py-3 pr-3">
                      <p className="font-bold text-slate-900 line-clamp-1">{item.productName}</p>
                      <span className="text-[10px] font-mono text-slate-400">
                        {item.sku} • {item.categoryName}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isOut
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {isOut ? "OUT OF STOCK" : `${item.availableQuantity} left`}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500">{item.reservedQuantity}</td>
                    <td className="py-3 px-3 text-slate-500">≤ {item.lowStockThreshold}</td>
                    {allowQuickRestock && onRestock && (
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            min="1"
                            value={draft}
                            onChange={(e) =>
                              setDraftQuantities({
                                ...draftQuantities,
                                [item.productId]: e.target.value,
                              })
                            }
                            className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold text-slate-800 focus:border-indigo-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={restockingProductId === item.productId}
                            onClick={() =>
                              onRestock(item.productId, Math.max(0, Number(draft) || 0))
                            }
                            className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 transition cursor-pointer disabled:opacity-50"
                          >
                            {restockingProductId === item.productId ? "..." : "Set Stock"}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
