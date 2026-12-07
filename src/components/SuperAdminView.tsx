import {
  ArrowLeft,
  FolderPlus,
  ImagePlus,
  Lock,
  LogOut,
  PackagePlus,
  Pencil,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { FormEvent, useState } from "react";
import { formatFrw } from "../data/catalog";
import { loginAdmin, type CategoryRecord, type StoreRecord } from "../lib/api";
import { compressImageFile } from "../lib/image";
import {
  Order,
  OrderStatus,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  ProductVisualPreset,
} from "../types/store";
import { ProductVisual } from "./ProductVisual";

interface SuperAdminViewProps {
  products: Product[];
  orders: Order[];
  rentals?: import("../types/store").RentalRequest[];
  categories: CategoryRecord[];
  store: StoreRecord | null;
  isAuthenticated: boolean;
  onLoginSuccess: () => void;
  onLogout: () => void;
  onBackToStore: () => void;
  onAddProduct: (product: Product) => Promise<void> | void;
  onUpdateProduct: (productId: string, product: Product) => Promise<void> | void;
  onDeleteProduct: (productId: string) => Promise<void> | void;
  onResetCatalog: () => Promise<void> | void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void> | void;
  onDeleteOrder: (orderId: string) => Promise<void> | void;
  onUpdateRentalStatus?: (id: string, status: import("../types/store").RentalStatus) => Promise<void> | void;
  onAddCategory: (name: string) => Promise<void> | void;
  onUpdateCategory: (categoryId: string, name: string) => Promise<void> | void;
  onDeleteCategory: (categoryId: string) => Promise<void> | void;
}

const PRESET_TO_IMAGE: Partial<Record<ProductVisualPreset, string>> = {
  "sony-camera": "/src/assets/images/product_sony_alpha_camera_1796506149641.jpg",
  "flagship-phone": "/src/assets/images/product_flagship_smartphone_1796506150022.jpg",
  ultrabook: "/src/assets/images/product_ultrabook_laptop_1796506149932.jpg",
  "security-cctv": "/src/assets/images/product_security_camera_1796506150502.jpg",
  "lens-parts": "/src/assets/images/product_camera_lens_parts_1796506150420.jpg",
};

const VISUAL_PRESET_OPTIONS: { value: ProductVisualPreset; label: string }[] = [
  { value: "sony-camera", label: "Studio Mirrorless Camera (Photo)" },
  { value: "nikon-camera", label: "Nikon Full-Frame Camera (Render)" },
  { value: "lens-parts", label: "Telephoto Lens & Battery Parts (Photo)" },
  { value: "security-cctv", label: "4K Security CCTV Kit (Photo)" },
  { value: "solar-ptz", label: "Solar 4G PTZ Security Camera (Render)" },
  { value: "flagship-phone", label: "Flagship Smartphone (Photo)" },
  { value: "tablet", label: "Pro Tablet & Stylus (Render)" },
  { value: "ultrabook", label: "Aluminum Ultrabook Laptop (Photo)" },
  { value: "headphones", label: "Wireless ANC Headphones (Render)" },
  { value: "smart-tv", label: "4K QLED Smart TV (Render)" },
  { value: "gan-charger", label: "65W GaN Fast Charger (Render)" },
  { value: "nvme-ssd", label: "Portable NVMe SSD (Render)" },
];

const DEFAULT_SPECS_INPUT = "Condition: Brand New Sealed\nWarranty: 12 Months Kigali";

export function SuperAdminView({
  products,
  orders,
  rentals = [],
  categories,
  store,
  isAuthenticated,
  onLoginSuccess,
  onLogout,
  onBackToStore,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetCatalog,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateRentalStatus,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}: SuperAdminViewProps) {
  const categoryOptions =
    categories.length > 0 ? categories.map((c) => c.name) : PRODUCT_CATEGORIES;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [adminEmail, setAdminEmail] = useState("iceprinceempire@gmail.com");

  const [activeTab, setActiveTab] = useState<"inventory" | "orders" | "rentals" | "categories">(
    "inventory",
  );

  // Add / edit product form state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<ProductCategory>(
    categoryOptions[0] ?? "Cameras",
  );
  const [priceFrw, setPriceFrw] = useState("");
  const [stock, setStock] = useState("5");
  const [visualPreset, setVisualPreset] = useState<ProductVisualPreset>("sony-camera");
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [specsInput, setSpecsInput] = useState(DEFAULT_SPECS_INPUT);
  const [offerType, setOfferType] = useState<"buy" | "rent" | "both">("buy");
  const [rentalPricePerDayFrw, setRentalPricePerDayFrw] = useState("");
  const [rentalDepositFrw, setRentalDepositFrw] = useState("");
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Category form state
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);
  const [categoryNotice, setCategoryNotice] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [isCategorySaving, setIsCategorySaving] = useState(false);

  const [orderError, setOrderError] = useState<string | null>(null);

  const resetProductForm = () => {
    setEditingProduct(null);
    setName("");
    setBrand("");
    setCategory(categoryOptions[0] ?? "Cameras");
    setPriceFrw("");
    setStock("5");
    setVisualPreset("sony-camera");
    setCustomImageUrl("");
    setDescription("");
    setSpecsInput(DEFAULT_SPECS_INPUT);
    setOfferType("buy");
    setRentalPricePerDayFrw("");
    setRentalDepositFrw("");
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsLoggingIn(true);
    try {
      const user = await loginAdmin(email, password);
      if (user.role !== "super_admin" && (user.role as string) !== "admin" && (user.role as string) !== "superAdmin") {
        setAuthError("This account does not have Super Admin access.");
        return;
      }
      setAdminEmail(user.email);
      setPassword("");
      onLoginSuccess();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : "Invalid Super Admin email or password. Please check your credentials.",
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setBrand(product.brand);
    setCategory(product.category);
    setPriceFrw(String(product.priceFrw));
    setStock(String(product.stock));
    setVisualPreset(product.visualPreset);
    setCustomImageUrl(product.imageUrl ?? "");
    setDescription(product.description);
    setSpecsInput(
      Object.entries(product.specs ?? {})
        .map(([key, value]) => `${key}: ${value}`)
        .join("\n") || DEFAULT_SPECS_INPUT,
    );
    setOfferType((product.offerType as "buy"|"rent"|"both") ?? "buy");
    setRentalPricePerDayFrw(product.rentalPricePerDayFrw ? String(product.rentalPricePerDayFrw) : "");
    setRentalDepositFrw(product.rentalDepositFrw ? String(product.rentalDepositFrw) : "");
    setFormNotice(null);
    setFormError(null);
    window.setTimeout(() => {
      document
        .getElementById("admin-product-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setIsUploading(true);
    setFormError(null);
    setFormNotice(null);
    try {
      const compressed = await compressImageFile(file);
      setCustomImageUrl(compressed);
      setFormNotice(`Image optimized (${Math.max(1, Math.round(compressed.length / 1024))} KB).`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not process that image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormNotice(null);
    setFormError(null);

    const parsedPrice = Number(priceFrw);
    const parsedStock = Number(stock);

    if (!name.trim() || !brand.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError("Please enter a valid product name, brand, and price in FRW.");
      return;
    }

    const specs: Record<string, string> = {};
    specsInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const idx = line.indexOf(":");
        if (idx > 0) {
          const k = line.slice(0, idx).trim();
          const v = line.slice(idx + 1).trim();
          if (k && v) specs[k] = v;
        }
      });

    const resolvedImage =
      customImageUrl.trim() || PRESET_TO_IMAGE[visualPreset] || editingProduct?.imageUrl || "";

    const base: Product = {
      id: editingProduct?.id ?? `sp-custom-${Date.now()}`,
      sku: editingProduct?.sku ?? `SP-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      brand: brand.trim(),
      category,
      priceFrw: Math.round(parsedPrice),
      stock: Math.max(0, Math.round(Number.isFinite(parsedStock) ? parsedStock : 1)),
      featured: editingProduct?.featured,
      imageUrl: resolvedImage,
      visualPreset,
      description:
        description.trim() ||
        `Available in Kigali local inventory at PRINCE ONLINE STORE (${category}).`,
      specs: Object.keys(specs).length > 0 ? specs : { Availability: "In Stock Kigali" },
    };

    setIsSaving(true);
    try {
      if (editingProduct) {
        await onUpdateProduct(editingProduct.id, base);
        setFormNotice(`Updated "${base.name}" in the MongoDB catalog.`);
      } else {
        await onAddProduct(base);
        setFormNotice(`Added "${base.name}" to the storefront catalog.`);
      }
      resetProductForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save the product.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    setFormError(null);
    try {
      await onDeleteProduct(product.id);
      if (editingProduct?.id === product.id) resetProductForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not delete the product.");
    }
  };

  const handleResetCatalog = async () => {
    setFormError(null);
    try {
      await onResetCatalog();
      resetProductForm();
      setFormNotice("Default PRINCE ONLINE STORE catalog restored in MongoDB.");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not restore the catalog.");
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    setCategoryNotice(null);
    setCategoryError(null);
    const value = newCategory.trim();
    if (!value) {
      setCategoryError("Please enter a category name.");
      return;
    }
    setIsCategorySaving(true);
    try {
      if (editingCategory) {
        await onUpdateCategory(editingCategory.id, value);
        setCategoryNotice(`Renamed category to "${value}".`);
      } else {
        await onAddCategory(value);
        setCategoryNotice(`Added category "${value}".`);
      }
      setNewCategory("");
      setEditingCategory(null);
    } catch (err) {
      setCategoryError(err instanceof Error ? err.message : "Could not save the category.");
    } finally {
      setIsCategorySaving(false);
    }
  };

  const handleEditCategory = (record: CategoryRecord) => {
    setEditingCategory(record);
    setNewCategory(record.name);
    setCategoryNotice(null);
    setCategoryError(null);
  };

  const handleCancelEditCategory = () => {
    setEditingCategory(null);
    setNewCategory("");
    setCategoryNotice(null);
    setCategoryError(null);
  };

  const handleDeleteCategory = async (record: CategoryRecord) => {
    setCategoryNotice(null);
    setCategoryError(null);
    try {
      await onDeleteCategory(record.id);
      setCategoryNotice(`Removed category "${record.name}".`);
    } catch (err) {
      setCategoryError(err instanceof Error ? err.message : "Could not delete the category.");
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setOrderError(null);
    try {
      await onUpdateOrderStatus(orderId, status);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "Could not update the order status.");
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setOrderError(null);
    try {
      await onDeleteOrder(orderId);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "Could not delete the order.");
    }
  };

  if (!isAuthenticated) {
    return (
      <section className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-5">
            <Lock className="w-5 h-5" />
          </div>

          <h1 className="font-display text-2xl font-bold text-slate-900">
            Super Admin Console
          </h1>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Sign in to manage PRINCE ONLINE STORE inventory, FRW pricing, and Rwanda customer orders.
          </p>

          {authError && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="iceprinceempire@gmail.com"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#FF5500]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-2.5 bg-slate-900 hover:bg-[#FF5500] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoggingIn ? "Signing In..." : "Sign In to Admin"}
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToStore}
            className="mt-5 w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </button>
        </div>
      </section>
    );
  }

  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const totalRevenueFrw = orders.reduce((sum, o) => sum + o.totalFrw, 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Super Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Signed in as <span className="font-medium text-slate-800">{adminEmail}</span>
            {store ? ` Â· ${store.name} (${store.id})` : ""}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Storefront</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-rose-600 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Catalog Products</p>
          <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {products.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Kigali Stock Units</p>
          <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {totalUnits}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Orders</p>
          <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {orders.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Order Volume</p>
          <p className="font-mono text-2xl font-bold text-[#FF5500] mt-1 tabular-nums">
            {formatFrw(totalRevenueFrw)}
          </p>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-3 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("inventory")}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "inventory"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Products &amp; Add Inventory
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "orders"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Customer Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("categories")}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "categories"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Categories ({categories.length})
        </button>
      </div>

      {activeTab === "inventory" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add / Edit Product Form */}
          <div
            id="admin-product-form"
            className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <PackagePlus className="w-5 h-5 text-[#FF5500]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
              </div>
              {editingProduct && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Cancel editing"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {formNotice && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium">
                {formNotice}
              </div>
            )}
            {formError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-3.5">
              <div>
                <label htmlFor="prod-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Product Name
                </label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nikon D850 DSLR Body"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="prod-brand"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Brand
                  </label>
                  <input
                    id="prod-brand"
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Nikon"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-cat"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="prod-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="prod-price"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Price (FRW)
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min="100"
                    step="500"
                    required
                    value={priceFrw}
                    onChange={(e) => setPriceFrw(e.target.value)}
                    placeholder="1850000"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#FF5500]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-stock"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Stock Qty
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#FF5500]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="prod-preset"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Product Visual
                </label>
                <select
                  id="prod-preset"
                  value={visualPreset}
                  onChange={(e) => setVisualPreset(e.target.value as ProductVisualPreset)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                >
                  {VISUAL_PRESET_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prod-img"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Custom Image URL (Optional)
                </label>
                <input
                  id="prod-img"
                  type="text"
                  value={customImageUrl.startsWith("data:") ? "" : customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="Leave blank to use studio visual above"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                />

                <label className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{isUploading ? "Compressing..." : "Upload & compress image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    disabled={isUploading}
                    onChange={(e) => void handleImageUpload(e.target.files?.[0])}
                  />
                </label>

                {customImageUrl && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="w-14 h-10 rounded overflow-hidden border border-slate-200 bg-slate-100">
                      <ProductVisual
                        imageUrl={customImageUrl}
                        preset={visualPreset}
                        alt="Selected product"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setCustomImageUrl("")}
                      className="text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      Remove image
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="prod-desc"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Description
                </label>
                <textarea
                  id="prod-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key highlights for Kigali shoppers..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-specs"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Specifications (Key: Value per line)
                </label>
                <textarea
                  id="prod-specs"
                  rows={2}
                  value={specsInput}
                  onChange={(e) => setSpecsInput(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving || isUploading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                <span>
                  {isSaving
                    ? "Saving to MongoDB..."
                    : editingProduct
                      ? "Save Product Changes"
                      : "Publish Product to Store"}
                </span>
              </button>
            </form>
          </div>

          {/* Inventory Table */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                Active Store Inventory
              </h2>
              <button
                type="button"
                onClick={() => void handleResetCatalog()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Default Catalog</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Price (FRW)</th>
                    <th className="py-3 px-4 text-right">Stock</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-9 rounded overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                            <ProductVisual
                              imageUrl={product.imageUrl}
                              preset={product.visualPreset}
                              alt={product.name}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 truncate max-w-[220px]">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {product.brand} Â· <span className="font-mono">{product.sku}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {product.category}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatFrw(product.priceFrw)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-700 tabular-nums">
                        {product.stock}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEditProduct(product)}
                            aria-label={`Edit ${product.name}`}
                            className="p-1.5 text-slate-400 hover:text-[#FF5500] rounded transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(product)}
                            aria-label={`Delete ${product.name}`}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === "orders" ? (
        /* Orders Inspector */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-bold text-slate-900">
              Rwanda Customer Orders
            </h2>
          </div>

          {orderError && (
            <div className="m-6 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
              {orderError}
            </div>
          )}

          {orders.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No orders recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-bold text-slate-900">#{order.id}</span>
                      <span aria-hidden="true">Â·</span>
                      <span>{new Date(order.createdAt).toLocaleString()}</span>
                      <span aria-hidden="true">Â·</span>
                      <span>{order.paymentMethod}</span>
                    </div>
                    <p className="font-display text-base font-semibold text-slate-900">
                      {order.customerName} Â·{" "}
                      <span className="font-mono text-sm font-normal text-slate-600 tabular-nums">
                        {order.phone}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Delivery: {order.district} â€” {order.address}
                    </p>
                    <ul className="pt-1 text-xs text-slate-700 space-y-0.5">
                      {order.items.map((item, idx) => (
                        <li key={`${order.id}-${idx}`} className="tabular-nums">
                          {item.quantity}x {item.name} ({formatFrw(item.priceFrw)})
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex sm:flex-row flex-col sm:items-center gap-4 shrink-0">
                    <div className="sm:text-right">
                      <p className="text-xs text-slate-500">Order Total</p>
                      <p className="font-mono text-lg font-bold text-[#FF5500] tabular-nums">
                        {formatFrw(order.totalFrw)}
                      </p>
                    </div>

                    <select
                      aria-label={`Order status for ${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        void handleStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#FF5500] cursor-pointer"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleDeleteOrder(order.id)}
                      aria-label={`Delete order ${order.id}`}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer self-end sm:self-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Categories Manager */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-[#FF5500]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {editingCategory ? "Edit Category" : "Add Category"}
                </h2>
              </div>
              {editingCategory && (
                <button
                  type="button"
                  onClick={handleCancelEditCategory}
                  aria-label="Cancel editing category"
                  className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {categoryNotice && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium">
                {categoryNotice}
              </div>
            )}
            {categoryError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
                {categoryError}
              </div>
            )}

            <form onSubmit={handleAddCategory} className="space-y-3">
              <div>
                <label
                  htmlFor="cat-name"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Category Name
                </label>
                <input
                  id="cat-name"
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. Drones & Gimbals"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                />
              </div>
              <button
                type="submit"
                disabled={isCategorySaving}
                className="w-full py-2.5 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isCategorySaving
                  ? "Saving..."
                  : editingCategory
                    ? "Save Category Changes"
                    : "Add Category to MongoDB"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="font-display text-base font-bold text-slate-900">
                Store Categories
              </h2>
            </div>
            <ul className="divide-y divide-slate-100">
              {categories.map((record) => (
                <li
                  key={record.id}
                  className="px-6 py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">{record.name}</p>
                    <p className="text-xs text-slate-500 font-mono">{record.id}</p>
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleEditCategory(record)}
                      aria-label={`Edit category ${record.name}`}
                      className="p-1.5 text-slate-400 hover:text-[#FF5500] rounded transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteCategory(record)}
                      aria-label={`Delete category ${record.name}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

