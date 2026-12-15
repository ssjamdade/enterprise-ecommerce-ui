import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import Footer from "../../../components/layout/Footer";
import {
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  deleteProductImage,
  setPrimaryProductImage,
} from "../../products/api/productApi";
import { getCategories, createCategory } from "../../categories/api/categoryApi";
import { useAuthStore } from "../../auth/store/authStore";
import { checkSellerStatus, getMyKyc } from "../api/sellerKycApi";
import type { Product, CreateProductInput } from "../../products/types/product";
import type { Category } from "../../categories/types/category";
import type { SellerKyc } from "../types/sellerKyc";
import {
  ShoppingBagIcon,
  ShieldCheckIcon,
  UploadIcon,
  CloseIcon,
  ArrowRightIcon,
  CheckIcon,
  AlertCircleIcon,
  SparklesIcon,
  EditIcon,
  TrashIcon,
  EyeIcon,
  TruckIcon,
} from "../../../components/common/Icons";

export default function SellerProductsPage() {
  const [loading, setLoading] = useState(true);
  const [isApproved, setIsApproved] = useState(false);
  const [kycData, setKycData] = useState<SellerKyc | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Add / Edit Product Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<number | null>(null);
  const [submittingProduct, setSubmittingProduct] = useState(false);
  const [productForm, setProductForm] = useState<CreateProductInput>({
    name: "",
    description: "",
    sku: "",
    price: 0,
    quantity: 1,
    categoryId: 0,
    active: true,
  });
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);
  const [settingPrimaryImageId, setSettingPrimaryImageId] = useState<number | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Quick Add Category State
  const [showAddCategoryInline, setShowAddCategoryInline] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [categoryCreateError, setCategoryCreateError] = useState<string | null>(null);
  const [categoryCreatedSuccess, setCategoryCreatedSuccess] = useState<string | null>(null);

  const handleQuickCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      setCategoryCreateError("Category name is required.");
      return;
    }

    try {
      setCreatingCategory(true);
      setCategoryCreateError(null);

      const created = await createCategory({
        name: newCategoryName.trim(),
        description: newCategoryDesc.trim() || undefined,
        active: true,
      });

      setCategories((prev) => [...prev, created]);
      setProductForm((prev) => ({ ...prev, categoryId: created.id }));
      setCategoryCreatedSuccess(`Category "${created.name}" created and selected!`);
      setNewCategoryName("");
      setNewCategoryDesc("");
      setShowAddCategoryInline(false);
    } catch (err: any) {
      setCategoryCreateError(err.response?.data?.message || "Failed to create category.");
    } finally {
      setCreatingCategory(false);
    }
  };

  useEffect(() => {
    initSellerDashboard();
  }, []);

  const initSellerDashboard = async () => {
    try {
      setLoading(true);
      const [approvedStatus, kyc, catList] = await Promise.all([
        checkSellerStatus().catch(() => false),
        getMyKyc().catch(() => null),
        getCategories().catch(() => []),
      ]);

      setIsApproved(approvedStatus);
      setKycData(kyc);
      setCategories(catList);

      if (catList.length > 0) {
        setProductForm((prev) => ({ ...prev, categoryId: catList[0].id }));
      }

      if (approvedStatus) {
        useAuthStore.getState().setActingRole("SELLER");
        const prodRes = await getMyProducts(0, 50);
        setProducts(prodRes.content || []);
      }
    } catch (err: any) {
      console.error("Error loading seller portal:", err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: "",
      description: "",
      sku: "",
      price: 0,
      quantity: 1,
      categoryId: categories[0]?.id || 0,
      active: true,
    });
    setSelectedImages([]);
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      description: p.description || "",
      sku: p.sku,
      price: p.price,
      quantity: p.quantity ?? 0,
      categoryId: p.categoryId,
      active: p.active,
    });
    setSelectedImages([]);
    setModalError(null);
    setModalOpen(true);
  };

  const handleDeleteProductImage = async (imageId: number) => {
    if (!editingProduct) return;
    if (!window.confirm("Delete this product image?")) return;

    try {
      setDeletingImageId(imageId);
      setModalError(null);
      await deleteProductImage(imageId);

      const updatedDetails = (editingProduct.imageDetails || []).filter(
        (img) => img.id !== imageId
      );
      if (updatedDetails.length > 0 && !updatedDetails.some((img) => img.primary)) {
        updatedDetails[0] = { ...updatedDetails[0], primary: true };
      }

      const updatedProduct: Product = {
        ...editingProduct,
        imageDetails: updatedDetails,
        images: updatedDetails.map((img) => img.imageUrl),
      };

      setEditingProduct(updatedProduct);
      setProducts((prev) =>
        prev.map((item) => (item.id === updatedProduct.id ? updatedProduct : item))
      );
    } catch (err: any) {
      setModalError(err.response?.data?.message || "Failed to delete image.");
    } finally {
      setDeletingImageId(null);
    }
  };

  const handleSetPrimaryImage = async (imageId: number) => {
    if (!editingProduct) return;

    try {
      setSettingPrimaryImageId(imageId);
      setModalError(null);
      await setPrimaryProductImage(imageId);

      const updatedDetails = (editingProduct.imageDetails || []).map((img) => ({
        ...img,
        primary: img.id === imageId,
      }));

      const updatedProduct: Product = {
        ...editingProduct,
        imageDetails: updatedDetails,
      };

      setEditingProduct(updatedProduct);
      setProducts((prev) =>
        prev.map((item) => (item.id === updatedProduct.id ? updatedProduct : item))
      );
    } catch (err: any) {
      setModalError(err.response?.data?.message || "Failed to set primary image.");
    } finally {
      setSettingPrimaryImageId(null);
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    if (!window.confirm(`Are you sure you want to delete product "${p.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeletingProductId(p.id);
      await deleteProduct(p.id);
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
      setActionSuccess(`Product "${p.name}" was successfully deleted.`);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete product.");
    } finally {
      setDeletingProductId(null);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!productForm.name.trim() || !productForm.sku.trim()) {
      setModalError("Product name and SKU are required.");
      return;
    }
    if (productForm.price <= 0) {
      setModalError("Price must be greater than zero.");
      return;
    }
    if (!productForm.categoryId) {
      setModalError("Please select a category.");
      return;
    }

    try {
      setSubmittingProduct(true);

      if (editingProduct) {
        // UPDATE EXISTING PRODUCT
        const updated = await updateProduct(editingProduct.id, {
          ...productForm,
          price: Number(productForm.price),
          quantity: Number(productForm.quantity),
        });

        // Upload images if any selected
        if (selectedImages.length > 0) {
          await uploadProductImages(updated.id, selectedImages);
        }

        setActionSuccess(`Product "${updated.name}" updated successfully!`);
        setModalOpen(false);
        setEditingProduct(null);
        setSelectedImages([]);

        // Reload products
        const prodRes = await getMyProducts(0, 50);
        setProducts(prodRes.content || []);
      } else {
        // CREATE NEW PRODUCT
        const newProduct = await createProduct({
          ...productForm,
          price: Number(productForm.price),
          quantity: Number(productForm.quantity),
        });

        // Upload images if any selected
        if (selectedImages.length > 0) {
          await uploadProductImages(newProduct.id, selectedImages);
        }

        setActionSuccess(`Product "${newProduct.name}" listed successfully!`);
        setModalOpen(false);
        setSelectedImages([]);
        setProductForm({
          name: "",
          description: "",
          sku: "",
          price: 0,
          quantity: 1,
          categoryId: categories[0]?.id || 0,
          active: true,
        });

        // Reload products
        const prodRes = await getMyProducts(0, 50);
        setProducts(prodRes.content || []);
      }
    } catch (err: any) {
      setModalError(
        err.response?.data?.message || (editingProduct ? "Failed to update product." : "Failed to create product. Check if SKU is unique.")
      );
    } finally {
      setSubmittingProduct(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-sm font-semibold text-slate-600">Loading Seller Portal...</p>
        </div>
        <Footer />
      </div>
    );
  }

  // If user is not yet an approved seller
  if (!isApproved) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800">
        <Navbar />
        <main className="max-w-3xl mx-auto px-4 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 mb-6">
            <ShieldCheckIcon className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            Seller Account Verification Required
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            In accordance with our marketplace policy, all sellers must complete the 4-step Amazon-style KYC verification before they are authorized to list products.
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-left">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Current Status
            </h2>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-lg font-bold text-slate-800">
                {kycData ? kycData.overallStatus.replace("_", " ") : "NOT STARTED"}
              </span>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                Action Required
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {kycData?.overallStatus === "PENDING_REVIEW"
                ? "Your KYC documents are currently in review by the compliance team."
                : kycData?.overallStatus === "ACTION_REQUIRED"
                ? "Some verification steps were rejected. Please review feedback and resubmit."
                : "You haven't submitted your seller onboarding documents yet."}
            </p>
          </div>

          <div className="mt-8">
            <Link
              to="/seller/kyc"
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-700 transition"
            >
              <span>Go to Seller KYC Dashboard</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Approved Seller View
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full flex-1">
        {/* Seller Portal Sub-Nav Tabs */}
        <div className="mb-6 flex items-center gap-2 border-b border-slate-200 pb-3">
          <Link
            to="/seller/products"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/30"
          >
            <ShoppingBagIcon className="w-4 h-4 text-indigo-200" />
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
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/20 mb-2">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Seller Active</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Seller Product Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Store: <span className="font-semibold text-slate-800">{kycData?.storeName || "My Store"}</span> ({kycData?.companyName})
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-700 transition self-start sm:self-auto cursor-pointer"
          >
            <ShoppingBagIcon className="w-4 h-4" />
            <span>+ List New Product</span>
          </button>
        </div>

        {actionSuccess && (
          <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-semibold text-emerald-800 flex items-center justify-between shadow-sm">
            <span>{actionSuccess}</span>
            <button onClick={() => setActionSuccess(null)} className="text-emerald-600 hover:text-emerald-900 cursor-pointer">
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {products.some((p) => (p.quantity ?? 0) <= 5) && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-amber-900">
              <AlertCircleIcon className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {products.filter((p) => (p.quantity ?? 0) <= 5).length} product(s) are running low or out of stock.
              </span>
            </div>
            <Link
              to="/seller/analytics"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-950 underline self-start sm:self-auto"
            >
              <span>Review &amp; Quick Restock</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Products Grid / Table */}
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 p-5 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Listed Products ({products.length})
            </h2>
            <Link
              to="/products"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View Public Marketplace →
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <ShoppingBagIcon className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-semibold text-slate-600">No products listed yet.</p>
              <p className="mt-1 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  Click here to list your first item
                </button>
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">SKU</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Inventory</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                            {p.images && p.images[0] ? (
                              <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full flex items-center justify-center text-[10px] text-slate-400">No img</div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 truncate max-w-xs">{p.name}</p>
                            <p className="text-[11px] text-slate-400 truncate max-w-xs">{p.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">{p.sku}</td>
                      <td className="py-3 px-4 text-slate-600">{p.categoryName || "Uncategorized"}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">₹{p.price.toLocaleString("en-IN")}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${p.quantity > 5 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                          {p.quantity} in stock
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${p.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                          {p.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <Link
                            to={`/products/${p.id}`}
                            title="View Public Marketplace Page"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            title="Edit Product"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                          >
                            <EditIcon className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            disabled={deletingProductId === p.id}
                            title="Delete Product"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
                          >
                            {deletingProductId === p.id ? (
                              <div className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <TrashIcon className="w-4 h-4" />
                            )}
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

        {/* Add Product Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
            <div className="w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 my-8">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">
                    {editingProduct ? `Edit Product: ${editingProduct.name}` : "List New Product"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {editingProduct
                      ? "Update product specifications, price, inventory, and visibility"
                      : "Add inventory to your verified store"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              {modalError && (
                <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Wireless Noise-Cancelling Headphones"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      SKU (Unique Item Code) * {editingProduct && <span className="text-[10px] text-slate-400 font-normal">(Locked)</span>}
                    </label>
                    <input
                      type="text"
                      required
                      disabled={!!editingProduct}
                      placeholder="e.g. WH-1000XM5-BLK"
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value.toUpperCase() })}
                      className={`w-full rounded-xl border border-slate-200 p-2.5 text-sm uppercase font-mono focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none ${
                        editingProduct ? "bg-slate-100 text-slate-500 cursor-not-allowed" : "bg-white"
                      }`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-semibold text-slate-700">Category *</label>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddCategoryInline(!showAddCategoryInline);
                          setCategoryCreateError(null);
                        }}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
                      >
                        {showAddCategoryInline ? "Cancel" : "+ Add New Category"}
                      </button>
                    </div>

                    <select
                      value={productForm.categoryId || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "__ADD_NEW__") {
                          setShowAddCategoryInline(true);
                          setCategoryCreateError(null);
                        } else {
                          setProductForm({ ...productForm, categoryId: Number(val) });
                          setShowAddCategoryInline(false);
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none bg-white"
                    >
                      <option value="" disabled>-- Select a Category --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                      <option value="__ADD_NEW__" className="font-bold text-indigo-600 bg-indigo-50/80">
                        ➕ + Add New Category (if not in list)
                      </option>
                    </select>

                    {/* Notification if category was created */}
                    {categoryCreatedSuccess && (
                      <p className="mt-1 text-xs text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckIcon className="w-3.5 h-3.5" />
                        <span>{categoryCreatedSuccess}</span>
                      </p>
                    )}

                    {/* Inline Quick Add Category Form */}
                    {showAddCategoryInline && (
                      <div className="mt-3 p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/60 shadow-xs">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                            <SparklesIcon className="w-3.5 h-3.5 text-indigo-600" />
                            Create & Select New Category
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowAddCategoryInline(false)}
                            className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                          >
                            <CloseIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {categoryCreateError && (
                          <div className="mb-2 p-2 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-1.5">
                            <AlertCircleIcon className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span>{categoryCreateError}</span>
                          </div>
                        )}

                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="Category Name (e.g. Smart Watches)"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Brief description (optional)"
                            value={newCategoryDesc}
                            onChange={(e) => setNewCategoryDesc(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                          />
                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setShowAddCategoryInline(false)}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleQuickCreateCategory}
                              disabled={creatingCategory || !newCategoryName.trim()}
                              className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold shadow-xs hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                            >
                              {creatingCategory ? (
                                <>
                                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                  <span>Creating...</span>
                                </>
                              ) : (
                                <>
                                  <CheckIcon className="w-3 h-3" />
                                  <span>Save & Select</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Price (₹ INR) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      min="1"
                      placeholder="2999"
                      value={productForm.price || ""}
                      onChange={(e) => setProductForm({ ...productForm, price: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Initial Stock Units *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="50"
                      value={productForm.quantity ?? ""}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setProductForm({
                          ...productForm,
                          quantity: Number.isNaN(val) ? 0 : Math.max(0, val),
                        });
                      }}
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    placeholder="Describe product features, specifications, and warranty..."
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  />
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <input
                    type="checkbox"
                    id="productActive"
                    checked={productForm.active ?? true}
                    onChange={(e) =>
                      setProductForm({ ...productForm, active: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer mt-0.5"
                  />
                  <div>
                    <label
                      htmlFor="productActive"
                      className="block text-xs font-bold text-slate-800 cursor-pointer select-none"
                    >
                      Active Listing (Visible to buyers immediately)
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Leave checked to display this product publicly in catalog. Uncheck to save as draft / hidden.
                    </p>
                  </div>
                </div>

                {/* Existing Uploaded Images (Edit Mode) */}
                {editingProduct && editingProduct.imageDetails && editingProduct.imageDetails.length > 0 && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-2">
                      Existing Product Images ({editingProduct.imageDetails.length})
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {editingProduct.imageDetails.map((img) => (
                        <div
                          key={img.id}
                          className={`group relative rounded-xl border overflow-hidden bg-slate-50 ${
                            img.primary ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-200"
                          }`}
                        >
                          <img
                            src={img.imageUrl}
                            alt="Product"
                            className="h-20 w-full object-cover"
                          />
                          {img.primary && (
                            <span className="absolute top-1.5 left-1.5 rounded-md bg-indigo-600 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-xs">
                              Primary
                            </span>
                          )}
                          <div className="p-1.5 flex items-center justify-between gap-1 bg-white border-t border-slate-100">
                            {!img.primary ? (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryImage(img.id)}
                                disabled={settingPrimaryImageId === img.id}
                                className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer disabled:opacity-50"
                              >
                                {settingPrimaryImageId === img.id ? "..." : "Set Primary"}
                              </button>
                            ) : (
                              <span className="text-[10px] font-semibold text-slate-400">Main</span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteProductImage(img.id)}
                              disabled={deletingImageId === img.id}
                              title="Delete Image"
                              className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
                            >
                              {deletingImageId === img.id ? (
                                <div className="w-3.5 h-3.5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <TrashIcon className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {editingProduct ? "Add More Product Photos" : "Upload Product Photos"}
                  </label>
                  <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition">
                    <UploadIcon className="w-4 h-4 text-slate-500" />
                    <span>Choose Multiple Images ({selectedImages.length} queued)</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          const filesArray = Array.from(e.target.files);
                          setSelectedImages((prev) => [...prev, ...filesArray]);
                          e.target.value = "";
                        }
                      }}
                    />
                  </label>

                  {selectedImages.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {selectedImages.map((file, idx) => (
                        <div
                          key={`${file.name}-${idx}`}
                          className="relative rounded-xl border border-slate-200 bg-slate-50 p-1.5"
                        >
                          <img
                            src={URL.createObjectURL(file)}
                            alt={file.name}
                            className="h-16 w-full object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            title="Remove queued image"
                            className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xs hover:bg-rose-700 cursor-pointer"
                          >
                            <CloseIcon className="w-3 h-3" />
                          </button>
                          <p className="mt-1 text-[10px] text-slate-500 truncate">{file.name}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingProduct}
                    className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
                  >
                    {submittingProduct
                      ? (editingProduct ? "Saving Changes..." : "Listing...")
                      : (editingProduct ? "Save Changes" : "Confirm & List Product")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
