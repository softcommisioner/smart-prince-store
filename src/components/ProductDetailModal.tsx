import { X, Minus, Plus, ShoppingBag, CheckCircle2, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { formatFrw, STORE_INFO } from "../data/catalog";
import { Product } from "../types/store";
import { ProductVisual } from "./ProductVisual";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const stock = Number.isFinite(product.stock) ? Math.max(0, product.stock) : 0;
  const outOfStock = stock <= 0;
  const specs =
    product.specs && typeof product.specs === "object" ? product.specs : {};
  const specEntries = Object.entries(specs).filter(
    ([key, value]) => Boolean(key) && value !== undefined && value !== null,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 p-2 bg-white/90 hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Sticky Visual Column */}
          <div className="md:col-span-6 bg-slate-100 p-6 flex items-center justify-center">
            <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-white border border-slate-200">
              <ProductVisual
                imageUrl={product.imageUrl}
                preset={product.visualPreset}
                alt={product.name}
              />
            </div>
          </div>

          {/* Contiguous Purchase Module */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
            <p className="text-xs text-slate-500 mb-1.5">
              {product.category} Â· {product.brand} Â· <span className="font-mono">{product.sku}</span>
            </p>

            <h2
              id="pdp-title"
              className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug mb-3"
            >
              {product.name}
            </h2>

            <div className="flex items-baseline justify-between gap-4 pb-4 mb-4 border-b border-slate-200">
              <span className="font-mono text-2xl font-bold text-[#FF5500] tabular-nums">
                {formatFrw(product.priceFrw)}
              </span>
              <span
                className={`text-xs font-semibold ${
                  outOfStock ? "text-rose-600" : "text-emerald-700"
                }`}
              >
                {outOfStock ? "Currently Out of Stock" : `${stock} Units in Kigali`}
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-5">{product.description}</p>

            {/* Technical Specifications */}
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-2.5">
                Technical Specifications
              </h3>
              <dl className="divide-y divide-slate-100 border-t border-b border-slate-200 text-xs">
                {specEntries.length === 0 ? (
                  <div className="py-2 text-slate-500">Specifications available on request.</div>
                ) : (
                  specEntries.map(([key, value]) => (
                    <div key={key} className="py-2 flex items-start justify-between gap-4">
                      <dt className="text-slate-500 shrink-0">{key}</dt>
                      <dd className="text-slate-900 font-medium text-right tabular-nums">{value}</dd>
                    </div>
                  ))
                )}
              </dl>
            </div>

            {/* Purchase Controls */}
            <div className="mt-auto space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                  <button
                    type="button"
                    disabled={quantity <= 1 || outOfStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-slate-700 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={outOfStock || quantity >= stock}
                    onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                    aria-label="Increase quantity"
                    className="p-2.5 text-slate-700 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    onAddToCart(product, quantity);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart Â· {formatFrw(product.priceFrw * quantity)}</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Cash / MTN MoMo on delivery
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {STORE_INFO.address}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

