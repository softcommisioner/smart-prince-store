export type ProductCategory = string;

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Phones & Tablets",
  "Laptops & Computers",
  "Electronics",
  "Accessories",
  "Cameras",
  "Camera Parts",
  "Security Cameras",
  "Photography Accessories",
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

export type ProductOfferType = "buy" | "rent" | "both";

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
  offerType?: ProductOfferType;
  rentalPricePerDayFrw?: number;
  rentalAvailable?: boolean;
  rentalDepositFrw?: number;
  sellerId?: string;
  sellerName?: string;
  shopName?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryZone = "kigali-courier" | "kigali-pickup" | "upcountry-rwanda";

export type PaymentMethod = "Bank" | "Mobile Money";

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
  customerEmail?: string;
  district: string;
  address: string;
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  paymentScreenshot?: string | null;
  paymentScreenshotUploaded?: boolean;
  paymentTargetPhone?: string;
  deliveryFeeFrw: number;
  subtotalFrw: number;
  totalFrw: number;
  status: OrderStatus;
  items: OrderItemSnapshot[];
}

export type RentalStatus = "Pending" | "Approved" | "Returned" | "Cancelled";

export interface RentalRequest {
  id: string;
  createdAt: string;
  productId: string;
  productName: string;
  customerName: string;
  phone: string;
  email?: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  dailyRateFrw: number;
  totalFrw: number;
  depositFrw?: number;
  notes?: string;
  status: RentalStatus;
}

export type CctvRequestStatus = "Pending" | "Scheduled" | "In Progress" | "Resolved";

export interface CctvRequest {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  location: string;
  requestType?: string;
  productOrderDetails?: string;
  description: string;
  status: CctvRequestStatus;
  technicianNotes?: string;
  userId?: string;
  updatedAt?: string;
}

export interface StoreInfo {
  name: string;
  phone: string;
  whatsappUrl: string;
  email: string;
  address: string;
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface MobileMoneyAccount {
  provider: string;
  number: string;
  accountName: string;
}

export interface PaymentDetails {
  bankAccounts: BankAccount[];
  mobileMoney?: MobileMoneyAccount | null;
}

export type UserRole = "super_admin" | "customer" | "seller";
export type SellerStatus = "pending" | "approved" | "suspended";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  shopName?: string;
  businessType?: string;
  location?: string;
  sellerStatus?: SellerStatus;
  sellerType?: "personal" | "shop";
  storeName?: string;
  paymentDetails?: PaymentDetails | null;
}
