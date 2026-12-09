import { X, Minus, Plus, ShoppingBag, CheckCircle2, MapPin, CalendarDays } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatFrw, STORE_INFO } from "../data/catalog";
import { createRental } from "../lib/api";
import { Product } from "../types/store";
import { ProductVisual } from "./ProductVisual";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({ product, onClose, onAddToCart }: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [mode, setMode] = useState<"buy" | "rent">("buy");
  const [rentalName, setRentalName] = useState("");
  const [rentalPhone, setRentalPhone] = useState("");
  const [rentalEmail, setRentalEmail] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [rentalStatus, setRentalStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setMode(product?.rentalAvailable || product?.offerType === "rent" || product?.offerType === "both" ? (product?.offerType === "rent" ? "rent" : "buy") : "buy");
    setRentalStatus(null);
    setNotes("");
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, onClose]);

  const rentalDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const s = new Date(startDate + "T00:00:00Z");
    const e = new Date(endDate + "T00:00:00Z");
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
    const d = Math.round((e.getTime() - s.getTime()) / 86400000) + 1;
    return d > 0 ? d : 0;
  }, [startDate, endDate]);

  if (!product) return null;

  const stock = Number.isFinite(product.stock) ? Math.max(0, product.stock) : 0;
  const outOfStock = stock <= 0;
  const specs = product.specs && typeof product.specs === "object" ? product.specs : {};
  const specEntries = Object.entries(specs).filter(([k, v]) => Boolean(k) && v !== undefined && v !== null);
  const rentalAvailable = Boolean(product.rentalAvailable) || product.offerType === "rent" || product.offerType === "both";
  const canBuy = product.offerType !== "rent";
  const isCctv = /cctv|security camera/i.test(`${product.category} ${product.name}`);
  const dailyRate = Math.max(0, Math.round(Number(product.rentalPricePerDayFrw ?? 0)));
  const rentalTotal = rentalDays * dailyRate;

  const submitRental = async (e: React.FormEvent) => {
    e.preventDefault();
    setRentalStatus(null);
    if (!rentalName.trim() || rentalPhone.trim().length < 9) { setRentalStatus({ type: "err", msg: "Please enter your name and a valid phone number." }); return; }
    if (rentalDays < 1) { setRentalStatus({ type: "err", msg: "Please select valid start and end dates." }); return; }
    setSubmitting(true);
    try {
      const rental = await createRental({ productId: product.id, customerName: rentalName.trim(), phone: rentalPhone.trim(), email: rentalEmail.trim() || undefined, startDate, endDate, notes: notes.trim() || undefined });
      setRentalStatus({ type: "ok", msg: `Rental request ${rental.id} submitted. We'll confirm availability on WhatsApp/phone.` });
      setNotes("");
    } catch (err) {
      setRentalStatus({ type: "err", msg: err instanceof Error ? err.message : "Could not submit rental request." });
    } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="pdp-title" onClick={onClose}>
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Close product details" className="absolute top-4 right-4 z-10 p-2 bg-white/90 hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200 cursor-pointer">
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-6 bg-slate-100 p-6 flex items-center justify-center">
            <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-white border border-slate-200">
              <ProductVisual imageUrl={product.imageUrl} preset={product.visualPreset} alt={product.name} />
            </div>
          </div>

          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
            <p className="text-xs text-slate-500 mb-1.5">{product.category} &bull; {product.brand} &bull; <span className="font-mono">{product.sku}</span></p>
            <h2 id="pdp-title" className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug mb-3">{product.name}</h2>

            <div className="flex items-baseline justify-between gap-4 pb-4 mb-4 border-b border-slate-200">
              <div>
                <span className="font-mono text-2xl font-bold text-[#FF5500] tabular-nums">{formatFrw(product.priceFrw)}</span>
                {rentalAvailable && dailyRate > 0 && <p className="text-xs text-slate-600 mt-1">Rent: <span className="font-semibold text-slate-900 font-mono">{formatFrw(dailyRate)}</span> / day</p>}
              </div>
              <span className={`text-xs font-semibold ${outOfStock ? "text-rose-600" : "text-emerald-700"}`}>{outOfStock ? "Out of Stock" : `${stock} in Kigali`}</span>
            </div>

            {rentalAvailable && canBuy && (
              <div className="inline-flex self-start rounded-lg border border-slate-200 bg-slate-50 p-1 mb-4 gap-1">
                <button type="button" onClick={() => setMode("buy")} className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${mode === "buy" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-white"}`}>Buy</button>
                <button type="button" onClick={() => setMode("rent")} className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${mode === "rent" ? "bg-[#FF5500] text-white" : "text-slate-700 hover:bg-white"}`}>Rent</button>
              </div>
            )}

            <p className="text-sm text-slate-600 leading-relaxed mb-5">{product.description}</p>

            {isCctv && (
              <div className="mb-5 rounded-xl border border-orange-100 bg-orange-50/60 p-3.5">
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF5500]" /> CCTV installation included
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Buying this camera includes professional installation assistance. Already bought a
                  camera or having setup issues?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      window.setTimeout(() => {
                        document.getElementById("cctv-support")?.scrollIntoView({ behavior: "smooth" });
                      }, 80);
                    }}
                    className="font-semibold text-[#C2410C] underline underline-offset-2 cursor-pointer"
                  >
                    Book CCTV / camera support
                  </button>{" "}
                  or WhatsApp {STORE_INFO.phone}.
                </p>
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-2.5">Technical Specifications</h3>
              <dl className="divide-y divide-slate-100 border-t border-b border-slate-200 text-xs">
                {specEntries.length === 0 ? <div className="py-2 text-slate-500">Specifications available on request.</div> : specEntries.map(([key, value]) => (
                  <div key={key} className="py-2 flex items-start justify-between gap-4"><dt className="text-slate-500 shrink-0">{key}</dt><dd className="text-slate-900 font-medium text-right tabular-nums">{String(value)}</dd></div>
                ))}
              </dl>
            </div>

            {mode === "buy" && canBuy && (
              <div className="mt-auto space-y-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                    <button type="button" disabled={quantity <= 1 || outOfStock} onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="p-2.5 text-slate-700 hover:text-slate-900 disabled:opacity-40 cursor-pointer"><Minus className="w-4 h-4" /></button>
                    <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums">{quantity}</span>
                    <button type="button" disabled={outOfStock || quantity >= stock} onClick={() => setQuantity((q) => Math.min(stock, q + 1))} aria-label="Increase quantity" className="p-2.5 text-slate-700 hover:text-slate-900 disabled:opacity-40 cursor-pointer"><Plus className="w-4 h-4" /></button>
                  </div>
                  <button type="button" disabled={outOfStock} onClick={() => { onAddToCart(product, quantity); onClose(); }} className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                    <ShoppingBag className="w-4 h-4" /><span>Add to Cart &bull; {formatFrw(product.priceFrw * quantity)}</span>
                  </button>
                </div>
              </div>
            )}

            {mode === "rent" && rentalAvailable && (
              <form onSubmit={submitRental} className="mt-auto space-y-3 border border-orange-100 bg-orange-50/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><CalendarDays className="w-4 h-4 text-[#FF5500]" /> Request Rental</div>
                <p className="text-xs text-slate-600">Daily rate: <span className="font-semibold font-mono text-slate-900">{formatFrw(dailyRate)}</span>{product.rentalDepositFrw ? <span> &bull; Deposit: <span className="font-mono">{formatFrw(product.rentalDepositFrw)}</span></span> : null}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input value={rentalName} onChange={(e) => setRentalName(e.target.value)} placeholder="Full name *" className="px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]" />
                  <input value={rentalPhone} onChange={(e) => setRentalPhone(e.target.value)} placeholder="Phone / WhatsApp *" className="px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]" />
                </div>
                <input value={rentalEmail} onChange={(e) => setRentalEmail(e.target.value)} placeholder="Email (optional)" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]" />
                <div className="grid grid-cols-2 gap-2">
                  <label className="block"><span className="block text-[11px] text-slate-500 mb-1">Start date</span><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]" /></label>
                  <label className="block"><span className="block text-[11px] text-slate-500 mb-1">End date</span><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]" /></label>
                </div>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (event, location, etc.)" rows={2} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500] resize-y" />
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-600">Duration: <span className="font-semibold text-slate-900">{rentalDays || 0} day(s)</span></span>
                  <span className="text-slate-900 font-semibold font-mono">{rentalDays > 0 ? formatFrw(rentalTotal) : "?"}</span>
                </div>
                {rentalStatus && <p className={`text-xs ${rentalStatus.type === "ok" ? "text-emerald-700" : "text-rose-600"}`}>{rentalStatus.msg}</p>}
                <button type="submit" disabled={submitting || dailyRate <= 0} className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50">{submitting ? "Submitting..." : "Submit Rental Request"}</button>
              </form>
            )}

            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pt-4 mt-4 border-t border-slate-100">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />{mode === "rent" ? "Pickup / delivery arranged in Kigali" : "Cash / MTN MoMo on delivery"}</span>
              <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" />{STORE_INFO.address}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
