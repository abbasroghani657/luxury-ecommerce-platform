"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Check, ShoppingBag } from "lucide-react";
import { Product } from "@/types/store";
import { useCart } from "@/context/CartContext";
import { usePreferences } from "@/context/PreferencesContext";

export default function CompleteTheLook({
  mainProduct,
  pairedProducts,
}: {
  mainProduct: Product;
  pairedProducts: Product[];
}) {
  const allLookItems = [mainProduct, ...pairedProducts].filter((p) => p.inStock);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    allLookItems.map((p) => p.id)
  );

  const { addItem } = useCart();
  const { formatPrice } = usePreferences();

  if (pairedProducts.length === 0 || allLookItems.length < 2) return null;

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const chosen = allLookItems.filter((p) => selectedIds.includes(p.id));
  const rawSetTotal = chosen.reduce((s, p) => s + p.price, 0);
  const qualifiesForSetDiscount = chosen.length >= 2;
  const setDiscountRate = qualifiesForSetDiscount ? 0.2 : 0;
  const finalSetTotal = Number(
    (rawSetTotal * (1 - setDiscountRate)).toFixed(2)
  );

  const handleAddEntireLook = () => {
    chosen.forEach((p, idx) => {
      const unitAfterSet = Number((p.price * (1 - setDiscountRate)).toFixed(2));
      const defaultVar = p.variants
        ?.map((v) => `${v.label}: ${v.options[0]}`)
        .join(" | ");
      addItem(
        {
          productId: p.id,
          slug: p.slug,
          title: qualifiesForSetDiscount ? `${p.title} (Stylist Set -20%)` : p.title,
          price: unitAfterSet,
          costPrice: p.costPrice,
          image: p.image,
          quantity: 1,
          variant: defaultVar,
        },
        idx === chosen.length - 1
      );
    });
  };

  return (
    <section className="mt-14 bg-gray-50 border border-gray-200 rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-rose-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Stylist Curated Pairing
          </p>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 mt-0.5">
            Complete The Look & Save 20%
          </h2>
        </div>
        {qualifiesForSetDiscount && (
          <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full">
            20% Set Savings Unlocked
          </span>
        )}
      </div>

      <div className="grid lg:grid-cols-4 gap-5 items-center">
        <div className="lg:col-span-3 grid sm:grid-cols-3 gap-4">
          {allLookItems.map((item, idx) => {
            const checked = selectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                onClick={() => toggleId(item.id)}
                className={`cursor-pointer bg-white rounded-2xl p-4 border-2 transition relative ${
                  checked
                    ? "border-gray-950 shadow-xs"
                    : "border-gray-200 opacity-65"
                }`}
              >
                <span
                  className={`absolute top-3 right-3 w-5 h-5 rounded-md flex items-center justify-center border ${
                    checked
                      ? "bg-gray-950 border-gray-950 text-white"
                      : "border-gray-300 bg-white"
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5" />}
                </span>

                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full aspect-square object-cover rounded-xl bg-gray-50 mb-3"
                />
                <p className="text-[10px] font-extrabold uppercase text-rose-500">
                  {idx === 0 ? "This Item" : "Pairs With"}
                </p>
                <Link
                  href={`/product/${item.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs font-bold text-gray-900 hover:text-rose-500 line-clamp-1"
                >
                  {item.title}
                </Link>
                <p className="text-sm font-black text-gray-950 mt-1">
                  {formatPrice(item.price)}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bundle Summary CTA */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3 text-center">
          <p className="text-xs font-bold text-gray-500">
            {chosen.length} Curated Item{chosen.length === 1 ? "" : "s"} Selected
          </p>
          <div>
            <p className="text-2xl font-black text-gray-950">
              {formatPrice(finalSetTotal)}
            </p>
            {qualifiesForSetDiscount && (
              <p className="text-xs text-gray-400 line-through">
                {formatPrice(rawSetTotal)}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={chosen.length === 0}
            onClick={handleAddEntireLook}
            className="w-full bg-gray-950 hover:bg-rose-500 disabled:opacity-40 text-white font-extrabold text-xs py-3.5 px-4 rounded-full flex items-center justify-center gap-2 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            Add Entire Look
          </button>
        </div>
      </div>
    </section>
  );
}
