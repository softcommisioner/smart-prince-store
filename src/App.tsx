import { useEffect, useMemo, useState } from "react";
import { CartDrawer } from "./components/CartDrawer";
import { CatalogSection, SortOption } from "./components/CatalogSection";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { LocalDeliverySection } from "./components/LocalDeliverySection";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { ShoppingAssistantWidget } from "./components/ShoppingAssistantWidget";
import { SuperAdminView } from "./components/SuperAdminView";
import { AuthModal } from "./components/AuthModal";
import { AccountView } from "./components/AccountView";
import { PaymentMethodsModal } from "./components/PaymentMethodsModal";
import { ServiceRequestModal, type ServiceStep } from "./components/ServiceRequestModal";
import {
  createCategory,
  createOrder,
  createProduct,
  deleteCategory,
  deleteOrder,
  deleteProduct,
  fetchBootstrap,
  fetchProduct,
  updateCategory,
  updateOrderStatus,
  updateProduct,
  type CategoryRecord,
  type StoreRecord,
  updateRentalStatus,
  fetchMe,
  logoutAccount,
} from "./lib/api";
import {
  CartItem,
  DeliveryZone,
  Order,
  OrderStatus,
  PaymentMethod,
  PRODUCT_CATEGORIES,
  Product,
  RentalRequest,
  RentalStatus,
  AuthUser,
} from "./types/store";

const CART_STORAGE_KEY = "smart_prince_cart_v1";

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeProduct(input: Product): Product {
  const price = Number(input.priceFrw);
  const stock = Number(input.stock);
  return {
    ...input,
    id: String(input.id ?? ""),
    sku: String(input.sku ?? ""),
    name: String(input.name ?? "Product"),
    brand: String(input.brand ?? ""),
    category: input.category ?? "Electronics",
    priceFrw: Number.isFinite(price) ? Math.round(price) : 0,
    stock: Number.isFinite(stock) ? Math.max(0, Math.round(stock)) : 0,
    description: String(input.description ?? ""),
    specs: input.specs && typeof input.specs === "object" ? input.specs : {},
    visualPreset: input.visualPreset ?? "flagship-phone",
  };
}

const DEFAULT_CATEGORIES: CategoryRecord[] = PRODUCT_CATEGORIES.map((name, index) => ({
  id: `default-${index}`,
  name,
  order: index,
}));

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [rentals, setRentals] = useState<RentalRequest[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadStored<CartItem[]>(CART_STORAGE_KEY, []),
  );
  const [categories, setCategories] = useState<CategoryRecord[]>(DEFAULT_CATEGORIES);
  const [store, setStore] = useState<StoreRecord | null>(null);
  const [dataState, setDataState] = useState<"loading" | "online" | "offline">("loading");
  const [bootstrapError, setBootstrapError] = useState<string>("");

  const [activeView, setActiveView] = useState<"storefront" | "admin" | "account">("storefront");
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const role = String(currentUser?.role || "");
  const canAccessAdmin = role === "super_admin" || role === "admin" || role === "superAdmin";

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [serviceModal, setServiceModal] = useState<{ open: boolean; step: ServiceStep }>({
    open: false,
    step: "select",
  });
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await fetchBootstrap();
        if (cancelled) return;
        setProducts((data.products ?? []).map(normalizeProduct));
        setOrders(Array.isArray(data.orders) ? data.orders : []);
        if (data.rentals) setRentals(data.rentals);
        setCategories(
          data.categories && data.categories.length > 0 ? data.categories : DEFAULT_CATEGORIES,
        );
        setStore(data.store ?? null);
        if (data.dbError?.message) {
          console.error("[PRINCE ONLINE STORE] Bootstrap DB error:", data.dbError.message);
          setBootstrapError(String(data.dbError.message));
          setDataState("offline");
        } else {
          setDataState("online");
        }
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : String(error);
        console.error("[PRINCE ONLINE STORE] Failed to load MongoDB store data:", message);
        setBootstrapError(message);
        setDataState("offline");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (window.location.pathname === "/admin") setActiveView("admin");
    void fetchMe().then((u) => {
      if (u) {
        setCurrentUser(u);
        const r = String(u.role || "");
        if ((r === "super_admin" || r === "admin" || r === "superAdmin") && window.location.pathname === "/admin") {
          setAdminAuthenticated(true);
          setActiveView("admin");
        }
      }
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const categoryNames = useMemo(
    () => (categories.length > 0 ? categories.map((c) => c.name) : PRODUCT_CATEGORIES),
    [categories],
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const categoryMatch =
        selectedCategory === "All" || item.category === selectedCategory;
      if (!categoryMatch) return false;
      if (!query) return true;

      return (
        item.name.toLowerCase().includes(query) ||
        item.brand.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceFrw - b.priceFrw);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.priceFrw - a.priceFrw);
    }
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [products, selectedCategory, searchQuery, sortBy]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(product.stock, i.quantity + quantity) }
            : i,
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
    });

    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const nextQty = Math.min(item.product.stock, item.quantity + delta);
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handlePlaceOrder = async (orderInput: {
    customerName: string;
    phone: string;
    district: string;
    address: string;
    deliveryZone: DeliveryZone;
    paymentMethod: PaymentMethod;
    deliveryFeeFrw: number;
    subtotalFrw: number;
    totalFrw: number;
    customerEmail?: string;
    paymentScreenshot?: string;
    paymentTargetPhone?: string;
  }): Promise<Order> => {
    const items = cart.map((c) => ({
      productId: c.product.id,
      name: c.product.name,
      priceFrw: c.product.priceFrw,
      quantity: c.quantity,
    }));

    const created = await createOrder({ ...orderInput, items });

    setOrders((prev) => [created, ...prev]);
    setProducts((prev) =>
      prev.map((product) => {
        const line = items.find((item) => item.productId === product.id);
        if (!line) return product;
        return { ...product, stock: Math.max(0, product.stock - line.quantity) };
      }),
    );
    setCart([]);
    return created;
  };

  const handleNavigateStore = (category?: string, anchorId?: string) => {
    setActiveView("storefront");
    if (category) {
      setSelectedCategory(category);
    }
    if (anchorId) {
      window.setTimeout(() => {
        document.getElementById(anchorId)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };

  const handleAddProduct = async (newProduct: Product) => {
    const created = await createProduct(newProduct);
    setProducts((prev) => [normalizeProduct(created), ...prev]);
  };

  const handleAuth = (user: AuthUser) => {
    setCurrentUser(user);
    setAuthOpen(false);
    const r = String(user.role || "");
    if (r === "super_admin" || r === "admin" || r === "superAdmin") {
      setAdminAuthenticated(true);
      if (window.location.pathname === "/admin") setActiveView("admin");
    }
  };

  const handleLogout = async () => {
    await logoutAccount();
    setCurrentUser(null);
    setAdminAuthenticated(false);
    if (activeView === "account" || activeView === "admin") setActiveView("storefront");
  };

  const handleUpdateProduct = async (productId: string, updates: Product) => {
    const updated = await updateProduct(productId, updates);
    setProducts((prev) =>
      prev.map((product) => (product.id === productId ? normalizeProduct(updated) : product)),
    );
  };

  const handleOpenProduct = (product: Product) => {
    setActiveProduct(product);
    void fetchProduct(product.id)
      .then((fresh) =>
        setActiveProduct((current) =>
          current && current.id === product.id ? normalizeProduct(fresh) : current,
        ),
      )
      .catch((error) => {
        console.error("[PRINCE ONLINE STORE] Could not refresh product detail:", error);
      });
  };

  const handleDeleteProduct = async (productId: string) => {
    await deleteProduct(productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((c) => c.product.id !== productId));
  };

  const handleUpdateRentalStatus = async (id: string, status: RentalStatus) => {
    try {
      const updated = await updateRentalStatus(id, status);
      setRentals((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    } catch (error) {
      console.error("[PRINCE ONLINE STORE] Failed to update rental:", error);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const updated = await updateOrderStatus(orderId, status);
    setOrders((prev) => prev.map((order) => (order.id === orderId ? updated : order)));
  };

  const handleDeleteOrder = async (orderId: string) => {
    await deleteOrder(orderId);
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  const handleAddCategory = async (name: string) => {
    const created = await createCategory(name);
    setCategories((prev) => [...prev, created]);
  };

  const handleUpdateCategory = async (categoryId: string, name: string) => {
    const updated = await updateCategory(categoryId, name);
    setCategories((prev) =>
      prev.map((category) => (category.id === categoryId ? updated : category)),
    );
  };

  const handleDeleteCategory = async (categoryId: string) => {
    await deleteCategory(categoryId);
    setCategories((prev) => prev.filter((category) => category.id !== categoryId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {dataState === "offline" && (
        <div className="bg-amber-100 text-amber-900 text-xs font-medium px-4 py-2 text-center">
          Showing saved catalog — could not reach the MongoDB API{bootstrapError ? `: ${bootstrapError}` : ""}. Start the server to sync live store data.
        </div>
      )}

      {activeView !== "admin" && (
        <Header
          cartCount={cartCount}
          activeView={activeView}
          selectedCategory={selectedCategory}
          categories={categoryNames}
          currentUser={currentUser}
          onOpenCart={() => setCartOpen(true)}
          onNavigateStore={handleNavigateStore}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenAccount={() => { if (currentUser) setActiveView("account"); else setAuthOpen(true); }}
          onOpenServices={() => setServiceModal({ open: true, step: "select" })}
          onOpenPaymentMethods={() => setPaymentModalOpen(true)}
          onLogout={() => void handleLogout()}
        />
      )}

      <main className="flex-1">
        {activeView === "admin" ? (
          <SuperAdminView
            products={products}
            orders={orders}
            rentals={rentals}
            categories={categories}
            store={store}
            isAuthenticated={adminAuthenticated}
            onLoginSuccess={() => setAdminAuthenticated(true)}
            onLogout={() => setAdminAuthenticated(false)}
            onBackToStore={() => setActiveView("storefront")}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onUpdateRentalStatus={handleUpdateRentalStatus}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        ) : activeView === "account" && currentUser ? (
          <AccountView
            user={currentUser}
            onLogout={() => void handleLogout()}
            onBack={() => setActiveView("storefront")}
            onProductCreated={(p) => setProducts((prev) => [normalizeProduct(p), ...prev.filter((x) => x.id !== p.id)])}
            onUserUpdated={(u) => setCurrentUser(u)}
          />
        ) : (
          <>
            <HeroSection
              onSelectCategory={(cat) => handleNavigateStore(cat, "catalog-section")}
            />

            <CatalogSection
              products={filteredProducts}
              categories={categoryNames}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              sortBy={sortBy}
              justAddedId={justAddedId}
              onSelectCategory={setSelectedCategory}
              onSearchChange={setSearchQuery}
              onSortChange={setSortBy}
              onOpenProduct={handleOpenProduct}
              onAddToCart={(product) => handleAddToCart(product, 1)}
            />

            <LocalDeliverySection />
          </>
        )}
      </main>

      {activeView !== "admin" && (
        <Footer
          onOpenAdmin={() => {
            if (!canAccessAdmin) { setAuthOpen(true); return; }
            setActiveView("admin");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onSelectCategory={(cat) => handleNavigateStore(cat, "catalog-section")}
          showAdminLink={canAccessAdmin}
        />
      )}

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
        onRequestCctvSupport={() => {
          setActiveProduct(null);
          setServiceModal({ open: true, step: "cctv" });
        }}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {activeView !== "admin" && <ShoppingAssistantWidget products={products} />}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onAuth={handleAuth} />

      <ServiceRequestModal
        open={serviceModal.open}
        initialStep={serviceModal.step}
        onClose={() => setServiceModal({ open: false, step: "select" })}
      />

      <PaymentMethodsModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
      />
    </div>
  );
}

