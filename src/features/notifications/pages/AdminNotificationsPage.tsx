import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/Footer";
import { useAuthStore } from "../../auth/store/authStore";
import {
  getAdminNotifications,
  sendTestNotificationEmail,
} from "../api/notificationApi";
import type { NotificationSummary } from "../types/notification";
import {
  AlertCircleIcon,
  FilterIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
} from "../../../components/common/Icons";

export default function AdminNotificationsPage() {
  const [summary, setSummary] = useState<NotificationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [testEmail, setTestEmail] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminNotifications();
      setSummary(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load notification queue logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    useAuthStore.getState().setActingRole("ADMIN");
    loadLogs();
  }, []);

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setSendingTest(true);
    try {
      const res = await sendTestNotificationEmail(testEmail.trim() || undefined);
      setBanner({
        type: "success",
        text: `Queued test email to ${res.recipient} (Log #${res.logId}). Refreshing queue status...`,
      });
      setTimeout(() => {
        loadLogs();
      }, 800);
    } catch (err: any) {
      setBanner({
        type: "error",
        text: err?.response?.data?.message || "Failed to queue test email.",
      });
    } finally {
      setSendingTest(false);
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "SENT":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "QUEUED":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "FAILED":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "DEAD_LETTERED":
      case "BROKER_UNAVAILABLE":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Admin Portal Sub-Nav Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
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
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/30"
          >
            <svg className="w-4 h-4 text-indigo-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            <span>Email Queue</span>
          </Link>
        </div>

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              RabbitMQ Email Queue &amp; DLQ Monitor
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Asynchronous email notifications queued via <code className="font-mono text-xs text-indigo-700">ecommerce.events.exchange</code> with retries &amp; Dead Letter Queue tracking.
            </p>
          </div>

          <button
            type="button"
            onClick={loadLogs}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50 transition self-start sm:self-auto cursor-pointer"
          >
            <RefreshCwIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Logs</span>
          </button>
        </div>

        {/* Test Email Form */}
        <form
          onSubmit={handleSendTest}
          className="mb-6 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="text-sm font-bold text-slate-900">Test RabbitMQ Email Pipeline</h2>
            <p className="text-xs text-slate-500">
              Leave blank to send to your logged-in admin email, or specify a recipient address.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="Optional recipient@example.com"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none sm:w-64"
            />
            <button
              type="submit"
              disabled={sendingTest}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition cursor-pointer"
            >
              {sendingTest ? "Queueing..." : "Queue Test Email"}
            </button>
          </div>
        </form>

        {banner && (
          <div
            className={`mb-6 rounded-2xl border p-4 text-xs font-semibold ${
              banner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {banner.text}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800 flex items-center gap-2">
            <AlertCircleIcon className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {summary && (
          <>
            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-bold uppercase text-slate-400">Sent</p>
                <p className="mt-1 text-2xl font-black text-emerald-600">{summary.sentCount}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-bold uppercase text-slate-400">Queued</p>
                <p className="mt-1 text-2xl font-black text-indigo-600">{summary.queuedCount}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-bold uppercase text-slate-400">Retrying / Failed</p>
                <p className="mt-1 text-2xl font-black text-amber-600">{summary.failedCount}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-bold uppercase text-slate-400">Dead Lettered</p>
                <p className="mt-1 text-2xl font-black text-rose-600">{summary.deadLetteredCount}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 col-span-2 sm:col-span-1">
                <p className="text-[11px] font-bold uppercase text-slate-400">Broker Offline</p>
                <p className="mt-1 text-2xl font-black text-slate-700">{summary.brokerUnavailableCount}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden">
              <div className="border-b border-slate-100 p-5">
                <h2 className="text-sm font-bold text-slate-900">
                  Recent Dispatched Messages ({summary.recentLogs.length})
                </h2>
              </div>

              {summary.recentLogs.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  No email events queued yet. Try clicking &ldquo;Queue Test Email&rdquo; or completing an order/KYC review.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="py-3 px-4">ID / Event</th>
                        <th className="py-3 px-4">Recipient</th>
                        <th className="py-3 px-4">Subject &amp; Routing Key</th>
                        <th className="py-3 px-4">Attempts</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {summary.recentLogs.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">#{item.id} · {item.eventType}</div>
                            {item.referenceType && (
                              <div className="text-[11px] text-slate-400">
                                {item.referenceType} #{item.referenceId}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-700">
                            {item.recipientEmail}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-800">{item.subject}</div>
                            <div className="text-[11px] font-mono text-slate-400">{item.routingKey}</div>
                            {item.errorMessage && (
                              <div className="mt-1 text-[11px] text-rose-600 line-clamp-2">
                                {item.errorMessage}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-700">
                            {item.attemptCount}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusBadge(item.status)}`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                            {new Date(item.sentAt || item.createdAt).toLocaleString("en-IN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
