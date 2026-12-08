import {
  X,
  Minus,
  Plus,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  Truck,
  Store,
  Building2,
  Smartphone,
  Upload,
  Image as ImageIcon,
  Loader2,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_STORE_PAYMENT_DETAILS,
  FREE_KIGALI_DELIVERY_THRESHOLD_FRW,
  KIGALI_COURIER_FEE_FRW,
  STORE_BUSINESS_NAME,
  STORE_BUSINESS_TAGLINE,
  STORE_INFO,
  STORE_PAYMENT_EMAIL,
  STORE_PAYMENT_PHONE,
  UPCOUNTRY_RWANDA_FEE_FRW,
  formatFrw,
} from "../data/catalog";
import { fetchSellerPaymentDetails, type SellerPaymentRecord } from "../lib/api";
import { compressImageFile } from "../lib/image";
import { CartItem, DeliveryZone, Order, PaymentMethod } from "../types/store";
import { CopyValue, type PaymentDetailGroup } from "./PaymentDetailsPanel";
import { ProductVisual } from "./ProductVisual";

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceOrder: (orderData: {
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
  }) => Promise<Order>;
}

const RWANDA_DISTRICTS = [
  "Gasabo, Kigali",
  "Kicukiro, Kigali",
  "Nyarugenge, Kigali",
  "Musanze (Northern)",
  "Rubavu (Western)",
  "Huye (Southern)",
  "Muhanga (Southern)",
  "Kayonza / Rwamagana (Eastern)",
  "Rusizi (Western)",
];

const SCREENSHOT_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

function momoLocalNumber(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("250")) digits = `0${digits.slice(3)}`;
  else if (!digits.startsWith("0")) digits = `0${digits}`;
  return digits;
}

function buildUssd(phone: string): string {
  return `*182*1*1*${momoLocalNumber(phone)}#`;
}

function whatsappDigits(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `250${digits.slice(1)}`;
  return digits;
}

function buildWhatsAppUrl(input: {
  phone: string;
  label: string;
  customerName: string;
  orderId: string;
  items: { name: string; quantity: number }[];
  totalFrw: number;
  method: PaymentMethod;
}): string {
  const itemList = input.items
    .map((item) => `${item.quantity}x ${item.name}`)
    .join(", ");
  const message = [
    `Hi ${input.label},`,
    `my name is ${input.customerName}. I have paid and placed order #${input.orderId}.`,
    `Items bought: ${itemList}.`,
    `Total amount: ${formatFrw(input.totalFrw)}.`,
    `Payment method: ${input.method}.`,
    "I uploaded my payment screenshot on the order in the store checkout.",
    "Please confirm my order. Thank you.",
  ].join(" ");
  return `https://wa.me/${whatsappDigits(input.phone)}?text=${encodeURIComponent(message)}`;
}

function PaymentMethodDetails({
  groups,
  method,
  totalFrw,
}: {
  groups: PaymentDetailGroup[];
  method: PaymentMethod;
  totalFrw: number;
}) {
  return (
    <div className="space-y-2.5">
      {groups.map((group) => {
        const banks = group.paymentDetails?.bankAccounts ?? [];
        const momo = group.paymentDetails?.mobileMoney ?? null;
        const wa = group.contactPhone
          ? `https://wa.me/${whatsappDigits(group.contactPhone)}`
          : null;

        return (
          <div
            key={group.id}
            className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4"
          >
            <div className="flex items-start gap-2">
              {group.isDefaultStore ? (
                <Building2 className="w-4 h-4 text-[#FF5500] mt-0.5 shrink-0" />
              ) : (
                <Store className="w-4 h-4 text-[#FF5500] mt-0.5 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 break-words">{group.title}</p>
                {group.businessName && (
                  <p className="text-[11px] text-slate-600 mt-0.5">{group.businessName}</p>
                )}
                {group.tagline && (
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#FF5500] mt-0.5">
                    {group.tagline}
                  </p>
                )}
              </div>
            </div>

            {method === "Bank" ? (
              banks.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {banks.map((bank, index) => (
                    <div key={`${group.id}-bank-${index}`} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900 px-3 py-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-white/90 break-words">
                          {bank.bankName}
                        </span>
                        <span className="text-[10px] text-white/60">{bank.accountName}</span>
                      </div>
                      <CopyValue label="Account number" value={bank.accountNumber} />
                    </div>
                  ))}
                </div>
              ) : (
                <MissingDetails group={group} wa={wa} kind="bank" />
              )
            ) : momo ? (
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2 rounded-lg bg-amber-500 px-3 py-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-white" />
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-white">
                    {momo.provider}
                  </span>
                  <span className="ml-auto text-[10px] text-white/90">{momo.accountName}</span>
                </div>
                <CopyValue label="Mobile money number" value={momo.number} />
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">
                    Dial this USSD code
                  </p>
                  <p className="font-mono text-base font-bold text-slate-900 break-all mt-0.5">
                    {buildUssd(momo.number)}
                  </p>
                  <div className="mt-1.5">
                    <CopyValue
                      label="USSD code"
                      value={buildUssd(momo.number)}
                      copyValue={buildUssd(momo.number)}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
                    Dial the code, enter <span className="font-semibold">{formatFrw(totalFrw)}</span>{" "}
                    as the amount, confirm with your MoMo PIN, then upload the confirmation
                    screenshot.
                  </p>
                </div>
              </div>
            ) : (
              <MissingDetails group={group} wa={wa} kind="mobile money" />
            )}
          </div>
        );
      })}
    </div>
  );
}

function MissingDetails({
  group,
  wa,
  kind,
}: {
  group: PaymentDetailGroup;
  wa: string | null;
  kind: string;
}) {
  return (
    <div className="mt-3 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2.5">
      <p className="text-xs text-slate-500 leading-relaxed">
        This seller has not added {kind} payout details yet. Contact the seller before sending
        payment.
      </p>
      {(wa || group.contactPhone) && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp seller
            </a>
          )}
          {group.contactPhone && (
            <span className="text-xs text-slate-600">{group.contactPhone}</span>
          )}
        </div>
      )}
    </div>
  );
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<"cart" | "checkout" | "confirmed">("cart");
  const [checkoutStage, setCheckoutStage] = useState<1 | 2>(1);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [confirmedWhatsAppUrl, setConfirmedWhatsAppUrl] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("+250");
  const [customerEmail, setCustomerEmail] = useState("");
  const [district, setDistrict] = useState("Gasabo, Kigali");
  const [address, setAddress] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("kigali-courier");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Mobile Money");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [screenshotName, setScreenshotName] = useState("");
  const [screenshotError, setScreenshotError] = useState<string | null>(null);
  const [screenshotLoading, setScreenshotLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sellerPayments, setSellerPayments] = useState<Record<string, SellerPaymentRecord>>({});

  const sellerIdsKey = useMemo(
    () =>
      Array.from(
        new Set(
          items
            .map((item) => item.product.sellerId)
            .filter((id): id is string => Boolean(id && id.trim())),
        ),
      )
        .sort()
        .join(","),
    [items],
  );

  useEffect(() => {
    if (!isOpen || !sellerIdsKey) {
      setSellerPayments({});
      return;
    }
    let cancelled = false;
    fetchSellerPaymentDetails(sellerIdsKey.split(","))
      .then((records) => {
        if (cancelled) return;
        const map: Record<string, SellerPaymentRecord> = {};
        for (const record of records) map[record.id] = record;
        setSellerPayments(map);
      })
      .catch(() => {
        if (!cancelled) setSellerPayments({});
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, sellerIdsKey]);

  const paymentGroups = useMemo<PaymentDetailGroup[]>(() => {
    const groups = new Map<string, PaymentDetailGroup>();
    for (const item of items) {
      const sellerId = item.product.sellerId;
      const key = sellerId && sellerId.trim() ? sellerId : "__default_store__";
      if (groups.has(key)) continue;
      if (key === "__default_store__") {
        groups.set(key, {
          id: key,
          title: STORE_INFO.name,
          subtitle: "Main store catalog items",
          paymentDetails: DEFAULT_STORE_PAYMENT_DETAILS,
          isDefaultStore: true,
          businessName: STORE_BUSINESS_NAME,
          tagline: STORE_BUSINESS_TAGLINE,
          contactPhone: STORE_PAYMENT_PHONE,
          contactEmail: STORE_PAYMENT_EMAIL,
        });
      } else {
        const record = sellerPayments[key];
        groups.set(key, {
          id: key,
          title: record?.shopName || item.product.shopName || item.product.sellerName || "Seller",
          subtitle:
            record?.location ||
            (record?.sellerType === "personal" ? "Personal seller" : "Verified seller"),
          paymentDetails: record?.paymentDetails ?? null,
          contactPhone: record?.phone,
        });
      }
    }
    return Array.from(groups.values()).sort((a, b) =>
      a.isDefaultStore ? -1 : b.isDefaultStore ? 1 : 0,
    );
  }, [items, sellerPayments]);

  if (!isOpen) return null;

  const subtotalFrw = items.reduce(
    (sum, item) => sum + item.product.priceFrw * item.quantity,
    0,
  );

  const deliveryFeeFrw =
    items.length === 0
      ? 0
      : deliveryZone === "kigali-pickup"
        ? 0
        : deliveryZone === "kigali-courier"
          ? subtotalFrw >= FREE_KIGALI_DELIVERY_THRESHOLD_FRW
            ? 0
            : KIGALI_COURIER_FEE_FRW
          : UPCOUNTRY_RWANDA_FEE_FRW;

  const totalFrw = subtotalFrw + deliveryFeeFrw;
  const remainingForFreeKigali = Math.max(0, FREE_KIGALI_DELIVERY_THRESHOLD_FRW - subtotalFrw);

  const resetCheckout = () => {
    setCheckoutStage(1);
    setFormError(null);
    setScreenshot(null);
    setScreenshotName("");
    setScreenshotError(null);
    setConfirmedWhatsAppUrl(null);
  };

  const handleClose = () => {
    if (step === "confirmed") {
      setStep("cart");
      setConfirmedOrder(null);
    }
    resetCheckout();
    onClose();
  };

  const resolvePaymentTarget = (): { phone: string; label: string } => {
    const sellerIds = Array.from(
      new Set(
        items
          .map((item) => item.product.sellerId)
          .filter((id): id is string => Boolean(id && id.trim())),
      ),
    );
    if (sellerIds.length === 1 && items.every((item) => item.product.sellerId === sellerIds[0])) {
      const record = sellerPayments[sellerIds[0]];
      return {
        phone: record?.phone || STORE_PAYMENT_PHONE,
        label: record?.shopName || STORE_INFO.name,
      };
    }
    return { phone: STORE_PAYMENT_PHONE, label: STORE_INFO.name };
  };

  const validateDetails = (): string | null => {
    if (!customerName.trim() || customerName.trim().length < 2) {
      return "Please enter your full name.";
    }
    const cleanPhone = phone.replace(/\s+/g, "");
    if (cleanPhone.length < 9) {
      return "Please enter a valid Rwanda phone number (e.g. +25078xxxxxxx).";
    }
    if (customerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      return "Please enter a valid email address, or leave it blank.";
    }
    if (deliveryZone !== "kigali-pickup" && (!address.trim() || address.trim().length < 4)) {
      return "Please provide your street, sector, or delivery landmark.";
    }
    return null;
  };

  const handleNext = () => {
    setFormError(null);
    const error = validateDetails();
    if (error) {
      setFormError(error);
      return;
    }
    setScreenshotError(null);
    setCheckoutStage(2);
  };

  const handleScreenshotChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setScreenshotError(null);
    if (!SCREENSHOT_TYPES.includes(file.type)) {
      setScreenshotError("Please choose a PNG, JPG, or WEBP image.");
      input.value = "";
      return;
    }
    setScreenshotLoading(true);
    try {
      const dataUrl = await compressImageFile(file, 1400, 0.82);
      setScreenshot(dataUrl);
      setScreenshotName(file.name);
    } catch (err) {
      setScreenshot(null);
      setScreenshotName("");
      setScreenshotError(err instanceof Error ? err.message : "Could not read that image.");
    } finally {
      setScreenshotLoading(false);
      input.value = "";
    }
  };

  const handleRemoveScreenshot = () => {
    setScreenshot(null);
    setScreenshotName("");
    setScreenshotError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    const error = validateDetails();
    if (error) {
      setCheckoutStage(1);
      setFormError(error);
      return;
    }
    if (!screenshot) {
      setScreenshotError("Please upload your payment screenshot before submitting the order.");
      return;
    }

    const cleanPhone = phone.replace(/\s+/g, "");
    const target = resolvePaymentTarget();
    setIsSubmitting(true);
    try {
      const created = await onPlaceOrder({
        customerName: customerName.trim(),
        phone: cleanPhone,
        district: deliveryZone === "kigali-pickup" ? "Kigali Store Pickup" : district,
        address: deliveryZone === "kigali-pickup" ? STORE_INFO.address : address.trim(),
        deliveryZone,
        paymentMethod,
        deliveryFeeFrw,
        subtotalFrw,
        totalFrw,
        customerEmail: customerEmail.trim() || undefined,
        paymentScreenshot: screenshot,
        paymentTargetPhone: target.phone,
      });

      const whatsappUrl = buildWhatsAppUrl({
        phone: target.phone,
        label: target.label,
        customerName: customerName.trim(),
        orderId: created.id,
        items: created.items,
        totalFrw: created.totalFrw,
        method: paymentMethod,
      });

      setConfirmedOrder(created);
      setConfirmedWhatsAppUrl(whatsappUrl);
      setStep("confirmed");
      setCustomerName("");
      setCustomerEmail("");
      setAddress("");
      setCheckoutStage(1);
      setScreenshot(null);
      setScreenshotName("");
      try {
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      } catch {
        /* Popup blocked — the confirmation screen also shows the WhatsApp button. */
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not place your order. Please try again or call +250793863781.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls =
    "w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart and local delivery checkout"
      onClick={handleClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === "checkout" && (
              <button
                type="button"
                onClick={() => {
                  if (checkoutStage === 2) {
                    setCheckoutStage(1);
                    setFormError(null);
                  } else {
                    setStep("cart");
                  }
                }}
                aria-label="Back"
                className="p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold text-slate-900">
              {step === "cart"
                ? "Your Cart"
                : step === "checkout"
                  ? checkoutStage === 1
                    ? "Payment Method"
                    : "Payment Screenshot"
                  : "Order Confirmed"}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close drawer"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === "confirmed" && confirmedOrder ? (
            <div className="space-y-4">
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex items-center gap-2.5 text-emerald-800 font-semibold text-sm mb-1">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Order #{confirmedOrder.id} Submitted</span>
                </div>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  Your order and payment screenshot were received by the Super Admin dashboard.
                  {confirmedOrder.paymentScreenshotUploaded || screenshot
                    ? " Payment screenshot uploaded."
                    : ""}
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Customer</span>
                  <span className="font-medium text-slate-900 text-right">
                    {confirmedOrder.customerName}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Phone</span>
                  <span className="font-mono text-slate-900 tabular-nums">
                    {confirmedOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Destination</span>
                  <span className="text-slate-900 text-right">
                    {confirmedOrder.district} · {confirmedOrder.address}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Payment Method</span>
                  <span className="font-medium text-slate-900">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Payment Screenshot</span>
                  <span className="font-medium text-emerald-700">Uploaded</span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex justify-between gap-4 font-semibold">
                  <span className="text-slate-900">Total Due</span>
                  <span className="font-mono text-[#FF5500] tabular-nums">
                    {formatFrw(confirmedOrder.totalFrw)}
                  </span>
                </div>
              </div>

              {confirmedWhatsAppUrl && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-xs text-emerald-800 leading-relaxed mb-3">
                    Send your paid order details to the store on WhatsApp so dispatch can confirm
                    immediately.
                  </p>
                  <a
                    href={confirmedWhatsAppUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Open WhatsApp Message
                  </a>
                </div>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 bg-slate-900 hover:bg-[#FF5500] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-display text-base font-semibold text-slate-900">
                Your cart is currently empty
              </p>
              <p className="text-sm text-slate-500 mt-1 mb-6 max-w-xs">
                Add smartphones, laptops, Nikon or Sony cameras, or security systems to schedule
                local delivery in Rwanda.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 bg-slate-900 hover:bg-[#FF5500] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Browse Storefront
              </button>
            </div>
          ) : step === "cart" ? (
            <div className="space-y-4">
              {remainingForFreeKigali > 0 ? (
                <p className="text-xs text-slate-600 bg-slate-100 rounded-lg px-3.5 py-2.5">
                  Add <span className="font-mono font-semibold">{formatFrw(remainingForFreeKigali)}</span>{" "}
                  more for free same-day delivery within Kigali.
                </p>
              ) : (
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
                  Your order qualifies for free same-day courier delivery in Kigali.
                </p>
              )}

              <ul className="divide-y divide-slate-200">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="py-4 flex gap-3.5">
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <ProductVisual
                        imageUrl={product.imageUrl}
                        preset={product.visualPreset}
                        alt={product.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                        {product.name}
                      </p>
                      <p className="font-mono text-xs text-slate-600 mt-0.5 tabular-nums">
                        {formatFrw(product.priceFrw)} each
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, -1)}
                            aria-label={`Decrease ${product.name} quantity`}
                            className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, 1)}
                            aria-label={`Increase ${product.name} quantity`}
                            className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            /* Checkout: stage 1 payment method, stage 2 screenshot */
            <form id="rwanda-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
                  {formError}
                </div>
              )}

              {checkoutStage === 1 ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Delivery Method (Local Rwanda Stock)
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryZone("kigali-courier")}
                        className={`p-3 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          deliveryZone === "kigali-courier"
                            ? "border-[#FF5500] bg-[#FF5500]/5"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Truck className="w-4 h-4 text-[#FF5500] shrink-0" />
                          <div>
                            <p className="text-xs font-semibold text-slate-900">
                              Kigali Same-Day Courier
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Gasabo, Kicukiro, Nyarugenge (2–4 hrs)
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold tabular-nums">
                          {subtotalFrw >= FREE_KIGALI_DELIVERY_THRESHOLD_FRW
                            ? "Free"
                            : formatFrw(KIGALI_COURIER_FEE_FRW)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeliveryZone("kigali-pickup")}
                        className={`p-3 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          deliveryZone === "kigali-pickup"
                            ? "border-[#FF5500] bg-[#FF5500]/5"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Store className="w-4 h-4 text-slate-700 shrink-0" />
                          <div>
                            <p className="text-xs font-semibold text-slate-900">
                              Showroom Pickup (KG 161 ST)
                            </p>
                            <p className="text-[11px] text-slate-500">{STORE_INFO.address}</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold">Free</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeliveryZone("upcountry-rwanda")}
                        className={`p-3 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          deliveryZone === "upcountry-rwanda"
                            ? "border-[#FF5500] bg-[#FF5500]/5"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Truck className="w-4 h-4 text-slate-700 shrink-0" />
                          <div>
                            <p className="text-xs font-semibold text-slate-900">
                              Upcountry Rwanda Dispatch
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Musanze, Rubavu, Huye, Rusizi, Kayonza
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold tabular-nums">
                          {formatFrw(UPCOUNTRY_RWANDA_FEE_FRW)}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="checkout-name" className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Eric Mugisha"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone / WhatsApp (+250)
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+250788000000"
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      Email <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputCls}
                    />
                  </div>

                  {deliveryZone !== "kigali-pickup" && (
                    <>
                      <div>
                        <label
                          htmlFor="checkout-district"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          District / Province
                        </label>
                        <select
                          id="checkout-district"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className={inputCls}
                        >
                          {RWANDA_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-address"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Sector, Street &amp; Landmark
                        </label>
                        <input
                          id="checkout-address"
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="e.g. Remera, KG 11 Ave, near Kisimenti"
                          className={inputCls}
                        />
                      </div>
                    </>
                  )}

                  <div className="pt-1">
                    <p className="text-xs font-semibold text-slate-700 mb-1.5">
                      Step 1 — Choose Payment Method
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("Bank")}
                        className={`text-left p-3 rounded-xl border cursor-pointer transition ${
                          paymentMethod === "Bank"
                            ? "border-[#FF5500] bg-orange-50 ring-1 ring-[#FF5500]/30"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm">
                          <Building2 className="w-4 h-4 text-[#FF5500] shrink-0" />
                          Bank Transfer
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          Send to the store or seller bank account.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("Mobile Money")}
                        className={`text-left p-3 rounded-xl border cursor-pointer transition ${
                          paymentMethod === "Mobile Money"
                            ? "border-[#FF5500] bg-orange-50 ring-1 ring-[#FF5500]/30"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm">
                          <Smartphone className="w-4 h-4 text-[#FF5500] shrink-0" />
                          Mobile Money
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          Dial a USSD code and confirm with your PIN.
                        </p>
                      </button>
                    </div>
                  </div>

                  <PaymentMethodDetails
                    groups={paymentGroups}
                    method={paymentMethod}
                    totalFrw={totalFrw}
                  />
                </>
              ) : (
                <>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">
                        Payment method
                      </p>
                      <p className="text-sm font-bold text-slate-900">{paymentMethod}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">
                        Amount to pay
                      </p>
                      <p className="font-mono text-base font-bold text-[#FF5500] tabular-nums">
                        {formatFrw(totalFrw)}
                      </p>
                    </div>
                  </div>

                  <PaymentMethodDetails
                    groups={paymentGroups}
                    method={paymentMethod}
                    totalFrw={totalFrw}
                  />

                  <div className="pt-1">
                    <p className="text-xs font-semibold text-slate-700 mb-1.5">
                      Step 2 — Upload Payment Screenshot
                    </p>
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-3">
                      <input
                        ref={fileInputRef}
                        id="payment-screenshot"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleScreenshotChange}
                        className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#FF5500] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#E04800] file:cursor-pointer"
                      />
                      <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
                        Supported: PNG, JPG, WEBP. Max 8MB. Make sure the amount and transaction ID
                        are visible in the screenshot.
                      </p>
                    </div>

                    {screenshotLoading && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Processing image...
                      </p>
                    )}

                    {screenshotError && (
                      <p className="mt-2 text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">
                        {screenshotError}
                      </p>
                    )}

                    {screenshot && (
                      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                        <div className="flex items-start gap-3">
                          <img
                            src={screenshot}
                            alt="Payment screenshot preview"
                            className="w-20 h-20 object-cover rounded-lg border border-emerald-200 bg-white"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5">
                              <ImageIcon className="w-3.5 h-3.5" /> Screenshot attached
                            </p>
                            <p className="text-[11px] text-emerald-700 break-all mt-0.5">
                              {screenshotName || "payment-screenshot"}
                            </p>
                            <button
                              type="button"
                              onClick={handleRemoveScreenshot}
                              className="mt-1.5 text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                            >
                              Remove and choose another
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#FF5500] shrink-0 mt-0.5" />
                    <span>
                      Your order is saved to the Super Admin dashboard immediately, including this
                      payment screenshot.
                    </span>
                  </p>
                </>
              )}
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== "confirmed" && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatFrw(subtotalFrw)}</span>
              </div>
              {step === "checkout" && (
                <div className="flex justify-between text-slate-600">
                  <span>Local Delivery</span>
                  <span className="font-mono tabular-nums">
                    {deliveryFeeFrw === 0 ? "Free" : formatFrw(deliveryFeeFrw)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-slate-900 pt-1.5 border-t border-slate-200">
                <span>Total</span>
                <span className="font-mono text-[#FF5500] tabular-nums">
                  {formatFrw(step === "checkout" ? totalFrw : subtotalFrw)}
                </span>
              </div>
            </div>

            {step === "cart" ? (
              <button
                type="button"
                onClick={() => {
                  setCheckoutStage(1);
                  setFormError(null);
                  setStep("checkout");
                }}
                className="w-full py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Proceed to Payment
              </button>
            ) : checkoutStage === 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Next · Upload Payment Screenshot
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutStage(1);
                    setFormError(null);
                  }}
                  className="px-4 py-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="rwanda-checkout-form"
                  disabled={isSubmitting || !screenshot || screenshotLoading}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4" />
                  {isSubmitting ? "Submitting..." : `Submit Order · ${formatFrw(totalFrw)}`}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
