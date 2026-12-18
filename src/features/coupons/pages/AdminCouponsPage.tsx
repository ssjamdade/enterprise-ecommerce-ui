import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/Footer";
import {
  useAdminCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  useDeleteCoupon,
} from "../hooks/useCoupons";
import type { Coupon, CreateCouponInput, DiscountType } from "../types/coupon";
import {
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  CheckIcon,
  CloseIcon,
  AlertCircleIcon,
  SearchIcon,
} from "../../../components/common/Icons";

export default function AdminCouponsPage() {
  const { data: coupons = [], isLoading } = useAdminCoupons();
  const createMutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon();
  const deleteMutation = useDeleteCoupon();

  const [searchQuery, setSearchQuery] = useState("");
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState<string>("10");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState<string>("");
  const [minOrderAmount, setMinOrderAmount] = useState<string>("0");
  const [usageLimit, setUsageLimit] = useState<string>("");
  const [perUserLimit, setPerUserLimit] = useState<string>("1");
  const [expiresAt, setExpiresAt] = useState<string>("");
  const [active, setActive] = useState(true);

  const openCreateModal = () => {
    setEditingCoupon(null);
    setCode("");
    setDescription("");
    setDiscountType("PERCENTAGE");
    setDiscountValue("15");
    setMaxDiscountAmount("500");
    setMinOrderAmount("499");
    setUsageLimit("100");
    setPerUserLimit("1");
    setExpiresAt("");
    setActive(true);
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = (c: Coupon) => {
    setEditingCoupon(c);
    setCode(c.code);
    setDescription(c.description || "");
    setDiscountType(c.discountType);
    setDiscountValue(String(c.discountValue));
    setMaxDiscountAmount(c.maxDiscountAmount != null ? String(c.maxDiscountAmount) : "");
    setMinOrderAmount(String(c.minOrderAmount ?? 0));
    setUsageLimit(c.usageLimit != null ? String(c.usageLimit) : "");
    setPerUserLimit(String(c.perUserLimit ?? 1));
    setExpiresAt(c.expiresAt ? c.expiresAt.slice(0, 16) : "");
    setActive(c.active);
    setModalError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!code.trim()) {
      setModalError("Coupon code is required.");
      return;
    }

    const payload: CreateCouponInput = {
      code: code.trim().toUpperCase(),
      description: description.trim() || undefined,
      discountType,
      discountValue: Number(discountValue),
      maxDiscountAmount:
        discountType === "PERCENTAGE" && maxDiscountAmount
          ? Number(maxDiscountAmount)
          : null,
      minOrderAmount: minOrderAmount ? Number(minOrderAmount) : 0,
      usageLimit: usageLimit ? Number(usageLimit) : null,
      perUserLimit: perUserLimit ? Number(perUserLimit) : 1,
      expiresAt: expiresAt ? (expiresAt.length === 16 ? `${expiresAt}:00` : expiresAt) : null,
      active,
    };

    try {
      if (editingCoupon) {
        await updateMutation.mutateAsync({ id: editingCoupon.id, input: payload });
        setBanner({ type: "success", text: `Coupon "${payload.code}" updated successfully.` });
      } else {
        await createMutation.mutateAsync(payload);
        setBanner({ type: "success", text: `Coupon "${payload.code}" created successfully.` });
      }
      setModalOpen(false);
    } catch (err: any) {
      setModalError(err.response?.data?.message || "Failed to save coupon.");
    }
  };

  const handleDelete = async (c: Coupon) => {
    if (!window.confirm(`Delete promo coupon "${c.code}"?`)) return;
    try {
      await deleteMutation.mutateAsync(c.id);
      setBanner({ type: "success", text: `Coupon "${c.code}" deleted.` });
    } catch (err: any) {
      setBanner({
        type: "error",
        text: err.response?.data?.message || "Failed to delete coupon.",
      });
    }
  };

  const filteredCoupons = coupons.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.code.toLowerCase().includes(q) ||
      (c.description || "").toLowerCase().includes(q)
    );
  });

  const activeCount = coupons.filter((c) => c.active && !c.expired).length;
  const totalRedemptions = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);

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
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition"
          >
            <TruckIcon className="w-4 h-4 text-slate-500" />
            <span>Platform Orders</span>
          </Link>
          <Link
            to="/admin/coupons"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/30"
          >
            <SparklesIcon className="w-4 h-4 text-indigo-200" />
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

        {/* Page Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white mb-2">
              <SparklesIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Promotions & Discounts Engine</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Promo Codes & Coupons
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Configure percentage or flat-rate discount codes with usage caps and expiry rules.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition cursor-pointer self-start md:self-auto"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Create Promo Coupon</span>
          </button>
        </div>

        {banner && (
          <div
            className={`mb-6 rounded-2xl border p-4 text-xs font-semibold flex items-center justify-between ${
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

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Coupons
            </span>
            <div className="mt-2 text-2xl font-black text-slate-900">{coupons.length}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
              Active Campaigns
            </span>
            <div className="mt-2 text-2xl font-black text-emerald-700">{activeCount}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Total Redemptions
            </span>
            <div className="mt-2 text-2xl font-black text-indigo-700">{totalRedemptions}</div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs mb-6">
          <div className="relative w-full sm:w-80">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search coupon code or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        {/* Coupons Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-slate-500 font-medium">Loading promo coupons...</p>
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div className="py-16 text-center">
              <SparklesIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No coupons found</p>
              <p className="text-xs text-slate-500 mt-1">
                Create your first promo code like <strong>WELCOME15</strong> or <strong>FLAT200</strong>.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Discount</th>
                    <th className="py-3 px-4">Min Order</th>
                    <th className="py-3 px-4">Usage (Global / User)</th>
                    <th className="py-3 px-4">Expires</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCoupons.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3.5 px-4">
                        <span className="inline-block rounded-lg border border-dashed border-indigo-300 bg-indigo-50 px-2.5 py-1 font-mono font-black text-indigo-700">
                          {c.code}
                        </span>
                        {c.description && (
                          <p className="mt-1 text-[11px] text-slate-500 max-w-xs truncate">
                            {c.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {c.discountType === "PERCENTAGE"
                          ? `${c.discountValue}% OFF${
                              c.maxDiscountAmount ? ` (up to ₹${c.maxDiscountAmount})` : ""
                            }`
                          : `₹${c.discountValue} FLAT OFF`}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        ₹{(c.minOrderAmount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <span className="font-bold text-slate-900">{c.usedCount}</span>
                        {" / "}
                        {c.usageLimit ?? "∞"}{" "}
                        <span className="text-[11px] text-slate-400">
                          ({c.perUserLimit}/user)
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {c.expiresAt
                          ? new Date(c.expiresAt).toLocaleDateString()
                          : "No Expiry"}
                      </td>
                      <td className="py-3.5 px-4">
                        {!c.active ? (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                            Inactive
                          </span>
                        ) : c.expired ? (
                          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                            Expired
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditModal(c)}
                            title="Edit Coupon"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                          >
                            <EditIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(c)}
                            title="Delete Coupon"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : "Create New Promo Coupon"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Promo Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SAVE20"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-mono uppercase focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Discount Type *</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-white focus:border-indigo-500 outline-none"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Flat Amount (₹)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Get 15% off on orders above ₹499"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {discountType === "PERCENTAGE" ? "Discount (%) *" : "Flat Discount (₹) *"}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max={discountType === "PERCENTAGE" ? "100" : undefined}
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 outline-none"
                  />
                </div>

                {discountType === "PERCENTAGE" ? (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Max Discount Cap (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      placeholder="Optional (e.g. 500)"
                      value={maxDiscountAmount}
                      onChange={(e) => setMaxDiscountAmount(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Min Order Amount (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={minOrderAmount}
                      onChange={(e) => setMinOrderAmount(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                {discountType === "PERCENTAGE" && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Min Order (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={minOrderAmount}
                      onChange={(e) => setMinOrderAmount(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 outline-none"
                    />
                  </div>
                )}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Usage Limit</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Unlimited"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Per-User Limit *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={perUserLimit}
                    onChange={(e) => setPerUserLimit(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Expiration Date & Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="couponActive"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="couponActive" className="font-semibold text-slate-700 cursor-pointer">
                  Active (Available for buyers at checkout)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? "Saving..."
                    : editingCoupon
                    ? "Update Coupon"
                    : "Create Coupon"}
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
