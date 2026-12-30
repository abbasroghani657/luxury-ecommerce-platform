"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { Product } from "@/types/store";
import { useCart } from "@/context/CartContext";
import { usePreferences } from "@/context/PreferencesContext";

const EDITORIAL_LABELS = [
  { tag: "01 / Edit", title: "Daily Commuter" },
  { tag: "02 / Edit", title: "Signature Finish" },
  { tag: "03 / Edit", title: "Built for Comfort" },
  { tag: "04 / Edit", title: "Evening Pairing" },
];

export default function LookbookReels({ products }: { products: Product[] }) {
  const { addItem } = useCart();
  const { formatPrice } = usePreferences();

  const picks = products.slice(0, 4);
  if (picks.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      <div className="flex items-end justify-between mb-7">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700 mb-1">
            Curated Styling
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight">
            Shop The Lookbook
          </h2>
        </div>
        <Link
          href="/shop"
          className="text-xs sm:text-sm font-bold text-gray-900 hover:text-stone-600 inline-flex items-center gap-1 transition"
        >
          View All <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {picks.map((p, idx) => {
          const meta = EDITORIAL_LABELS[idx % EDITORIAL_LABELS.length];
          return (
            <div
              key={p.id}
              className="group relative aspect-[9/13] rounded-3xl overflow-hidden bg-stone-900 border border-stone-200 shadow-xs"
            >
              <Link href={`/product/${p.slug}`} className="block w-full h-full">
                <img
                  src={p.hoverImage || p.image}
                  alt={p.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = p.image || "/images/products/watch-1.jpg";
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              </Link>

              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-white text-[10px] font-bold tracking-wider uppercase pointer-events-none">
                {meta.tag} · {meta.title}
              </div>

              <div className="absolute bottom-3 inset-x-3 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 flex items-center gap-2.5 shadow-lg border border-white/60">
                <Link href={`/product/${p.slug}`} className="shrink-0">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="w-10 h-10 rounded-xl object-cover border border-stone-200"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/product/${p.slug}`}
                    className="text-[11px] font-extrabold text-gray-950 hover:text-stone-600 line-clamp-1 transition"
                  >
                    {p.title}
                  </Link>
                  <p className="text-xs font-black text-gray-900">
                    {formatPrice(p.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      productId: p.id,
                      slug: p.slug,
                      title: p.title,
                      price: p.price,
                      costPrice: p.costPrice,
                      image: p.image,
                      quantity: 1,
                    })
                  }
                  aria-label={`Quick add ${p.title}`}
                  className="w-8 h-8 rounded-full bg-gray-950 hover:bg-stone-800 text-white flex items-center justify-center shrink-0 transition cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
