"use client";

import React, { useMemo, useState } from "react";
import { SlidersHorizontal, X, Sparkles } from "lucide-react";
import { Product } from "@/types/store";
import ProductCard from "@/components/ProductCard";

const SIZE_CHOICES = ["S", "M", "L", "XL", "8", "9", "10", "11", "12"];
const CAPSULES = [
  "The Commuter Edit",
  "Gift-Ready Luxury",
  "Under $40 Essentials",
  "All-Weather Capsule",
];

interface CatalogExplorerProps {
  products: Product[];
  subcategories?: string[];
  initialSubcategory?: string;
  initialCollection?: string;
  initialQuery?: string;
  initialSaleOnly?: boolean;
  showGenderFilter?: boolean;
}

export default function CatalogExplorer({
  products,
  subcategories = [],
  initialSubcategory = "All",
  initialCollection = "",
  initialQuery = "",
  initialSaleOnly = false,
  showGenderFilter = true,
}: CatalogExplorerProps) {
  const [selectedSub, setSelectedSub] = useState(initialSubcategory || "All");
  const [selectedCollection, setSelectedCollection] =
    useState(initialCollection);
  const [gender, setGender] = useState<"All" | "Men" | "Women" | "Unisex">(
    "All"
  );
  const [priceTier, setPriceTier] = useState<"all" | "under30" | "30to45" | "over45">("all");
  const [selectedSize, setSelectedSize] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [saleOnly, setSaleOnly] = useState(initialSaleOnly);
  const [sortBy, setSortBy] = useState<
    "featured" | "bestselling" | "price-asc" | "price-desc" | "discount"
  >("featured");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const derivedSubcategories = useMemo(() => {
    if (subcategories.length > 0) return ["All", ...subcategories];
    const unique = Array.from(
      new Set(products.map((p) => p.subcategory || p.category))
    );
    return ["All", ...unique];
  }, [products, subcategories]);

  const filtered = useMemo(() => {
    const q = initialQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (
        selectedSub !== "All" &&
        (p.subcategory || p.category).toLowerCase() !==
          selectedSub.toLowerCase() &&
        p.category.toLowerCase() !== selectedSub.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedCollection &&
        !(p.collections || []).some(
          (c) => c.toLowerCase() === selectedCollection.toLowerCase()
        )
      ) {
        return false;
      }
      if (gender !== "All" && p.gender && p.gender !== gender && p.gender !== "Unisex") {
        return false;
      }
      if (priceTier === "under30" && p.price >= 30) return false;
      if (priceTier === "30to45" && (p.price < 30 || p.price > 45)) return false;
      if (priceTier === "over45" && p.price <= 45) return false;

      if (selectedSize) {
        const hasSize = (p.variants || []).some((v) =>
          v.options.some((opt) => opt.toUpperCase() === selectedSize)
        );
        if (!hasSize) return false;
      }

      if (inStockOnly && !p.inStock) return false;
      if (saleOnly && (!p.compareAtPrice || p.compareAtPrice <= p.price)) {
        return false;
      }

      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !(p.subcategory || "").toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }

      return true;
    });

    if (sortBy === "bestselling") {
      return [...list].sort((a, b) => b.reviewsCount - a.reviewsCount);
    }
    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "discount") {
      const pct = (p: Product) =>
        p.compareAtPrice && p.compareAtPrice > p.price
          ? (p.compareAtPrice - p.price) / p.compareAtPrice
          : 0;
      return [...list].sort((a, b) => pct(b) - pct(a));
    }
    return list;
  }, [
    products,
    selectedSub,
    selectedCollection,
    gender,
    priceTier,
    selectedSize,
    inStockOnly,
    saleOnly,
    sortBy,
    initialQuery,
  ]);

  const resetAll = () => {
    setSelectedSub("All");
    setSelectedCollection("");
    setGender("All");
    setPriceTier("all");
    setSelectedSize("");
    setInStockOnly(false);
    setSaleOnly(false);
  };

  const activeFilterCount =
    (selectedSub !== "All" ? 1 : 0) +
    (selectedCollection ? 1 : 0) +
    (gender !== "All" ? 1 : 0) +
    (priceTier !== "all" ? 1 : 0) +
    (selectedSize ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (saleOnly ? 1 : 0);

  const filterSidebarContent = (
    <div className="space-y-6 text-xs">
      {/* Subcategories */}
      <div>
        <p className="font-extrabold uppercase tracking-wider text-gray-900 mb-2.5">
          Category
        </p>
        <div className="space-y-1.5">
          {derivedSubcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSub(sub)}
              className={`w-full text-left px-3 py-1.5 rounded-lg font-semibold transition ${
                selectedSub === sub
                  ? "bg-gray-950 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* Gender */}
      {showGenderFilter && (
        <div className="pt-4 border-t border-gray-200">
          <p className="font-extrabold uppercase tracking-wider text-gray-900 mb-2.5">
            Department Fit
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {(["All", "Men", "Women", "Unisex"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`py-1.5 px-2.5 rounded-lg border font-bold transition ${
                  gender === g
                    ? "bg-gray-950 text-white border-gray-950"
                    : "bg-white text-gray-700 border-gray-200 hover:border-gray-400"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Size Filter */}
      <div className="pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between mb-2.5">
          <p className="font-extrabold uppercase tracking-wider text-gray-900">
            Size (Apparel & US Shoe)
          </p>
          {selectedSize && (
            <button
              type="button"
              onClick={() => setSelectedSize("")}
              className="text-amber-700 font-bold hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {SIZE_CHOICES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSelectedSize(selectedSize === sz ? "" : sz)}
              className={`py-1.5 rounded-lg border font-bold transition cursor-pointer ${
                selectedSize === sz
                  ? "bg-gray-950 text-white border-gray-950"
                  : "bg-white text-gray-700 border-stone-200 hover:border-gray-400"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Price Tier */}
      <div className="pt-4 border-t border-gray-200">
        <p className="font-extrabold uppercase tracking-wider text-gray-900 mb-2.5">
          Price Range (USD Base)
        </p>
        <div className="space-y-1.5">
          {[
            { id: "all" as const, label: "All Prices" },
            { id: "under30" as const, label: "Under $30" },
            { id: "30to45" as const, label: "$30 – $45" },
            { id: "over45" as const, label: "$45 & Above" },
          ].map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setPriceTier(tier.id)}
              className={`w-full text-left px-3 py-1.5 rounded-lg font-semibold transition ${
                priceTier === tier.id
                  ? "bg-gray-950 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {tier.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="pt-4 border-t border-gray-200 space-y-2.5">
        <label className="flex items-center justify-between cursor-pointer font-bold text-gray-800">
          <span>On Sale / Markdowns</span>
          <input
            type="checkbox"
            checked={saleOnly}
            onChange={(e) => setSaleOnly(e.target.checked)}
            className="w-4 h-4 accent-gray-950"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer font-bold text-gray-800">
          <span>Ready to Ship (In Stock)</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-gray-950"
          />
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAll}
          className="w-full py-2.5 rounded-full border border-gray-300 text-gray-800 font-extrabold hover:border-gray-950 transition"
        >
          Reset Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div>
      {/* Curated Capsule Quick Bar + Sort Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gray-950 text-white text-xs font-extrabold"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
          </button>

          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700 mr-1">
            <Sparkles className="w-3.5 h-3.5" />
            Capsules:
          </span>
          {CAPSULES.map((cap) => {
            const active = selectedCollection === cap;
            return (
              <button
                key={cap}
                type="button"
                onClick={() => setSelectedCollection(active ? "" : cap)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  active
                    ? "bg-gray-950 text-white border-gray-950"
                    : "bg-stone-50 text-gray-800 border-stone-200 hover:border-gray-950"
                }`}
              >
                {cap}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-gray-500 font-semibold">
            {filtered.length} item{filtered.length === 1 ? "" : "s"}
          </span>
          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | "featured"
                  | "bestselling"
                  | "price-asc"
                  | "price-desc"
                  | "discount"
              )
            }
            className="px-3 py-1.5 rounded-full border border-gray-300 bg-white font-bold text-gray-900 focus:outline-none focus:border-gray-950"
          >
            <option value="featured">Sort: Curated</option>
            <option value="bestselling">Sort: Best Selling</option>
            <option value="discount">Sort: Biggest Savings %</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Sticky Independent Sidebar + Main Product Grid */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-36">
          <div className="max-h-[calc(100vh-10rem)] overflow-y-auto overscroll-contain custom-scrollbar bg-white border border-stone-200 rounded-2xl p-5 shadow-2xs">
            {filterSidebarContent}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-gray-300 rounded-3xl">
              <p className="text-gray-700 font-bold mb-2">
                No products match your selected filters.
              </p>
              <p className="text-xs text-gray-500 mb-4">
                Try clearing a size or price range filter to view more styles.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="bg-gray-950 hover:bg-rose-500 text-white text-xs font-extrabold px-6 py-2.5 rounded-full transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFilterOpen && (
        <div
          onClick={() => setMobileFilterOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs bg-white h-full p-5 overflow-y-auto flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-200">
                <h3 className="text-base font-black text-gray-950">
                  Filter & Refine
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 rounded-full hover:bg-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {filterSidebarContent}
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full bg-rose-500 text-white font-extrabold text-xs py-3 rounded-full"
            >
              Show {filtered.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
