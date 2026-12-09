import {
  BankAccount,
  MobileMoneyAccount,
  PaymentDetails,
  StoreInfo,
} from "../types/store.js";

export const STORE_INFO: StoreInfo = {
  name: "PRINCE ONLINE STORE",
  phone: "+250793863781",
  whatsappUrl: "https://wa.me/250793863781",
  email: "kigalisecuritycameras@gmail.com",
  address: "KG 161 ST, KG 153 St, Kigali, Rwanda",
};

export const STORE_BUSINESS_NAME = "KIGALI SECURITY CAMERAS LTD";
export const STORE_BUSINESS_TAGLINE = "SECURE TODAY, PROTECT TOMORROW.";
export const STORE_PAYMENT_PHONE = "+250 793 863 781";
export const STORE_PAYMENT_EMAIL = "kigalisecuritycameras@gmail.com";

export const DEFAULT_STORE_BANK_ACCOUNTS: BankAccount[] = [
  {
    bankName: "Bank of Kigali (BK)",
    accountNumber: "100165474982",
    accountName: "HIRWA PETER PRINCE",
  },
  {
    bankName: "Bank of Africa (BOA)",
    accountNumber: "01434500008",
    accountName: "HIRWA PETER PRINCE",
  },
  {
    bankName: "Equity Bank",
    accountNumber: "4015101172755",
    accountName: "HIRWA PETER PRINCE",
  },
];

export const DEFAULT_STORE_MOBILE_MONEY: MobileMoneyAccount | null = {
  provider: "MTN MoMo",
  number: "+250793863781",
  accountName: "HIRWA PETER PRINCE",
};

export const DEFAULT_STORE_PAYMENT_DETAILS: PaymentDetails = {
  bankAccounts: DEFAULT_STORE_BANK_ACCOUNTS,
  mobileMoney: DEFAULT_STORE_MOBILE_MONEY,
};

export const BANK_NAME_OPTIONS = [
  "Bank of Kigali (BK)",
  "Bank of Africa (BOA)",
  "Equity Bank",
  "I&M Bank",
  "Ecobank",
  "GT Bank",
  "Bank of Commerce, Development and Investment (BCDI)",
  "Zigama Credit and Savings Bank",
  "Other Bank",
];

export const MOMO_PROVIDER_OPTIONS = ["MTN MoMo", "Airtel Money"];


export const HERO_IMAGE_PATH =
  "/src/assets/images/hero_electronics_showcase_1796506149406.jpg";

export const FREE_KIGALI_DELIVERY_THRESHOLD_FRW = 300000;
export const KIGALI_COURIER_FEE_FRW = 3000;
export const UPCOUNTRY_RWANDA_FEE_FRW = 7500;

export function formatFrw(amount: number): string {
  return `${Math.round(amount).toLocaleString("en-US")} FRW`;
}
