import {
  X,
  Minus,
  Plus,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  Truck,
  Store,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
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
import { CartItem, DeliveryZone, Order, PaymentMethod } from "../types/store";
import { PaymentDetailsPanel, type PaymentDetailGroup } from "./PaymentDetailsPanel";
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

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<"cart" | "checkout" | "confirmed">("cart");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("+250");
  const [district, setDistrict] = useState("Gasabo, Kigali");
  const [address, setAddress] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("kigali-courier");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("MTN MoMo on Delivery");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
          subtitle: record?.location || (record?.sellerType === "personal" ? "Personal seller" : "Verified seller"),
          paymentDetails: record?.paymentDetails ?? null,
          contactPhone: record?.phone,
        });
      }
    }
    return Array.from(groups.values());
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

  const handleClose = () => {
    if (step === "confirmed") {
      setStep("cart");
      setConfirmedOrder(null);
    }
    onClose();
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    if (!customerName.trim() || customerName.trim().length < 2) {
      setFormError("Please enter your full name.");
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, "");
    if (cleanPhone.length < 9) {
      setFormError("Please enter a valid Rwanda phone number (e.g. +25078xxxxxxx).");
      return;
    }
    if (deliveryZone !== "kigali-pickup" && (!address.trim() || address.trim().length < 4)) {
      setFormError("Please provide your street, sector, or delivery landmark.");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await onPlaceOrder({
        customerName: customerName.trim(),
        phone: cleanPhone,
        district: deliveryZone === "kigali-pickup" ? "Kigali Store Pickup" : district,
        address:
          deliveryZone === "kigali-pickup"
            ? STORE_INFO.address
            : address.trim(),
        deliveryZone,
        paymentMethod,
        deliveryFeeFrw,
        subtotalFrw,
        totalFrw,
      });

      setConfirmedOrder(created);
      setStep("confirmed");
      setCustomerName("");
      setAddress("");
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
                onClick={() => setStep("cart")}
                aria-label="Back to cart"
                className="p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold text-slate-900">
              {step === "cart"
                ? "Your Cart"
                : step === "checkout"
                  ? "Local Rwanda Delivery"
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
            <div className="space-y-5">
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex items-center gap-2.5 text-emerald-800 font-semibold text-sm mb-1">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Order #{confirmedOrder.id} Confirmed</span>
                </div>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  Our Kigali dispatch team is preparing your items from {STORE_INFO.address}. For
                  instant updates call or WhatsApp {STORE_INFO.phone}.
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
                  <span className="text-slate-500">Payment</span>
                  <span className="font-medium text-slate-900">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex justify-between gap-4 font-semibold">
                  <span className="text-slate-900">Total Due</span>
                  <span className="font-mono text-[#FF5500] tabular-nums">
                    {formatFrw(confirmedOrder.totalFrw)}
                  </span>
                </div>
              </div>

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
            /* Checkout Form */
            <form id="rwanda-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
                  {formError}
                </div>
              )}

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
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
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
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#FF5500]"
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
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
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
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="checkout-payment"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Payment on Delivery / Pickup
                </label>
                <select
                  id="checkout-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#FF5500]"
                >
                  <option value="MTN MoMo on Delivery">MTN MoMo on Delivery</option>
                  <option value="Airtel Money on Delivery">Airtel Money on Delivery</option>
                  <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                </select>
              </div>

              {paymentGroups.length > 0 && (
                <div className="pt-1">
                  <PaymentDetailsPanel
                    groups={paymentGroups}
                    heading="Payment Details by Seller"
                    description="Pay each seller directly. Main store items use the official PRINCE accounts below."
                  />
                </div>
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
                onClick={() => setStep("checkout")}
                className="w-full py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Proceed to Local Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="rwanda-checkout-form"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Placing Order..." : `Confirm Order · ${formatFrw(totalFrw)}`}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

