"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Star, Plus, Check, Heart, Eye } from "lucide-react";
import { Product } from "@/types/store";
import { useCart } from "@/context/CartContext";
import { usePreferences } from "@/context/PreferencesContext";
import { normalizeImageUrl } from "@/lib/image-url";
import QuickViewModal from "@/components/QuickViewModal";

const FALLBACK_IMG = "/images/products/watch-1.jpg";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { formatPrice, toggleWishlist, isWishlisted } = usePreferences();
  const [justAdded, setJustAdded] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  const primarySrc = normalizeImageUrl(product.image, FALLBACK_IMG);
  const secondarySrc = product.hoverImage
    ? normalizeImageUrl(product.hoverImage, "")
    : "";
  const hasDistinctHover = Boolean(secondarySrc && secondarySrc !== primarySrc);

  const [imgSrc, setImgSrc] = useState(primarySrc);
  const [hoverBroken, setHoverBroken] = useState(false);

  const saved = isWishlisted(product.id);

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product.inStock) return;
    const defaultVariant = product.variants
      ?.map((v) => `${v.label}: ${v.options[0]}`)
      .join(" | ");
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      costPrice: product.costPrice,
      image: imgSrc,
      quantity: 1,
      variant: defaultVariant,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <>
      <div className="group bg-white border border-stone-200/90 rounded-2xl overflow-hidden hover:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.28)] hover:border-stone-300 transition-all duration-300 flex flex-col relative h-full">
        {/* Top-Right Action Icons: Wishlist + Quick View */}
        <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product.id);
            }}
            aria-label="Save to wishlist"
            className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs border border-stone-200 flex items-center justify-center hover:scale-105 hover:border-gray-950 transition shadow-sm cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition ${
                saved ? "fill-gray-950 text-gray-950" : "text-gray-600"
              }`}
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setQuickOpen(true);
            }}
            aria-label="Quick view"
            className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs border border-stone-200 flex items-center justify-center hover:scale-105 hover:border-gray-950 transition shadow-sm sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
          >
            <Eye className="w-4 h-4 text-gray-700" />
          </button>
        </div>

        {/* Product Image + Smart Hover Swap */}
        <Link
          href={`/product/${product.slug}`}
          className="relative aspect-square bg-stone-50 overflow-hidden block"
        >
          <img
            src={imgSrc}
            alt={product.title}
            loading="lazy"
            onError={() => {
              if (hasDistinctHover && !hoverBroken && imgSrc !== secondarySrc) {
                setImgSrc(secondarySrc);
              } else if (imgSrc !== FALLBACK_IMG) {
                setImgSrc(FALLBACK_IMG);
              }
            }}
            className={`w-full h-full object-cover transition-all duration-500 ${
              hasDistinctHover && !hoverBroken
                ? "group-hover:opacity-0"
                : "group-hover:scale-105"
            }`}
          />
          {hasDistinctHover && !hoverBroken && (
            <img
              src={secondarySrc}
              alt={product.title}
              loading="lazy"
              onError={() => setHoverBroken(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            />
          )}

          {!product.inStock ? (
            <span className="absolute top-3 left-3 bg-stone-900 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full">
              WAITLIST
            </span>
          ) : discountPct > 0 ? (
            <span className="absolute top-3 left-3 bg-gray-950/90 backdrop-blur-xs text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full">
              −{discountPct}%
            </span>
          ) : product.badge ? (
            <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs border border-stone-200 text-gray-950 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-2xs">
              {product.badge}
            </span>
          ) : null}
        </Link>

        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] font-bold text-stone-400 mb-1 truncate">
              {product.subcategory || product.category}
            </p>
            <Link
              href={`/product/${product.slug}`}
              className="text-sm font-bold text-gray-950 hover:text-stone-600 line-clamp-2 transition leading-snug"
            >
              {product.title}
            </Link>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span className="text-xs font-bold text-gray-900">
                  {product.rating}
                </span>
                <span className="text-[11px] text-stone-400">
                  ({product.reviewsCount})
                </span>
              </div>

              {product.colorSwatches && product.colorSwatches.length > 0 && (
                <div className="flex items-center gap-1">
                  {product.colorSwatches.slice(0, 3).map((sw) => (
                    <span
                      key={sw.name}
                      title={sw.name}
                      style={{ backgroundColor: sw.hex }}
                      className="w-3 h-3 rounded-full border border-stone-300 shadow-2xs"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-3.5 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-[15px] font-black text-gray-950 tracking-tight">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-[11px] text-stone-400 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>
            {product.inStock ? (
              <button
                type="button"
                onClick={handleQuickAdd}
                className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                  justAdded
                    ? "bg-emerald-700 text-white"
                    : "bg-gray-950 text-white hover:bg-stone-800"
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Added
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </>
                )}
              </button>
            ) : (
              <Link
                href={`/product/${product.slug}`}
                className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-stone-100 text-gray-900 hover:bg-stone-200 transition"
              >
                Notify Me
              </Link>
            )}
          </div>
        </div>
      </div>

      {quickOpen && (
        <QuickViewModal
          product={{ ...product, image: imgSrc }}
          onClose={() => setQuickOpen(false)}
        />
      )}
    </>
  );
}
