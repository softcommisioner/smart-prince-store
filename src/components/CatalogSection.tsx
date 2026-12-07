import { Search, SlidersHorizontal, Plus, Eye } from "lucide-react";
import { formatFrw } from "../data/catalog";
import { PRODUCT_CATEGORIES, Product } from "../types/store";
import { ProductVisual } from "./ProductVisual";

export type SortOption = "featured" | "price-asc" | "price-desc";

interface CatalogSectionProps {
  products: Product[];
  categories?: string[];
  selectedCategory: string;
  searchQuery: string;
  sortBy: SortOption;
  justAddedId: string | null;
  onSelectCategory: (category: string) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: SortOption) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function CatalogSection({
  products,
  categories,
  selectedCategory,
  searchQuery,
  sortBy,
  justAddedId,
  onSelectCategory,
  onSearchChange,
  onSortChange,
  onOpenProduct,
  onAddToCart,
}: CatalogSectionProps) {
  const categoryTabs = ["All", ...(categories && categories.length > 0 ? categories : PRODUCT_CATEGORIES)];

  return (
    <section id="catalog-section" className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              In-Stock Electronics &amp; Cameras
            </h2>
            <p className="text-sm text-slate-500 mt-1 tabular-nums">
              Showing {products.length} {products.length === 1 ? "item" : "items"} in local Kigali
              inventory · Prices in FRW
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search phones, Nikon, Sony, CCTV..."
                aria-label="Search store products"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF5500] focus:ring-2 focus:ring-[#FF5500]/15"
              />
            </div>

            {/* Sort Select */}
            <div className="relative shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Sort products"
                className="w-full sm:w-auto pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:border-[#FF5500] cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Product categories"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8 border-b border-slate-200"
        >
          {categoryTabs.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {products.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              No matching products found
            </p>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              Try clearing your search term or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                onSelectCategory("All");
              }}
              className="px-4 py-2 bg-slate-900 hover:bg-[#FF5500] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* 3-Column Uniform Product Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const outOfStock = product.stock <= 0;
              const isJustAdded = justAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Product Visual (4:3) */}
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF5500]"
                    aria-label={`View details for ${product.name}`}
                  >
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      preset={product.visualPreset}
                      alt={product.name}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  {/* Product Metadata & Actions */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="truncate">
                        {product.category} · {product.brand}
                      </span>
                      <span
                        className={`shrink-0 font-medium ${
                          outOfStock
                            ? "text-rose-600"
                            : product.stock <= 3
                              ? "text-amber-700"
                              : "text-emerald-700"
                        }`}
                      >
                        {outOfStock ? "Out of stock" : `${product.stock} in stock`}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="text-left font-display text-base font-semibold text-slate-900 hover:text-[#FF5500] transition-colors line-clamp-2 mb-3 cursor-pointer"
                    >
                      {product.name}
                    </button>

                    <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                          {formatFrw(product.priceFrw)}
                        </span>
                        {(product.rentalAvailable || product.offerType === 'rent' || product.offerType === 'both') && Number(product.rentalPricePerDayFrw) > 0 && (
                          <p className="text-[11px] text-[#FF5500] font-medium mt-0.5">Rent {formatFrw(Number(product.rentalPricePerDayFrw))}/day</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product)}
                          aria-label={`Quick view ${product.name}`}
                          className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {product.offerType !== 'rent' && (
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => onAddToCart(product)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                            isJustAdded
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-900 hover:bg-[#FF5500] text-white"
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isJustAdded ? "Added" : "Add to Cart"}</span>
                        </button>
                        )}
                        {product.offerType === 'rent' && (
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer bg-[#FF5500] hover:bg-[#E04800] text-white"
                        >
                          <span>Rent</span>
                        </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
