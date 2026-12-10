import type {
  DeliveryZone,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentDetails,
  Product,
  RentalRequest,
  RentalStatus,
  CctvRequest,
  CctvRequestStatus,
  AuthUser,
  SellerStatus,
  UserRole,
} from "../types/store";

export interface StoreRecord {
  id: string;
  code?: string;
  name: string;
  phone: string;
  whatsappUrl: string;
  email: string;
  address: string;
  currency?: string;
  country?: string;
  businessName?: string;
  businessTagline?: string;
  paymentPhone?: string;
  paymentEmail?: string;
  paymentDetails?: PaymentDetails | null;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug?: string;
  order?: number;
}

export interface ActivityLogRecord {
  action: string;
  entityType: string;
  entityId?: string | null;
  createdAt?: string;
}

export type UserAccountType = "buyer" | "seller" | "super_admin";
export type AdminSellerType = "personal" | "shop";

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  accountType: UserAccountType;
  sellerType?: AdminSellerType | null;
  shopName?: string;
  businessType?: string;
  location?: string;
  sellerStatus?: SellerStatus | null;
  storeId?: string | null;
  storeName?: string | null;
  paymentDetails?: PaymentDetails | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface CreateAdminUserInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  accountType: "buyer" | "seller";
  sellerType?: AdminSellerType;
  shopName?: string;
  businessType?: string;
  location?: string;
  paymentDetails?: PaymentDetails;
}

export interface UpdateAdminUserInput {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  accountType?: "buyer" | "seller";
  sellerType?: AdminSellerType;
  shopName?: string;
  businessType?: string;
  location?: string;
  sellerStatus?: SellerStatus;
  paymentDetails?: PaymentDetails;
}

export interface SellerPaymentRecord {
  id: string;
  name: string;
  shopName: string;
  sellerType: AdminSellerType;
  sellerStatus: SellerStatus | null;
  phone: string;
  location: string;
  paymentDetails: PaymentDetails | null;
}

export interface BootstrapPayload {
  store: StoreRecord | null;
  categories: CategoryRecord[];
  products: Product[];
  orders: Order[];
  rentals?: RentalRequest[];
  dbError?: { name?: string; code?: string | number | null; message?: string };
}

export interface NewOrderInput {
  customerName: string;
  phone: string;
  district: string;
  address: string;
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  deliveryFeeFrw: number;
  subtotalFrw: number;
  totalFrw: number;
  items: Array<{ productId: string; name: string; priceFrw: number; quantity: number }>;
  customerEmail?: string;
  userId?: string;
  paymentScreenshot?: string;
  paymentTargetPhone?: string;
}

export interface NewRentalInput {
  productId?: string;
  equipment?: string;
  customerName: string;
  phone: string;
  email?: string;
  startDate: string;
  endDate?: string;
  durationDays?: number;
  notes?: string;
}

export function getAuthToken(): string | null {
  try { return localStorage.getItem("pos_auth_token"); } catch { return null; }
}
export function setAuthToken(token: string | null) {
  try { if (token) localStorage.setItem("pos_auth_token", token); else localStorage.removeItem("pos_auth_token"); } catch {}
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    if (payload && typeof payload === "object") {
      const p = payload as any;
      if (typeof p.error === "string") message = p.error;
      else if (p.error && typeof p.error === "object") {
        const e = p.error as any;
        message = String(e.message || message);
        if (e.code !== undefined && e.code !== null && e.code !== "") message += ` (code: ${e.code})`;
        if (e.name && e.name !== "Error") message = `${e.name}: ${message}`;
      } else if (typeof p.message === "string") message = p.message;
    }
    throw new Error(message);
  }

  return payload as T;
}

export type AssistantMode = "storefront" | "admin";

export interface AssistantTurn {
  role: "user" | "model";
  text: string;
}

export interface AssistantCatalogItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  priceFrw: number;
  stock: number;
  description: string;
  specs?: Record<string, string>;
}

export interface AskAssistantInput {
  mode: AssistantMode;
  message: string;
  history?: AssistantTurn[];
  catalog?: AssistantCatalogItem[];
}

export interface AssistantReply {
  reply: string;
  source?: string;
  mode?: AssistantMode;
}

export async function askAssistant(input: AskAssistantInput): Promise<AssistantReply> {
  const data = await request<{ reply?: string; source?: string; mode?: AssistantMode }>(
    "/api/assistant",
    {
      method: "POST",
      body: JSON.stringify({
        assistantMode: input.mode,
        message: input.message,
        history: input.history,
        catalog: input.catalog,
      }),
    },
  );

  if (!data.reply) {
    throw new Error("The assistant did not return a reply.");
  }

  return { reply: data.reply, source: data.source, mode: data.mode };
}

export async function fetchBootstrap(): Promise<BootstrapPayload> {
  return request<BootstrapPayload>("/api/bootstrap");
}

export async function fetchProducts(): Promise<Product[]> {
  const data = await request<{ products: Product[] }>("/api/products");
  return data.products ?? [];
}

export async function fetchProduct(id: string): Promise<Product> {
  const data = await request<{ product: Product }>(
    `/api/products/${encodeURIComponent(id)}`,
  );
  return data.product;
}

export async function createProduct(input: Partial<Product>): Promise<Product> {
  const data = await request<{ product: Product }>("/api/products", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.product;
}

export async function updateProduct(
  id: string,
  input: Partial<Product>,
): Promise<Product> {
  const data = await request<{ product: Product }>(`/api/products/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return data.product;
}

export async function deleteProduct(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function fetchCategories(): Promise<CategoryRecord[]> {
  const data = await request<{ categories: CategoryRecord[] }>("/api/categories");
  return data.categories ?? [];
}

export async function createCategory(name: string): Promise<CategoryRecord> {
  const data = await request<{ category: CategoryRecord }>("/api/categories", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
  return data.category;
}

export async function updateCategory(id: string, name: string): Promise<CategoryRecord> {
  const data = await request<{ category: CategoryRecord }>(
    `/api/categories/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify({ name }),
    },
  );
  return data.category;
}

export async function deleteCategory(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function fetchOrders(): Promise<Order[]> {
  const data = await request<{ orders: Order[] }>("/api/orders");
  return data.orders ?? [];
}

export async function createOrder(input: NewOrderInput): Promise<Order> {
  const body = {
    customerName: input.customerName,
    phone: input.phone,
    district: input.district,
    address: input.address,
    deliveryZone: input.deliveryZone,
    paymentMethod: input.paymentMethod,
    deliveryFeeFrw: input.deliveryFeeFrw,
    subtotalFrw: input.subtotalFrw,
    totalFrw: input.totalFrw,
    items: input.items,
    customerEmail: input.customerEmail,
    userId: input.userId,
    paymentScreenshot: input.paymentScreenshot,
    paymentTargetPhone: input.paymentTargetPhone,
  };
  const data = await request<{ order: Order }>("/api/orders", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return data.order;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  const data = await request<{ order: Order }>(
    `/api/orders/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
  return data.order;
}

export async function fetchOrderPaymentScreenshot(id: string): Promise<string | null> {
  const data = await request<{ screenshot: string | null }>(
    `/api/orders/${encodeURIComponent(id)}/payment-screenshot`,
  );
  return data.screenshot ?? null;
}

export async function deleteOrder(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/orders/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function fetchRentals(): Promise<RentalRequest[]> {
  const data = await request<{ rentals: RentalRequest[] }>("/api/rentals");
  return data.rentals ?? [];
}

export async function createRental(input: NewRentalInput): Promise<RentalRequest> {
  const data = await request<{ rental: RentalRequest }>("/api/rentals", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.rental;
}

export async function updateRentalStatus(id: string, status: RentalStatus): Promise<RentalRequest> {
  const data = await request<{ rental: RentalRequest }>(
    `/api/rentals/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
  return data.rental;
}

export interface NewCctvRequestInput {
  customerName: string;
  phone: string;
  location: string;
  requestType?: string;
  productOrderDetails?: string;
  description: string;
}

export async function fetchCctvRequests(): Promise<CctvRequest[]> {
  const data = await request<{ requests: CctvRequest[] }>("/api/cctv-requests");
  return data.requests ?? [];
}

export async function createCctvRequest(input: NewCctvRequestInput): Promise<CctvRequest> {
  const data = await request<{ request: CctvRequest }>("/api/cctv-requests", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.request;
}

export async function updateCctvRequest(
  id: string,
  input: { status?: CctvRequestStatus; technicianNotes?: string },
): Promise<CctvRequest> {
  const data = await request<{ request: CctvRequest }>(
    `/api/cctv-requests/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
  return data.request;
}

export async function loginAdmin(
  email: string,
  password: string,
): Promise<AuthUser> {
  const data = await request<{ user: AuthUser & { sessionToken?: string } }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (data.user.sessionToken) setAuthToken(data.user.sessionToken);
  return data.user;
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  const data = await request<{ users: AdminUserRecord[] }>("/api/admin/users");
  return data.users ?? [];
}

export async function createAdminUser(input: CreateAdminUserInput): Promise<AdminUserRecord> {
  const data = await request<{ user: AdminUserRecord }>("/api/admin/users", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function updateAdminUser(
  id: string,
  input: UpdateAdminUserInput,
): Promise<AdminUserRecord> {
  const data = await request<{ user: AdminUserRecord }>(
    `/api/admin/users/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
  return data.user;
}

export async function deleteAdminUser(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export interface RegisterInput {
  role: "customer" | "seller";
  name: string;
  email: string;
  phone: string;
  password: string;
  shopName?: string;
  businessType?: string;
  location?: string;
  paymentDetails?: PaymentDetails;
}

export async function registerAccount(input: RegisterInput): Promise<AuthUser> {
  const data = await request<{ user: AuthUser & { sessionToken?: string } }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (data.user.sessionToken) setAuthToken(data.user.sessionToken);
  return data.user;
}

export async function loginAccount(email: string, password: string): Promise<AuthUser> {
  const data = await request<{ user: AuthUser & { sessionToken?: string } }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (data.user.sessionToken) setAuthToken(data.user.sessionToken);
  return data.user;
}

export async function fetchMe(): Promise<AuthUser | null> {
  try {
    const data = await request<{ user: AuthUser | null }>("/api/auth/me");
    return data.user ?? null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // 401/unauthenticated is expected for visitors; DB outages should not crash the app.
    if (/not signed in|401/i.test(message)) return null;
    console.warn("[PRINCE ONLINE STORE] /api/auth/me unavailable:", message);
    return null;
  }
}

export async function logoutAccount(): Promise<void> {
  try { await request<{ ok: boolean }>("/api/auth/logout", { method: "POST" }); } catch {}
  setAuthToken(null);
}

export async function fetchMyProducts(): Promise<Product[]> {
  const data = await request<{ products: Product[] }>("/api/my/products");
  return data.products ?? [];
}

export async function createMyProduct(input: Partial<Product>): Promise<Product> {
  const data = await request<{ product: Product }>("/api/my/products", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.product;
}

export async function fetchMyOrders(): Promise<Order[]> {
  const data = await request<{ orders: Order[] }>("/api/my/orders");
  return data.orders ?? [];
}

export async function fetchMyRentals(): Promise<RentalRequest[]> {
  const data = await request<{ rentals: RentalRequest[] }>("/api/my/rentals");
  return data.rentals ?? [];
}

export async function fetchSellerPaymentDetails(ids: string[]): Promise<SellerPaymentRecord[]> {
  const unique = Array.from(new Set(ids.map((id) => id.trim()).filter(Boolean))).slice(0, 50);
  if (unique.length === 0) return [];
  const data = await request<{ sellers: SellerPaymentRecord[] }>(
    `/api/sellers/payment-details?ids=${encodeURIComponent(unique.join(","))}`,
  );
  return data.sellers ?? [];
}

export async function updateMyPaymentDetails(paymentDetails: PaymentDetails): Promise<AuthUser> {
  const data = await request<{ user: AuthUser }>("/api/auth/profile", {
    method: "PATCH",
    body: JSON.stringify({ paymentDetails }),
  });
  return data.user;
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  shopName?: string;
  businessType?: string;
  paymentDetails?: PaymentDetails;
}

export async function updateMyProfile(input: UpdateProfileInput): Promise<AuthUser> {
  const data = await request<{ user: AuthUser }>("/api/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function changeMyPassword(input: {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}): Promise<void> {
  await request<{ ok: boolean }>("/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
