import type {
  DeliveryZone,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  RentalRequest,
  RentalStatus,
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

export interface BootstrapPayload {
  store: StoreRecord | null;
  categories: CategoryRecord[];
  products: Product[];
  orders: Order[];
  rentals?: RentalRequest[];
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
}

export interface NewRentalInput {
  productId: string;
  customerName: string;
  phone: string;
  email?: string;
  startDate: string;
  endDate: string;
  notes?: string;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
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
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error?: unknown }).error)
        : `Request failed (${response.status}).`;
    throw new Error(message);
  }

  return payload as T;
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

export async function resetProductCatalog(): Promise<Product[]> {
  const data = await request<{ products: Product[] }>("/api/products/reset", {
    method: "POST",
  });
  return data.products ?? [];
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

export async function loginAdmin(
  email: string,
  password: string,
): Promise<{ id: string; name: string; email: string; role: string }> {
  const data = await request<{
    user: { id: string; name: string; email: string; role: string };
  }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return data.user;
}
