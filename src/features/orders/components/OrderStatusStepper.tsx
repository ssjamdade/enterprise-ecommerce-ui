import type { Order } from "../types/order";
import {
  CheckIcon,
  TruckIcon,
  AlertCircleIcon,
} from "../../../components/common/Icons";

const STEPS = [
  { key: "PENDING", label: "Placed" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "PROCESSING", label: "Packing" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

interface OrderStatusStepperProps {
  order: Order;
}

export default function OrderStatusStepper({ order }: OrderStatusStepperProps) {
  if (order.status === "CANCELLED") {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-3.5 text-xs text-rose-800">
        <div className="flex items-start gap-2.5">
          <AlertCircleIcon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-rose-900">
              Order Cancelled{" "}
              {order.paymentStatus === "REFUNDED" && "• Payment Refunded"}
            </p>
            {order.cancellationReason && (
              <p className="mt-0.5 text-[11px] text-rose-700">
                Reason: {order.cancellationReason}
              </p>
            )}
            {order.cancelledAt && (
              <p className="mt-0.5 text-[10px] text-rose-500">
                Cancelled on {new Date(order.cancelledAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const currentIndex = STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-1">
        {STEPS.map((step, idx) => {
          const isCompleted = idx <= currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={step.key} className="flex-1 flex items-center">
              <div className="flex flex-col items-center w-full">
                <div className="flex items-center w-full">
                  <div
                    className={`h-0.5 flex-1 ${
                      idx === 0
                        ? "bg-transparent"
                        : idx <= currentIndex
                        ? "bg-indigo-600"
                        : "bg-slate-200"
                    }`}
                  />
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition ${
                      isCompleted
                        ? "bg-indigo-600 text-white shadow-xs shadow-indigo-600/30"
                        : "bg-slate-100 text-slate-400 border border-slate-200"
                    } ${isCurrent ? "ring-4 ring-indigo-100" : ""}`}
                  >
                    {idx < currentIndex || order.status === "DELIVERED" ? (
                      <CheckIcon className="w-3 h-3 text-white" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <div
                    className={`h-0.5 flex-1 ${
                      idx === STEPS.length - 1
                        ? "bg-transparent"
                        : idx < currentIndex
                        ? "bg-indigo-600"
                        : "bg-slate-200"
                    }`}
                  />
                </div>
                <span
                  className={`mt-1.5 text-[10px] font-semibold text-center ${
                    isCompleted ? "text-indigo-700" : "text-slate-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {(order.carrierName || order.trackingNumber) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2 text-[11px] text-indigo-900">
          <div className="flex items-center gap-2">
            <TruckIcon className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              Shipped via{" "}
              <strong className="font-bold">{order.carrierName || "Courier"}</strong>
            </span>
          </div>
          {order.trackingNumber && (
            <span className="font-mono font-bold bg-white px-2 py-0.5 rounded-md border border-indigo-200 text-indigo-700">
              Tracking: {order.trackingNumber}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
