import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../features/auth/store/authStore";
import { logout } from "../../features/auth/api/authApi";
import { useCart } from "../../features/cart/hooks/useCart";
import {
  ShoppingBagIcon,
  SearchIcon,
  UserIcon,
  LogOutIcon,
  ChevronDownIcon,
  SparklesIcon,
  ShieldCheckIcon,
  BuildingIcon,
  TruckIcon,
} from "../common/Icons";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    actingRole,
    setActingRole,
    refreshToken: storedRefreshToken,
    clearAuth,
  } = useAuthStore();
  const isSeller = Boolean(
    user?.roles && (user.roles.includes("ROLE_SELLER") || user.roles.includes("SELLER"))
  );
  const isAdmin = Boolean(
    user?.roles && (user.roles.includes("ROLE_ADMIN") || user.roles.includes("ADMIN"))
  );
  const { data: cart } = useCart();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 1. Create a ref for the dropdown container
const dropdownRef = useRef<HTMLDivElement>(null);
// 2. Listen for clicks anywhere on the document
useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    // If click was outside dropdownRef element, close the dropdown
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setUserDropdownOpen(false);
    }
  };
  if (userDropdownOpen) {
    document.addEventListener("mousedown", handleClickOutside);
  }
  // Cleanup listener when unmounted or dropdown closed
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, [userDropdownOpen]);

  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const handleLogout = async () => {
    try {
      if (storedRefreshToken) {
        await logout(storedRefreshToken);
      }
    } catch (err) {
      console.error("Logout error on server:", err);
    } finally {
      clearAuth();
      setUserDropdownOpen(false);
      navigate("/login");
    }
  };

  const isProductsActive = location.pathname.startsWith("/products");

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-all">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 py-1.5 px-4 text-center text-[11px] font-medium text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <SparklesIcon className="w-3.5 h-3.5 text-amber-400" />
          <span>Spring Boot 3 + React 19 Enterprise Architecture Demo</span>
          <span className="hidden sm:inline opacity-60">|</span>
          <span className="hidden sm:inline text-indigo-300">Fast Delivery & Razorpay Checkout</span>
        </span>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 text-white font-extrabold text-base shadow-sm shadow-indigo-500/20 group-hover:scale-105 transition duration-200">
              E
            </div>
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-slate-900 leading-none">
                Enterprise<span className="text-indigo-600">Store</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                E-Commerce
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <Link
              to="/"
              className={`rounded-lg px-3 py-1.5 transition ${
                location.pathname === "/"
                  ? "bg-slate-100 font-semibold text-slate-900"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              Home
            </Link>
            <Link
              to="/products"
              className={`rounded-lg px-3 py-1.5 transition ${
                isProductsActive
                  ? "bg-indigo-50 font-semibold text-indigo-600"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              All Products
            </Link>
            <Link
              to="/seller/kyc"
              className="rounded-lg px-3 py-1.5 transition text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              Sell on Store
            </Link>
          </nav>
        </div>

        {/* Quick Search Trigger & Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/products"
            className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-1.5 text-xs text-slate-500 hover:border-slate-300 hover:bg-slate-100 transition"
          >
            <SearchIcon className="w-3.5 h-3.5 text-slate-400" />
            <span>Search products...</span>
            <kbd className="hidden lg:inline-block rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
              /
            </kbd>
          </Link>

          {/* Cart Icon with Live Badge */}
          <Link
            to="/cart"
            title="Shopping Cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition"
          >
            <ShoppingBagIcon className="w-4 h-4" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-black text-white shadow-sm ring-2 ring-white">
                {cartItemCount}
              </span>
            )}
          </Link>

          {/* Acting Role Switcher Pill (for users with Seller or Admin capabilities) */}
          {user && (isSeller || isAdmin) && (
            <div
              className="hidden lg:flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-bold"
              title="Switch active operating role"
            >
              <button
                type="button"
                onClick={() => setActingRole("CUSTOMER")}
                className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                  actingRole === "CUSTOMER"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Customer
              </button>
              {isSeller && (
                <button
                  type="button"
                  onClick={() => setActingRole("SELLER")}
                  className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                    actingRole === "SELLER"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Seller
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setActingRole("ADMIN")}
                  className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                    actingRole === "ADMIN"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Admin
                </button>
              )}
            </div>
          )}

          {/* User Auth Section */}
        
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-2 pr-3 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition shadow-sm"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 text-xs">
                  {user.firstName?.charAt(0) || "U"}
                </div>
                <span className="hidden sm:inline font-semibold text-slate-900">
                  {user.firstName}
                </span>
                {(isSeller || isAdmin) && (
                  <span
                    className={`hidden sm:inline rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      actingRole === "SELLER"
                        ? "bg-emerald-50 text-emerald-700"
                        : actingRole === "ADMIN"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-indigo-50 text-indigo-700"
                    }`}
                  >
                    {actingRole}
                  </span>
                )}
                <ChevronDownIcon className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* User Dropdown */}
              {userDropdownOpen && (
                <>
                
                  <div className="absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 z-50">
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                          Acting: {actingRole}
                        </span>
                      </div>

                      {(isSeller || isAdmin) && (
                        <div className="mt-2 flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-[10px] font-bold">
                          <button
                            type="button"
                            onClick={() => setActingRole("CUSTOMER")}
                            className={`flex-1 rounded-md py-1 transition cursor-pointer ${
                              actingRole === "CUSTOMER"
                                ? "bg-white text-indigo-700 shadow-xs"
                                : "text-slate-500"
                            }`}
                          >
                            Customer
                          </button>
                          {isSeller && (
                            <button
                              type="button"
                              onClick={() => setActingRole("SELLER")}
                              className={`flex-1 rounded-md py-1 transition cursor-pointer ${
                                actingRole === "SELLER"
                                  ? "bg-emerald-600 text-white shadow-xs"
                                  : "text-slate-500"
                              }`}
                            >
                              Seller
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setActingRole("ADMIN")}
                              className={`flex-1 rounded-md py-1 transition cursor-pointer ${
                                actingRole === "ADMIN"
                                  ? "bg-slate-900 text-white shadow-xs"
                                  : "text-slate-500"
                              }`}
                            >
                              Admin
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="py-1">
                      <Link
                        to="/"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                        <span>Account Overview</span>
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => {
                          setActingRole("CUSTOMER");
                          setUserDropdownOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <SparklesIcon className="w-3.5 h-3.5 text-indigo-500" />
                        <span>My Orders</span>
                      </Link>
                      <Link
                        to="/cart"
                        onClick={() => {
                          setActingRole("CUSTOMER");
                          setUserDropdownOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <ShoppingBagIcon className="w-3.5 h-3.5 text-slate-400" />
                        <span>My Cart ({cartItemCount})</span>
                      </Link>

                      <div className="border-t border-slate-100 my-1"></div>

                      <Link
                        to="/seller/kyc"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <ShieldCheckIcon className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Seller KYC Portal</span>
                      </Link>
                      <Link
                        to="/seller/products"
                        onClick={() => {
                          if (isSeller) setActingRole("SELLER");
                          setUserDropdownOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <BuildingIcon className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Seller Dashboard</span>
                      </Link>
                      <Link
                        to="/seller/orders"
                        onClick={() => {
                          if (isSeller) setActingRole("SELLER");
                          setUserDropdownOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <TruckIcon className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Seller Orders</span>
                      </Link>
                      <Link
                        to="/seller/analytics"
                        onClick={() => {
                          if (isSeller) setActingRole("SELLER");
                          setUserDropdownOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <svg className="w-3.5 h-3.5 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="20" x2="18" y2="10" />
                          <line x1="12" y1="20" x2="12" y2="4" />
                          <line x1="6" y1="20" x2="6" y2="14" />
                        </svg>
                        <span>Seller Analytics</span>
                      </Link>
                      {isAdmin && (
                        <>
                          <Link
                            to="/admin/kyc"
                            onClick={() => {
                              setActingRole("ADMIN");
                              setUserDropdownOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-amber-700 bg-amber-50/70 hover:bg-amber-100 transition"
                          >
                            <ShieldCheckIcon className="w-3.5 h-3.5 text-amber-600" />
                            <span>Admin KYC Review</span>
                          </Link>
                          <Link
                            to="/admin/categories"
                            onClick={() => {
                              setActingRole("ADMIN");
                              setUserDropdownOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 transition"
                          >
                            <SparklesIcon className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Manage Categories</span>
                          </Link>
                          <Link
                            to="/admin/orders"
                            onClick={() => {
                              setActingRole("ADMIN");
                              setUserDropdownOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-sky-700 bg-sky-50/70 hover:bg-sky-100 transition"
                          >
                            <TruckIcon className="w-3.5 h-3.5 text-sky-600" />
                            <span>Platform Orders</span>
                          </Link>
                          <Link
                            to="/admin/coupons"
                            onClick={() => {
                              setActingRole("ADMIN");
                              setUserDropdownOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100 transition"
                          >
                            <SparklesIcon className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Manage Coupons</span>
                          </Link>
                          <Link
                            to="/admin/analytics"
                            onClick={() => {
                              setActingRole("ADMIN");
                              setUserDropdownOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 transition"
                          >
                            <svg className="w-3.5 h-3.5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="18" y1="20" x2="18" y2="10" />
                              <line x1="12" y1="20" x2="12" y2="4" />
                              <line x1="6" y1="20" x2="6" y2="14" />
                            </svg>
                            <span>Platform Analytics</span>
                          </Link>
                          <Link
                            to="/admin/notifications"
                            onClick={() => {
                              setActingRole("ADMIN");
                              setUserDropdownOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-violet-700 bg-violet-50/70 hover:bg-violet-100 transition"
                          >
                            <svg className="w-3.5 h-3.5 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                              <polyline points="22,6 12,13 2,6" />
                            </svg>
                            <span>Email Queue</span>
                          </Link>
                        </>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                      >
                        <LogOutIcon className="w-3.5 h-3.5 text-rose-500" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100/70 transition"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm shadow-slate-900/20 hover:bg-indigo-600 transition duration-200"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <span className="text-sm">☰</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden space-y-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Home
          </Link>
          <Link
            to="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            All Products
          </Link>
          <Link
            to="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Search Catalog
          </Link>
        </div>
      )}
    </header>
  );
}
