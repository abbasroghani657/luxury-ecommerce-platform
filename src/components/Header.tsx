"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  PackageCheck,
  Sparkles,
  ChevronDown,
  Flame,
  ArrowRight,
  User,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { usePreferences } from "@/context/PreferencesContext";
import { STORE_CONFIG } from "@/lib/store-config";
import { DEPARTMENTS, DepartmentConfig } from "@/lib/categories";
import { Product } from "@/types/store";

export default function Header() {
  const { totalItems, setIsCartOpen } = useCart();
  const { formatPrice, wishlist, settings } = usePreferences();
  const [searchQuery, setSearchQuery] = useState("");
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeMega, setActiveMega] = useState<DepartmentConfig | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileOpenDept, setMobileOpenDept] = useState<string | null>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setCatalog(d.products || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const suggestions =
    searchQuery.trim().length > 0
      ? catalog
          .filter(
            (p) =>
              p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
              (p.subcategory || "")
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
          )
          .slice(0, 5)
      : [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchFocused(false);
    setMobileMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header
      onMouseLeave={() => setActiveMega(null)}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200"
    >
      {/* Top VIP Bar */}
      <div className="bg-gray-950 text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-medium truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              FREE EXPRESS SHIPPING OVER{" "}
              {formatPrice(settings.freeShippingThreshold)} •{" "}
              <span className="text-amber-300 font-bold">BUY 2 SAVE 15%</span>
            </span>
          </p>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/track-order"
              className="hidden sm:inline-flex items-center gap-1 text-gray-300 hover:text-white transition"
            >
              <PackageCheck className="w-3.5 h-3.5" />
              Track Order
            </Link>
          </div>
        </div>
      </div>

      {/* Main Brand + Search + Icons Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
          <Link
            href="/"
            className="text-2xl font-black tracking-tight text-gray-950 uppercase"
          >
            {settings.storeName}
            <span className="text-amber-500">.</span>
          </Link>
        </div>

        {/* Predictive Search Bar */}
        <div
          ref={searchBoxRef}
          className="hidden md:block flex-1 max-w-lg relative"
        >
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search bombers, chronographs, CloudKnit runners..."
              className="w-full pl-4 pr-10 py-2 text-sm bg-gray-50 border border-gray-200 rounded-full focus:bg-white focus:outline-none focus:border-gray-900 text-gray-900 transition"
            />
            <button
              type="submit"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-rose-500"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden z-50">
              {suggestions.length === 0 ? (
                <p className="p-4 text-xs text-gray-500 text-center">
                  No instant matches for &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                <div>
                  {suggestions.map((item) => (
                    <Link
                      key={item.id}
                      href={`/product/${item.slug}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 border-b border-gray-100 last:border-none transition"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-10 h-10 rounded-lg object-cover border border-gray-200"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {item.subcategory || item.category}
                        </p>
                      </div>
                      <span className="text-xs font-extrabold text-rose-600">
                        {formatPrice(item.price)}
                      </span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="w-full py-2.5 text-xs font-bold text-gray-900 bg-gray-50 hover:bg-gray-100"
                  >
                    View all results →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Icons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/account"
            className="relative p-2 rounded-full text-gray-800 hover:bg-gray-100 transition"
            aria-label="Customer Account"
            title="My Orders & Account"
          >
            <User className="w-5 h-5" />
          </Link>

          <Link
            href="/wishlist"
            className="relative p-2 rounded-full text-gray-800 hover:bg-gray-100 transition"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-gray-900 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 rounded-full text-gray-900 hover:bg-gray-100 transition"
            aria-label="Open cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Department Mega-Menu Strip */}
      <div className="hidden lg:block border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-7 h-11 text-xs font-extrabold uppercase tracking-wider text-gray-700">
          <Link
            href="/shop"
            onMouseEnter={() => setActiveMega(null)}
            className="hover:text-rose-500 transition py-3"
          >
            Shop All
          </Link>

          {DEPARTMENTS.map((dept) => (
            <Link
              key={dept.slug}
              href={`/category/${dept.slug}`}
              onMouseEnter={() => setActiveMega(dept)}
              className={`flex items-center gap-1 py-3 border-b-2 transition ${
                activeMega?.slug === dept.slug
                  ? "border-rose-500 text-rose-600"
                  : "border-transparent hover:text-gray-950"
              }`}
            >
              <span>{dept.shortLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </Link>
          ))}

          <Link
            href="/shop?collection=Under%20%2440%20Essentials"
            onMouseEnter={() => setActiveMega(null)}
            className="hover:text-rose-500 transition py-3"
          >
            Under $40
          </Link>

          <Link
            href="/shop?sale=1"
            onMouseEnter={() => setActiveMega(null)}
            className="text-rose-600 hover:text-rose-700 flex items-center gap-1 py-3"
          >
            <Flame className="w-3.5 h-3.5 fill-rose-500" />
            Sale
          </Link>
        </div>
      </div>

      {/* Mega-Menu Dropdown Panel */}
      {activeMega && (
        <div
          onMouseEnter={() => setActiveMega(activeMega)}
          onMouseLeave={() => setActiveMega(null)}
          className="hidden lg:block absolute left-0 right-0 bg-white border-b border-gray-200 shadow-2xl z-50 animate-fade-in"
        >
          <div className="max-w-6xl mx-auto px-8 py-7 grid grid-cols-12 gap-8">
            {/* Column 1: Subcategories */}
            <div className="col-span-4 space-y-3">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-rose-500">
                {activeMega.name}
              </p>
              <ul className="space-y-2.5 text-sm font-bold text-gray-800">
                {activeMega.subcategories.map((sub) => (
                  <li key={sub}>
                    <Link
                      href={`/category/${activeMega.slug}?sub=${encodeURIComponent(
                        sub
                      )}`}
                      onClick={() => setActiveMega(null)}
                      className="hover:text-rose-500 flex items-center justify-between group"
                    >
                      <span>{sub}</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition text-rose-500" />
                    </Link>
                  </li>
                ))}
                <li className="pt-2 border-t border-gray-100">
                  <Link
                    href={`/category/${activeMega.slug}`}
                    onClick={() => setActiveMega(null)}
                    className="text-xs font-extrabold text-gray-950 hover:text-rose-500"
                  >
                    Shop All {activeMega.name} →
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 2: Curated Edits */}
            <div className="col-span-3 space-y-3 border-l border-gray-100 pl-6">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-gray-400">
                Curated Capsules
              </p>
              <ul className="space-y-2 text-xs font-bold text-gray-700">
                {[
                  "The Commuter Edit",
                  "Gift-Ready Luxury",
                  "Under $40 Essentials",
                  "All-Weather Capsule",
                ].map((cap) => (
                  <li key={cap}>
                    <Link
                      href={`/shop?collection=${encodeURIComponent(cap)}`}
                      onClick={() => setActiveMega(null)}
                      className="hover:text-rose-500"
                    >
                      {cap}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Visual Feature Card */}
            <div className="col-span-5">
              <Link
                href={`/category/${activeMega.slug}`}
                onClick={() => setActiveMega(null)}
                className="group flex items-center gap-4 bg-gray-50 border border-gray-200 rounded-2xl p-4 hover:border-gray-900 transition"
              >
                <img
                  src={activeMega.featuredImage}
                  alt={activeMega.name}
                  className="w-24 h-24 rounded-xl object-cover border border-gray-200 bg-white shrink-0 group-hover:scale-105 transition"
                />
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-500">
                    Featured Department
                  </span>
                  <h4 className="text-sm font-black text-gray-950 leading-snug mt-0.5">
                    {activeMega.headline}
                  </h4>
                  <p className="text-xs font-bold text-gray-600 mt-1.5 group-hover:text-rose-600">
                    Explore Collection →
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Expandable Category Tree Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products & categories..."
              className="w-full pl-3.5 pr-9 py-2 text-sm border border-gray-300 rounded-full text-gray-800"
            />
            <button
              type="submit"
              className="absolute right-3 top-2.5 text-gray-500"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {searchQuery.trim().length > 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden divide-y divide-gray-200">
              {suggestions.length === 0 ? (
                <p className="px-3.5 py-3 text-xs text-gray-500">
                  No instant matches for &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                suggestions.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${p.slug}`}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex items-center gap-3 p-2.5 hover:bg-white transition"
                  >
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {p.title}
                      </p>
                      <p className="text-xs font-black text-rose-600">
                        {formatPrice(p.price)}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}

          <div className="divide-y divide-gray-100 text-sm font-bold text-gray-900">
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5"
            >
              Shop All Products
            </Link>

            {DEPARTMENTS.map((dept) => {
              const open = mobileOpenDept === dept.slug;
              return (
                <div key={dept.slug} className="py-2">
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/category/${dept.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-1 hover:text-rose-500"
                    >
                      {dept.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setMobileOpenDept(open ? null : dept.slug)
                      }
                      className="p-1.5 text-gray-500"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                  {open && (
                    <div className="pl-3 mt-1.5 space-y-1.5 text-xs font-semibold text-gray-600">
                      {dept.subcategories.map((sub) => (
                        <Link
                          key={sub}
                          href={`/category/${dept.slug}?sub=${encodeURIComponent(
                            sub
                          )}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-1 hover:text-rose-500"
                        >
                          • {sub}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              href="/shop?sale=1"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-rose-600"
            >
              Sale & Bundles
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-gray-900"
            >
              My Account &amp; Orders
            </Link>
            <Link
              href="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-gray-700"
            >
              Track Order
            </Link>
            <Link
              href="/faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-gray-700"
            >
              Help &amp; FAQ
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
