export type ProductCategory = string;

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Phones & Tablets",
  "Laptops & Computers",
  "Electronics",
  "Accessories",
  "Cameras",
  "Camera Parts",
  "Security Cameras",
];

export type ProductVisualPreset =
  | "sony-camera"
  | "flagship-phone"
  | "ultrabook"
  | "security-cctv"
  | "lens-parts"
  | "nikon-camera"
  | "tablet"
  | "headphones"
  | "smart-tv"
  | "power-station"
  | "gan-charger"
  | "nvme-ssd"
  | "solar-ptz";

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  priceFrw: number;
  stock: number;
  featured?: boolean;
  imageUrl?: string;
  visualPreset: ProductVisualPreset;
  description: string;
  specs: Record<string, string>;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryZone = "kigali-courier" | "kigali-pickup" | "upcountry-rwanda";

export type PaymentMethod = "Cash on Delivery" | "MTN MoMo on Delivery" | "Airtel Money on Delivery";

export type OrderStatus = "Confirmed" | "Out for Delivery" | "Delivered";

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  priceFrw: number;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  deliveryFeeFrw: number;
  subtotalFrw: number;
  totalFrw: number;
  status: OrderStatus;
  items: OrderItemSnapshot[];
}

export interface StoreInfo {
  name: string;
  phone: string;
  whatsappUrl: string;
  email: string;
  address: string;
}
