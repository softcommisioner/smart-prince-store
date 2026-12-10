import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  FolderPlus,
  ImagePlus,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  PackagePlus,
  Pencil,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Store,
  Trash2,
  UserCircle,
  UserPlus,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { formatFrw } from "../data/catalog";
import {
  createAdminUser,
  deleteAdminUser,
  fetchAdminUsers,
  fetchCctvRequests,
  fetchOrderPaymentScreenshot,
  loginAdmin,
  updateAdminUser,
  updateCctvRequest,
  updateMyProfile,
  changeMyPassword,
  type AdminSellerType,
  type AdminUserRecord,
  type CategoryRecord,
  type StoreRecord,
} from "../lib/api";
import type { CctvRequest } from "../types/store";
import { compressImageFile } from "../lib/image";
import { AdminAssistantWidget } from "./AdminAssistantWidget";
import {
  EMPTY_PAYMENT_FORM,
  PaymentDetailsFields,
  isPaymentFormValid,
  paymentDetailsToForm,
  paymentFormToDetails,
  type PaymentFormValue,
} from "./PaymentDetailsFields";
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
  currentUser?: import("../types/store").AuthUser | null;
  onUserUpdated?: (user: import("../types/store").AuthUser) => void;
  onLoginSuccess: () => void;
  onLogout: () => void;
  onBackToStore: () => void;
  onAddProduct: (product: Product) => Promise<void> | void;
  onUpdateProduct: (productId: string, product: Product) => Promise<void> | void;
  onDeleteProduct: (productId: string) => Promise<void> | void;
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

const DEFAULT_BUSINESS_TYPE = "Cameras & Electronics";

function accountTypeLabel(user: AdminUserRecord): string {
  if (user.accountType === "super_admin") return "Super Admin";
  if (user.accountType === "seller") {
    return user.sellerType === "shop" ? "Seller - Shop" : "Seller - Personal";
  }
  return "Buyer & Rent";
}

function accountTypeBadgeClass(user: AdminUserRecord): string {
  if (user.accountType === "super_admin") return "bg-slate-900 text-white";
  if (user.accountType === "seller") return "bg-orange-50 text-[#C2410C] border border-orange-200";
  return "bg-slate-100 text-slate-700 border border-slate-200";
}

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

  const [activeTab, setActiveTab] = useState<
    "inventory" | "orders" | "cctv" | "categories" | "users" | "profile"
  >("inventory");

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

  // Super admin self-profile
  const [myName, setMyName] = useState("");
  const [myEmail, setMyEmail] = useState("");
  const [myPhone, setMyPhone] = useState("");
  const [myLocation, setMyLocation] = useState("");
  const [myShopName, setMyShopName] = useState("");
  const [myCurrentPassword, setMyCurrentPassword] = useState("");
  const [myNewPassword, setMyNewPassword] = useState("");
  const [myConfirmPassword, setMyConfirmPassword] = useState("");
  const [myProfileMsg, setMyProfileMsg] = useState<string | null>(null);
  const [myProfileErr, setMyProfileErr] = useState<string | null>(null);
  const [myPasswordMsg, setMyPasswordMsg] = useState<string | null>(null);
  const [myPasswordErr, setMyPasswordErr] = useState<string | null>(null);
  const [myProfileSaving, setMyProfileSaving] = useState(false);
  const [myPasswordSaving, setMyPasswordSaving] = useState(false);

  // Category form state
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);
  const [categoryNotice, setCategoryNotice] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [isCategorySaving, setIsCategorySaving] = useState(false);

  const [orderError, setOrderError] = useState<string | null>(null);
  const [screenshotView, setScreenshotView] = useState<{ orderId: string; dataUrl: string } | null>(
    null,
  );
  const [screenshotLoadingId, setScreenshotLoadingId] = useState<string | null>(null);

  // Users management state
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [userNotice, setUserNotice] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userAccountType, setUserAccountType] = useState<"buyer" | "seller">("buyer");
  const [userSellerType, setUserSellerType] = useState<AdminSellerType>("personal");
  const [userShopName, setUserShopName] = useState("");
  const [userBusinessType, setUserBusinessType] = useState(DEFAULT_BUSINESS_TYPE);
  const [userLocation, setUserLocation] = useState("");
  const [userPaymentForm, setUserPaymentForm] = useState<PaymentFormValue>(EMPTY_PAYMENT_FORM);
  const [isUserSaving, setIsUserSaving] = useState(false);

  // CCTV installation & camera support requests
  const [cctvRequests, setCctvRequests] = useState<CctvRequest[]>([]);
  const [cctvLoading, setCctvLoading] = useState(false);
  const [cctvError, setCctvError] = useState<string | null>(null);
  const [cctvNotice, setCctvNotice] = useState<string | null>(null);
  const [cctvNotesDraft, setCctvNotesDraft] = useState<Record<string, string>>({});
  const [cctvSavingId, setCctvSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab !== "users" || !isAuthenticated) return;
    let cancelled = false;
    setUsersLoading(true);
    setUsersError(null);
    fetchAdminUsers()
      .then((records) => {
        if (!cancelled) setAdminUsers(records);
      })
      .catch((err) => {
        if (!cancelled) {
          setUsersError(err instanceof Error ? err.message : "Could not load user accounts.");
        }
      })
      .finally(() => {
        if (!cancelled) setUsersLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, isAuthenticated]);

  useEffect(() => {
    if (activeTab !== "cctv" || !isAuthenticated) return;
    let cancelled = false;
    setCctvLoading(true);
    setCctvError(null);
    fetchCctvRequests()
      .then((records) => {
        if (cancelled) return;
        setCctvRequests(records);
        setCctvNotesDraft(
          Object.fromEntries(records.map((request) => [request.id, request.technicianNotes ?? ""])),
        );
      })
      .catch((err) => {
        if (!cancelled) {
          setCctvError(err instanceof Error ? err.message : "Could not load CCTV support requests.");
        }
      })
      .finally(() => {
        if (!cancelled) setCctvLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, isAuthenticated]);

  const handleCctvStatusChange = async (request: CctvRequest, status: string) => {
    setCctvError(null);
    setCctvNotice(null);
    setCctvSavingId(request.id);
    try {
      const updated = await updateCctvRequest(request.id, {
        status: status as CctvRequest["status"],
      });
      setCctvRequests((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setCctvNotice(`Updated ${updated.id} to ${updated.status}.`);
    } catch (err) {
      setCctvError(err instanceof Error ? err.message : "Could not update the CCTV request.");
    } finally {
      setCctvSavingId(null);
    }
  };

  const handleCctvSaveNotes = async (request: CctvRequest) => {
    setCctvError(null);
    setCctvNotice(null);
    setCctvSavingId(request.id);
    try {
      const updated = await updateCctvRequest(request.id, {
        technicianNotes: cctvNotesDraft[request.id] ?? "",
      });
      setCctvRequests((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setCctvNotice(`Saved technician notes for ${updated.id}.`);
    } catch (err) {
      setCctvError(err instanceof Error ? err.message : "Could not save technician notes.");
    } finally {
      setCctvSavingId(null);
    }
  };

  const reloadCctvRequests = () => {
    if (!isAuthenticated) return;
    setCctvLoading(true);
    setCctvError(null);
    fetchCctvRequests()
      .then((records) => {
        setCctvRequests(records);
        setCctvNotesDraft(
          Object.fromEntries(records.map((request) => [request.id, request.technicianNotes ?? ""])),
        );
      })
      .catch((err) =>
        setCctvError(err instanceof Error ? err.message : "Could not load CCTV support requests."),
      )
      .finally(() => setCctvLoading(false));
  };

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
  const handleMyProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMyProfileErr(null);
    setMyProfileMsg(null);
    setMyProfileSaving(true);
    try {
      const updated = await updateMyProfile({
        name: myName,
        email: myEmail,
        phone: myPhone,
        location: myLocation,
      });
      if (updated?.email) setAdminEmail(updated.email);
      setMyProfileMsg("Super Admin profile updated successfully.");
    } catch (err) {
      setMyProfileErr(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setMyProfileSaving(false);
    }
  };

  const handleMyPasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMyPasswordErr(null);
    setMyPasswordMsg(null);
    if (myNewPassword.length < 4) {
      setMyPasswordErr("New password must be at least 4 characters.");
      return;
    }
    if (myNewPassword !== myConfirmPassword) {
      setMyPasswordErr("New password and confirmation do not match.");
      return;
    }
    setMyPasswordSaving(true);
    try {
      await changeMyPassword({
        currentPassword: myCurrentPassword,
        newPassword: myNewPassword,
        confirmNewPassword: myConfirmPassword,
      });
      setMyCurrentPassword("");
      setMyNewPassword("");
      setMyConfirmPassword("");
      setMyPasswordMsg("Password changed successfully.");
    } catch (err) {
      setMyPasswordErr(err instanceof Error ? err.message : "Could not change password.");
    } finally {
      setMyPasswordSaving(false);
    }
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

    const parsedRentalPrice = Number(rentalPricePerDayFrw);
    const parsedRentalDeposit = Number(rentalDepositFrw);
    if (
      (offerType === "rent" || offerType === "both") &&
      (!Number.isFinite(parsedRentalPrice) || parsedRentalPrice <= 0)
    ) {
      setFormError("Enter a valid daily rental price (FRW) for rental-enabled products.");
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
      offerType,
      rentalAvailable: offerType !== "buy",
      rentalPricePerDayFrw:
        offerType !== "buy" ? Math.round(parsedRentalPrice) : undefined,
      rentalDepositFrw:
        offerType !== "buy" ? Math.max(0, Math.round(parsedRentalDeposit || 0)) : undefined,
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

  const handleViewPaymentScreenshot = async (orderId: string) => {
    setOrderError(null);
    setScreenshotLoadingId(orderId);
    try {
      const dataUrl = await fetchOrderPaymentScreenshot(orderId);
      if (!dataUrl) {
        setOrderError(`No payment screenshot was found for order #${orderId}.`);
        return;
      }
      setScreenshotView({ orderId, dataUrl });
    } catch (err) {
      setOrderError(
        err instanceof Error ? err.message : "Could not load the payment screenshot.",
      );
    } finally {
      setScreenshotLoadingId(null);
    }
  };

  const resetUserForm = () => {
    setEditingUser(null);
    setUserName("");
    setUserEmail("");
    setUserPhone("");
    setUserPassword("");
    setUserAccountType("buyer");
    setUserSellerType("personal");
    setUserShopName("");
    setUserBusinessType(DEFAULT_BUSINESS_TYPE);
    setUserLocation("");
    setUserPaymentForm(EMPTY_PAYMENT_FORM);
  };

  const handleEditUser = (record: AdminUserRecord) => {
    setEditingUser(record);
    setUserName(record.name);
    setUserEmail(record.email);
    setUserPhone(record.phone ?? "");
    setUserPassword("");
    setUserAccountType(record.accountType === "seller" ? "seller" : "buyer");
    setUserSellerType(record.sellerType === "shop" ? "shop" : "personal");
    setUserShopName(record.shopName ?? "");
    setUserBusinessType(record.businessType || DEFAULT_BUSINESS_TYPE);
    setUserLocation(record.location ?? "");
    setUserPaymentForm(paymentDetailsToForm(record.paymentDetails));
    setUsersError(null);
    setUserNotice(null);
    window.setTimeout(() => {
      document
        .getElementById("admin-user-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  };

  const handleSaveUser = async (e: FormEvent) => {
    e.preventDefault();
    setUsersError(null);
    setUserNotice(null);
    if (userAccountType === "seller" && !isPaymentFormValid(userPaymentForm)) {
      setUsersError(
        "Add a complete bank account or a mobile money number with the registered name for this seller.",
      );
      return;
    }
    setIsUserSaving(true);
    try {
      const base = {
        name: userName.trim(),
        email: userEmail.trim(),
        phone: userPhone.trim(),
        accountType: userAccountType,
        sellerType: userAccountType === "seller" ? userSellerType : undefined,
        shopName: userAccountType === "seller" ? userShopName.trim() : undefined,
        businessType: userAccountType === "seller" ? userBusinessType.trim() : undefined,
        location: userAccountType === "seller" ? userLocation.trim() : undefined,
        paymentDetails:
          userAccountType === "seller" ? paymentFormToDetails(userPaymentForm) : undefined,
      };

      if (editingUser) {
        const updated = await updateAdminUser(editingUser.id, {
          ...base,
          password: userPassword.trim() || undefined,
        });
        setAdminUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        setUserNotice(`Updated ${updated.email} (${accountTypeLabel(updated)}).`);
      } else {
        const created = await createAdminUser({ ...base, password: userPassword });
        setAdminUsers((prev) => [created, ...prev]);
        setUserNotice(`Created ${created.email} (${accountTypeLabel(created)}).`);
      }
      resetUserForm();
    } catch (err) {
      setUsersError(err instanceof Error ? err.message : "Could not save the user account.");
    } finally {
      setIsUserSaving(false);
    }
  };

  const handleDeleteUser = async (record: AdminUserRecord) => {
    setUsersError(null);
    setUserNotice(null);
    try {
      await deleteAdminUser(record.id);
      setAdminUsers((prev) => prev.filter((u) => u.id !== record.id));
      if (editingUser?.id === record.id) resetUserForm();
      setUserNotice(`Deleted ${record.email}.`);
    } catch (err) {
      setUsersError(err instanceof Error ? err.message : "Could not delete the user account.");
    }
  };

  const handleUserSellerStatus = async (record: AdminUserRecord, status: string) => {
    setUsersError(null);
    setUserNotice(null);
    try {
      const updated = await updateAdminUser(record.id, {
        sellerStatus: status as NonNullable<AdminUserRecord["sellerStatus"]>,
      });
      setAdminUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setUserNotice(`Set ${updated.email} seller status to ${status}.`);
    } catch (err) {
      setUsersError(err instanceof Error ? err.message : "Could not update the seller status.");
    }
  };

  const reloadAdminUsers = () => {
    if (!isAuthenticated) return;
    setUsersLoading(true);
    setUsersError(null);
    fetchAdminUsers()
      .then((records) => setAdminUsers(records))
      .catch((err) =>
        setUsersError(err instanceof Error ? err.message : "Could not load user accounts."),
      )
      .finally(() => setUsersLoading(false));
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
            {store ? ` · ${store.name} (${store.id})` : ""}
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
          onClick={() => setActiveTab("cctv")}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "cctv"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          CCTV Support ({cctvRequests.length})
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
        <button
          type="button"
          onClick={() => setActiveTab("users")}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "users"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Users Management ({adminUsers.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
            activeTab === "profile"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <UserCircle className="w-4 h-4" />
          <span>My Profile</span>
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
                  placeholder="Product name"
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
                    placeholder="Brand"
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

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
                <div>
                  <label
                    htmlFor="prod-offer"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Listing Type
                  </label>
                  <select
                    id="prod-offer"
                    value={offerType}
                    onChange={(e) => setOfferType(e.target.value as "buy" | "rent" | "both")}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                  >
                    <option value="buy">For Sale only</option>
                    <option value="rent">For Rent only</option>
                    <option value="both">For Sale &amp; Rent</option>
                  </select>
                </div>
                {offerType !== "buy" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="prod-rent-day"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Rental / Day (FRW)
                      </label>
                      <input
                        id="prod-rent-day"
                        type="number"
                        min="100"
                        step="500"
                        required
                        value={rentalPricePerDayFrw}
                        onChange={(e) => setRentalPricePerDayFrw(e.target.value)}
                        placeholder="25000"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#FF5500]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="prod-rent-deposit"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Refundable Deposit (FRW)
                      </label>
                      <input
                        id="prod-rent-deposit"
                        type="number"
                        min="0"
                        step="500"
                        value={rentalDepositFrw}
                        onChange={(e) => setRentalDepositFrw(e.target.value)}
                        placeholder="50000"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#FF5500]"
                      />
                    </div>
                  </div>
                )}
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
                              {product.brand} · <span className="font-mono">{product.sku}</span>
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
                      <span aria-hidden="true">·</span>
                      <span>{new Date(order.createdAt).toLocaleString()}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.paymentMethod}</span>
                    </div>
                    <p className="font-display text-base font-semibold text-slate-900">
                      {order.customerName} ·{" "}
                      <span className="font-mono text-sm font-normal text-slate-600 tabular-nums">
                        {order.phone}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Delivery: {order.district} — {order.address}
                    </p>
                    <ul className="pt-1 text-xs text-slate-700 space-y-0.5">
                      {order.items.map((item, idx) => (
                        <li key={`${order.id}-${idx}`} className="tabular-nums">
                          {item.quantity}x {item.name} ({formatFrw(item.priceFrw)})
                        </li>
                      ))}
                    </ul>
                    {(order.paymentScreenshotUploaded || order.paymentScreenshot) && (
                      <button
                        type="button"
                        onClick={() => void handleViewPaymentScreenshot(order.id)}
                        disabled={screenshotLoadingId === order.id}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#FF5500] hover:text-[#FF5500] transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        {screenshotLoadingId === order.id
                          ? "Loading screenshot..."
                          : "View payment screenshot"}
                      </button>
                    )}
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

          {screenshotView && (
            <div
              className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4"
              role="dialog"
              aria-modal="true"
              aria-label={`Payment screenshot for order ${screenshotView.orderId}`}
              onClick={() => setScreenshotView(null)}
            >
              <div
                className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      Payment screenshot · #{screenshotView.orderId}
                    </p>
                    <p className="text-[11px] text-slate-500">Uploaded by the customer at checkout.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreenshotView(null)}
                    aria-label="Close screenshot preview"
                    className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="overflow-auto bg-slate-100 p-3">
                  <img
                    src={screenshotView.dataUrl}
                    alt={`Payment screenshot for order ${screenshotView.orderId}`}
                    className="mx-auto max-h-[70vh] w-auto rounded-lg border border-slate-200 bg-white"
                  />
                </div>
                <div className="border-t border-slate-200 px-5 py-3 text-right">
                  <a
                    href={screenshotView.dataUrl}
                    download={`payment-${screenshotView.orderId}.jpg`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-[#FF5500]"
                  >
                    Download screenshot
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : activeTab === "users" ? (
        /* Users Management */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Create / Edit Account Form */}
          <div
            id="admin-user-form"
            className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#FF5500]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {editingUser ? "Edit Account" : "Create Account"}
                </h2>
              </div>
              {editingUser && (
                <button
                  type="button"
                  onClick={resetUserForm}
                  className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Cancel editing account"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {userNotice && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium">
                {userNotice}
              </div>
            )}
            {usersError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
                {usersError}
              </div>
            )}

            <form onSubmit={handleSaveUser} className="space-y-3.5">
              <div>
                <label htmlFor="user-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  id="user-name"
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              <div>
                <label htmlFor="user-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email
                </label>
                <input
                  id="user-email"
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              <div>
                <label htmlFor="user-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  id="user-phone"
                  type="tel"
                  required
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  placeholder="+2507XXXXXXXX"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              <div>
                <label htmlFor="user-password" className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  id="user-password"
                  type="password"
                  required={!editingUser}
                  minLength={4}
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  placeholder={editingUser ? "Leave blank to keep current password" : "Minimum 4 characters"}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1">Account Type</span>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setUserAccountType("buyer")}
                    className={`w-full text-left p-2.5 rounded-lg border cursor-pointer transition ${
                      userAccountType === "buyer"
                        ? "border-[#FF5500] bg-orange-50 ring-1 ring-[#FF5500]/30"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-slate-900">Buy &amp; Rent Gear</span>
                    <span className="block text-[11px] text-slate-500 mt-0.5">
                      Buyer account — shop products and request rentals.
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserAccountType("seller")}
                    className={`w-full text-left p-2.5 rounded-lg border cursor-pointer transition ${
                      userAccountType === "seller"
                        ? "border-[#FF5500] bg-orange-50 ring-1 ring-[#FF5500]/30"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-slate-900">Seller Account</span>
                    <span className="block text-[11px] text-slate-500 mt-0.5">
                      Seller account — list products for buyers in Rwanda.
                    </span>
                  </button>
                </div>
              </div>

              {userAccountType === "seller" && (
                <>
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1">Seller Type</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setUserSellerType("personal")}
                        className={`px-2 py-2 text-xs font-semibold rounded-lg border cursor-pointer transition ${
                          userSellerType === "personal"
                            ? "border-[#FF5500] bg-orange-50 text-[#C2410C]"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        Personal Seller
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserSellerType("shop")}
                        className={`px-2 py-2 text-xs font-semibold rounded-lg border cursor-pointer transition ${
                          userSellerType === "shop"
                            ? "border-[#FF5500] bg-orange-50 text-[#C2410C]"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        Shop / Business
                      </button>
                    </div>
                  </div>

                  {userSellerType === "shop" && (
                    <>
                      <div>
                        <label
                          htmlFor="user-shop-name"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Store / Shop Name
                        </label>
                        <input
                          id="user-shop-name"
                          type="text"
                          required
                          value={userShopName}
                          onChange={(e) => setUserShopName(e.target.value)}
                          placeholder="Store name"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="user-business-type"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Business Type
                        </label>
                        <input
                          id="user-business-type"
                          type="text"
                          value={userBusinessType}
                          onChange={(e) => setUserBusinessType(e.target.value)}
                          placeholder="Business category"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="user-location"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Location / Details
                        </label>
                        <textarea
                          id="user-location"
                          rows={2}
                          required
                          value={userLocation}
                          onChange={(e) => setUserLocation(e.target.value)}
                          placeholder="Street, area, city"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1">
                      Seller Payout Details
                    </span>
                    <PaymentDetailsFields
                      value={userPaymentForm}
                      onChange={setUserPaymentForm}
                      disabled={isUserSaving}
                      compact
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isUserSaving}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                <span>
                  {isUserSaving
                    ? "Saving to MongoDB..."
                    : editingUser
                      ? "Save Account Changes"
                      : "Create Account"}
                </span>
              </button>
              <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF5500] shrink-0 mt-0.5" />
                <span>
                  Shop seller accounts automatically create and link a store record in MongoDB.
                </span>
              </p>
            </form>
          </div>

          {/* Users List */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#FF5500]" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Registered Accounts
                </h2>
              </div>
              <button
                type="button"
                onClick={reloadAdminUsers}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            {usersLoading ? (
              <div className="p-10 text-center text-sm text-slate-500">Loading accounts...</div>
            ) : adminUsers.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No user accounts found yet. Create the first one on the left.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Account Type</th>
                      <th className="py-3 px-4">Store Name</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {adminUsers.map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50/80 align-top">
                        <td className="py-3 px-4">
                          <p className="font-medium text-slate-900">{record.name}</p>
                          <p className="text-xs text-slate-500 font-mono">{record.id}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-700 break-all">{record.email}</td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                          {record.phone || "—"}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${accountTypeBadgeClass(
                              record,
                            )}`}
                          >
                            {record.accountType === "seller" && <Store className="w-3 h-3" />}
                            {accountTypeLabel(record)}
                          </span>
                          {record.accountType === "seller" && (
                            <select
                              aria-label={`Seller status for ${record.name}`}
                              value={record.sellerStatus ?? "pending"}
                              onChange={(e) => void handleUserSellerStatus(record, e.target.value)}
                              className="mt-1.5 block w-full max-w-[140px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-md text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-[#FF5500] cursor-pointer"
                            >
                              <option value="pending">Pending</option>
                              <option value="approved">Approved</option>
                              <option value="suspended">Suspended</option>
                            </select>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          <div>{record.storeName || "—"}</div>
                          {record.accountType === "seller" &&
                            (record.paymentDetails?.bankAccounts?.length ? (
                              <div className="mt-1 text-[11px] text-slate-500">
                                {record.paymentDetails.bankAccounts[0].bankName} ·{" "}
                                {record.paymentDetails.bankAccounts[0].accountNumber}
                              </div>
                            ) : record.paymentDetails?.mobileMoney ? (
                              <div className="mt-1 text-[11px] text-slate-500">
                                {record.paymentDetails.mobileMoney.provider} ·{" "}
                                {record.paymentDetails.mobileMoney.number}
                              </div>
                            ) : (
                              <div className="mt-1 text-[11px] text-rose-500">No payout details</div>
                            ))}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleEditUser(record)}
                              aria-label={`Edit ${record.name}`}
                              className="p-1.5 text-slate-400 hover:text-[#FF5500] rounded transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteUser(record)}
                              disabled={record.accountType === "super_admin"}
                              title={
                                record.accountType === "super_admin"
                                  ? "Super Admin accounts cannot be deleted here"
                                  : `Delete ${record.name}`
                              }
                              aria-label={`Delete ${record.name}`}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-slate-400"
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
            )}
          </div>
        </div>
      ) : activeTab === "cctv" ? (
        /* CCTV Installation & Camera Support */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#FF5500]" />
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  CCTV Installation &amp; Camera Support Requests
                </h2>
                <p className="text-xs text-slate-500">
                  Schedule installs, track camera troubleshooting, and log technician notes.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={reloadCctvRequests}
              disabled={cctvLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#FF5500] hover:text-[#FF5500] transition-colors cursor-pointer disabled:opacity-60"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${cctvLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {cctvError && (
            <div className="m-6 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
              {cctvError}
            </div>
          )}
          {cctvNotice && (
            <div className="m-6 mb-0 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-medium">
              {cctvNotice}
            </div>
          )}

          {cctvLoading ? (
            <div className="p-12 text-center text-sm text-slate-500">Loading CCTV requests…</div>
          ) : cctvRequests.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No CCTV installation or camera support requests yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {cctvRequests.map((request) => {
                const digits = request.phone.replace(/\D/g, "");
                const waNumber = digits.startsWith("0") ? `250${digits.slice(1)}` : digits;
                return (
                  <div key={request.id} className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-bold text-slate-900">#{request.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{new Date(request.createdAt).toLocaleString()}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#C2410C]">
                        <Wrench className="w-3.5 h-3.5" />
                        {request.requestType || "Installation"}
                      </span>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <p className="font-display text-base font-semibold text-slate-900">
                          {request.customerName}
                        </p>
                        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                          <a
                            href={`https://wa.me/${waNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-slate-700 hover:text-[#FF5500]"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            {request.phone}
                          </a>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {request.location}
                          </span>
                        </p>
                        {request.productOrderDetails && (
                          <p className="text-xs text-slate-500">
                            Camera / order:{" "}
                            <span className="font-medium text-slate-700">
                              {request.productOrderDetails}
                            </span>
                          </p>
                        )}
                        <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
                          {request.description}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 self-start rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          request.status === "Resolved"
                            ? "bg-emerald-100 text-emerald-700"
                            : request.status === "In Progress"
                              ? "bg-blue-100 text-blue-700"
                              : request.status === "Scheduled"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {request.status}
                      </span>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-end gap-3">
                      <div>
                        <label
                          htmlFor={`cctv-status-${request.id}`}
                          className="block text-[11px] font-semibold text-slate-500 mb-1"
                        >
                          Status
                        </label>
                        <select
                          id={`cctv-status-${request.id}`}
                          value={request.status}
                          disabled={cctvSavingId === request.id}
                          onChange={(e) => void handleCctvStatusChange(request, e.target.value)}
                          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#FF5500] cursor-pointer disabled:opacity-60"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Scheduled">Scheduled</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>

                      <div className="flex-1">
                        <label
                          htmlFor={`cctv-notes-${request.id}`}
                          className="block text-[11px] font-semibold text-slate-500 mb-1"
                        >
                          Technician notes
                        </label>
                        <textarea
                          id={`cctv-notes-${request.id}`}
                          rows={2}
                          value={cctvNotesDraft[request.id] ?? ""}
                          onChange={(e) =>
                            setCctvNotesDraft((prev) => ({ ...prev, [request.id]: e.target.value }))
                          }
                          placeholder="Scheduled date, technician assigned, work done..."
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#FF5500] resize-y"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleCctvSaveNotes(request)}
                          disabled={cctvSavingId === request.id}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-[#FF5500] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save notes
                        </button>
                        <a
                          href={`https://wa.me/${waNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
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
                  placeholder="Category name"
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
      <AdminAssistantWidget />
    </section>
  );
}

