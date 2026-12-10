import { ShoppingBag, Menu, X, Phone, UserCircle2, LogOut } from "lucide-react";
import { useState } from "react";
import { STORE_INFO } from "../data/catalog";
import { PRODUCT_CATEGORIES } from "../types/store";
import type { AuthUser } from "../types/store";

interface HeaderProps {
  cartCount: number;
  activeView: "storefront" | "admin" | "account";
  selectedCategory: string;
  categories?: string[];
  currentUser: AuthUser | null;
  onOpenCart: () => void;
  onNavigateStore: (category?: string, anchorId?: string) => void;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
  onOpenServices: () => void;
  onOpenPaymentMethods: () => void;
  onLogout: () => void;
}

export function Header({
  cartCount,
  activeView,
  selectedCategory,
  categories,
  currentUser,
  onOpenCart,
  onNavigateStore,
  onOpenAuth,
  onOpenAccount,
  onOpenServices,
  onOpenPaymentMethods,
  onLogout,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const categoryList =
    categories && categories.length > 0 ? categories : PRODUCT_CATEGORIES;

  const handleLink = (category?: string, anchorId?: string) => {
    setMobileMenuOpen(false);
    onNavigateStore(category, anchorId);
  };

  return (
    <header className="relative z-40">
      {/* Top Sticky Dark Navy Radios-Style Utility & Brand Bar */}
      <div className="sticky top-0 z-40 bg-[#0B1221] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => handleLink("All", "top")}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF5500]"
          >
            {STORE_INFO.name}
          </button>

          {/* Zone 2: Concise Single-Line Top Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-slate-300"
          >
            <button
              type="button"
              onClick={() => handleLink("All", "catalog-section")}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => handleLink("Cameras", "catalog-section")}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cameras
            </button>
            <button
              type="button"
              onClick={() => handleLink("Security Cameras", "catalog-section")}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Security
            </button>
            <button
              type="button"
              onClick={() => handleLink(undefined, "delivery-section")}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Delivery
            </button>
            <button
              type="button"
              onClick={onOpenServices}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Our Services
            </button>
            <button
              type="button"
              onClick={onOpenPaymentMethods}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Payment Method
            </button>
          </nav>

          {/* Zone 3: Account + Cart + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            {currentUser ? (
              <div className="hidden sm:flex items-center gap-2">
                <button type="button" onClick={onOpenAccount} className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-200 hover:text-white border border-white/15 rounded-lg cursor-pointer">
                  <UserCircle2 className="w-4 h-4 text-[#FF6B2B]" />
                  <span className="max-w-[120px] truncate">{currentUser.name.split(" ")[0]}</span>
                </button>
                <button type="button" onClick={onLogout} aria-label="Sign out" className="p-2 text-slate-300 hover:text-white border border-white/10 rounded-lg cursor-pointer"><LogOut className="w-4 h-4" /></button>
              </div>
            ) : (
              <button type="button" onClick={onOpenAuth} className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-200 hover:text-white border border-white/15 rounded-lg cursor-pointer">
                <UserCircle2 className="w-4 h-4" />
                <span>Sign In</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#FF5500] hover:bg-[#E04800] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              <span className="tabular-nums font-mono text-xs bg-black/25 px-1.5 py-0.5 rounded">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 text-slate-200 hover:text-white rounded-lg border border-white/15 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Vibrant Orange Main Navigation Menu Bar (Radios Storefront Aesthetic) */}
      <div className="hidden md:block bg-[#FF5500] text-white border-b border-[#E04800]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-6">
          <nav
            aria-label="Store categories"
            className="flex items-center gap-5 overflow-x-auto text-xs lg:text-sm font-semibold"
          >
            <button
              type="button"
              onClick={() => handleLink("All", "catalog-section")}
              className={`py-1 whitespace-nowrap shrink-0 transition-opacity cursor-pointer underline-offset-4 ${
                activeView === "storefront" && selectedCategory === "All"
                  ? "underline"
                  : "opacity-90 hover:opacity-100 hover:underline"
              }`}
            >
              All Products
            </button>
            {categoryList.map((category) => {
              const isSelected = activeView === "storefront" && selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleLink(category, "catalog-section")}
                  className={`py-1 whitespace-nowrap shrink-0 transition-opacity cursor-pointer underline-offset-4 ${
                    isSelected
                      ? "underline"
                      : "opacity-90 hover:opacity-100 hover:underline"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </nav>

          <a
            href={STORE_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-white/95 hover:text-white whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            <span className="tabular-nums font-mono">{STORE_INFO.phone}</span>
          </a>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0F172A] text-white border-b border-white/10 px-4 py-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleLink("All", "catalog-section")}
            className="text-left py-2.5 px-2 text-sm font-medium text-slate-200 hover:text-white"
          >
            All Products
          </button>
          {categoryList.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleLink(category, "catalog-section")}
              className="text-left py-2 px-2 text-sm font-medium text-slate-300 hover:text-white"
            >
              {category}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleLink(undefined, "delivery-section")}
            className="text-left py-2.5 px-2 text-sm font-medium text-slate-200 hover:text-white"
          >
            Local Delivery
          </button>
          <button
            type="button"
            onClick={() => { setMobileMenuOpen(false); onOpenServices(); }}
            className="text-left py-2.5 px-2 text-sm font-medium text-slate-200 hover:text-white"
          >
            Our Services
          </button>
          <button
            type="button"
            onClick={() => { setMobileMenuOpen(false); onOpenPaymentMethods(); }}
            className="text-left py-2.5 px-2 text-sm font-medium text-slate-200 hover:text-white"
          >
            Payment Method
          </button>
          {currentUser ? (
            <>
              <button type="button" onClick={() => { setMobileMenuOpen(false); onOpenAccount(); }} className="text-left py-2.5 px-2 text-sm font-medium text-slate-200 hover:text-white">My Account ({currentUser.name.split(" ")[0]})</button>
              <button type="button" onClick={() => { setMobileMenuOpen(false); onLogout(); }} className="text-left py-2.5 px-2 text-sm font-medium text-slate-300 hover:text-white">Sign Out</button>
            </>
          ) : (
            <button type="button" onClick={() => { setMobileMenuOpen(false); onOpenAuth(); }} className="text-left py-2.5 px-2 text-sm font-medium text-slate-200 hover:text-white">Sign In / Create Account</button>
          )}
        </div>
      )}
    </header>
  );
}

