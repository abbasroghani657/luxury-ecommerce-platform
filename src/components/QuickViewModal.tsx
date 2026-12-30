"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Star, ShoppingBag, Check, MapPin } from "lucide-react";
import { Product } from "@/types/store";
import { useCart } from "@/context/CartContext";
import { usePreferences } from "@/context/PreferencesContext";

export default function QuickViewModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const images =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.image];
  const [activeImg, setActiveImg] = useState(images[0]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    () => {
      const init: Record<string, string> = {};
      product.variants?.forEach((v) => {
        init[v.label] = v.options[0];
      });
      return init;
    }
  );

  const { addItem } = useCart();
  const { formatPrice } = usePreferences();

  const variantLabel = Object.entries(selectedOptions)
    .map(([k, v]) => `${k}: ${v}`)
    .join(" | ");

  const handleAdd = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      costPrice: product.costPrice,
      image: product.image,
      quantity: 1,
      variant: variantLabel || undefined,
    });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative animate-fade-in grid sm:grid-cols-2 gap-6 max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Media */}
        <div>
          <div className="aspect-square rounded-2xl bg-gray-50 border border-gray-200 overflow-hidden">
            <img
              src={activeImg}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 mt-2.5">
              {images.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImg(img)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 ${
                    activeImg === img ? "border-gray-950" : "border-gray-200"
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Summary */}
        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-rose-500">
              {product.category}
            </span>
            <h3 className="text-xl font-black text-gray-950 leading-tight">
              {product.title}
            </h3>

            <div className="flex items-center gap-2 text-xs">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold text-gray-900">{product.rating}</span>
              <span className="text-gray-400">
                ({product.reviewsCount} reviews)
              </span>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-black text-gray-950">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm text-gray-400 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              {product.description}
            </p>

            {product.materials && (
              <p className="text-[11px] text-gray-500 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <strong className="text-gray-800">Craftsmanship:</strong>{" "}
                {product.materials}
              </p>
            )}

            {product.warehouseHub && (
              <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {product.warehouseHub}
              </p>
            )}

            {/* Variants */}
            {product.variants?.map((v) => (
              <div key={v.label} className="pt-1">
                <p className="text-[11px] font-extrabold uppercase text-gray-700 mb-1">
                  {v.label}:{" "}
                  <span className="text-rose-600">
                    {selectedOptions[v.label]}
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {v.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setSelectedOptions((prev) => ({
                          ...prev,
                          [v.label]: opt,
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                        selectedOptions[v.label] === opt
                          ? "bg-gray-950 text-white border-gray-950"
                          : "bg-white text-gray-700 border-gray-200"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-gray-100">
            {product.inStock ? (
              <button
                type="button"
                onClick={handleAdd}
                className="w-full bg-gray-950 hover:bg-rose-500 text-white font-extrabold py-3 rounded-full text-xs flex items-center justify-center gap-2 transition"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Bag — {formatPrice(product.price)}
              </button>
            ) : (
              <p className="text-center text-xs font-bold text-amber-700 bg-amber-50 py-2.5 rounded-xl">
                Temporarily Sold Out — Join Waitlist on Product Page
              </p>
            )}

            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="block text-center text-xs font-bold text-gray-600 hover:text-gray-950 underline"
            >
              View Full Craftsmanship, Fit Meter & Reviews →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
