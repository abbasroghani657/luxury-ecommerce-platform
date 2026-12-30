"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { getBundleUnitPrice, useCart } from "@/context/CartContext";
import { usePreferences } from "@/context/PreferencesContext";
import { STORE_CONFIG } from "@/lib/store-config";
import { Product } from "@/types/store";

export default function CartDrawer() {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    addItem,
    updateQuantity,
    removeItem,
    undoRemove,
    lastRemoved,
    shippingProtection,
    setShippingProtection,
    subtotal,
    bundleSavings,
  } = useCart();

  const { formatPrice, settings } = usePreferences();
  const [catalog, setCatalog] = useState<Product[]>([]);

  useEffect(() => {
    if (!isCartOpen || catalog.length > 0) return;
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setCatalog(d.products || []))
      .catch(() => {});
  }, [isCartOpen, catalog.length]);

  if (!isCartOpen) return null;

  // 2-Tier Milestone Bar synced with live Admin settings
  const freeShipThresh = settings.freeShippingThreshold ?? STORE_CONFIG.freeShippingThreshold;
  const vipThresh = settings.vipDiscountThreshold ?? STORE_CONFIG.vipDiscountThreshold;
  const vipRate = settings.vipAutoDiscountRate ?? STORE_CONFIG.vipAutoDiscountRate;
  const freeShipLeft = Math.max(0, freeShipThresh - subtotal);
  const vipLeft = Math.max(0, vipThresh - subtotal);
  const progress = Math.min(100, (subtotal / Math.max(1, vipThresh)) * 100);

  const vipSavings =
    subtotal >= vipThresh ? Number((subtotal * vipRate).toFixed(2)) : 0;

  const upsellCandidate = catalog.find(
    (p) => !items.some((it) => it.productId === p.id)
  );

  const estimatedTotal =
    subtotal -
    vipSavings +
    (shippingProtection ? STORE_CONFIG.shippingProtectionFee : 0);

  return (
    <div
      onClick={() => setIsCartOpen(false)}
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
      >
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-gray-950" />
            <h2 className="text-base font-black text-gray-950">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2-Tier Milestone Progress Bar */}
        <div className="px-5 py-3 bg-gray-950 text-white">
          <p className="text-xs font-medium mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            {freeShipLeft > 0 ? (
              <span>
                Add <strong>{formatPrice(freeShipLeft)}</strong> more for{" "}
                <strong className="text-amber-300">FREE Express Shipping</strong>
              </span>
            ) : vipLeft > 0 ? (
              <span>
                Free Shipping Unlocked! Add{" "}
                <strong>{formatPrice(vipLeft)}</strong> for{" "}
                <strong className="text-emerald-400">Extra 10% VIP OFF</strong>
              </span>
            ) : (
              <span className="text-emerald-400 font-bold">
                🎉 Free Shipping + Extra 10% VIP Reward Unlocked!
              </span>
            )}
          </p>
          <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-300 to-emerald-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Undo Banner */}
        {lastRemoved && (
          <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-200 flex items-center justify-between text-xs text-amber-900">
            <span className="truncate pr-2">
              Removed <strong>{lastRemoved.title}</strong>
            </span>
            <button
              type="button"
              onClick={undoRemove}
              className="font-extrabold inline-flex items-center gap-1 text-gray-900 hover:text-rose-600 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Undo
            </button>
          </div>
        )}

        {/* Line Items + 1-Tap Upsell */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-700 font-bold mb-4">Your bag is empty</p>
              <Link
                href="/shop"
                onClick={() => setIsCartOpen(false)}
                className="inline-block bg-gray-950 text-white text-xs font-extrabold px-6 py-3 rounded-full hover:bg-rose-500 transition"
              >
                Explore Best Sellers
              </Link>
            </div>
          ) : (
            <>
              {items.map((item) => {
                const effectiveUnit = getBundleUnitPrice(
                  item.price,
                  item.quantity
                );
                return (
                  <div
                    key={`${item.productId}-${item.variant || "default"}`}
                    className="flex gap-3 border-b border-gray-100 pb-4"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.src = "/images/products/watch-1.jpg";
                      }}
                      className="w-20 h-20 object-cover rounded-xl border border-gray-200 bg-stone-50"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-bold text-gray-950 hover:text-rose-500 line-clamp-1"
                      >
                        {item.title}
                      </Link>
                      {item.variant && (
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          {item.variant}
                        </p>
                      )}
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-sm font-black text-gray-950">
                          {formatPrice(effectiveUnit * item.quantity)}
                        </span>
                        {item.quantity >= 2 && (
                          <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            {item.quantity >= 3 ? "25% Bundle" : "15% Bundle"}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-gray-200 rounded-full">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity - 1,
                                item.variant
                              )
                            }
                            className="p-1.5 text-gray-600 hover:text-gray-900"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-extrabold text-gray-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity + 1,
                                item.variant
                              )
                            }
                            className="p-1.5 text-gray-600 hover:text-gray-900"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {item.quantity === 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, 2, item.variant)
                            }
                            className="text-[11px] font-bold text-rose-600 hover:underline"
                          >
                            +1 for 15% OFF
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            removeItem(item.productId, item.variant)
                          }
                          className="text-gray-400 hover:text-red-500 p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Contextual 1-Tap Upsell */}
              {upsellCandidate && (
                <div className="p-3.5 rounded-2xl bg-rose-50/50 border border-rose-200/80">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600 mb-2">
                    Frequently Bought Together
                  </p>
                  <div className="flex items-center gap-3">
                    <img
                      src={upsellCandidate.image}
                      alt={upsellCandidate.title}
                      className="w-12 h-12 rounded-xl object-cover border border-gray-200 bg-white"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {upsellCandidate.title}
                      </p>
                      <p className="text-xs font-extrabold text-gray-950">
                        {formatPrice(upsellCandidate.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        addItem(
                          {
                            productId: upsellCandidate.id,
                            slug: upsellCandidate.slug,
                            title: upsellCandidate.title,
                            price: upsellCandidate.price,
                            costPrice: upsellCandidate.costPrice,
                            image: upsellCandidate.image,
                            quantity: 1,
                          },
                          false
                        )
                      }
                      className="px-3 py-1.5 rounded-full bg-gray-950 hover:bg-rose-500 text-white text-xs font-bold transition shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Footer */}
        {items.length > 0 && (
          <div className="p-5 border-t border-gray-200 bg-gray-50 space-y-3">
            {/* Optional Unchecked Shipping Protection Toggle */}
            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-gray-200 cursor-pointer text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-gray-900">
                    Package Protection ({formatPrice(STORE_CONFIG.shippingProtectionFee)})
                  </p>
                  <p className="text-[10px] text-gray-500">
                    Covers loss, theft, or transit damage
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={shippingProtection}
                onChange={(e) => setShippingProtection(e.target.checked)}
                className="w-4 h-4 accent-rose-500"
              />
            </label>

            {(bundleSavings > 0 || vipSavings > 0) && (
              <div className="flex items-center justify-between text-xs font-bold text-emerald-700">
                <span>Instant Bundle & VIP Savings</span>
                <span>−{formatPrice(bundleSavings + vipSavings)}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-base font-black text-gray-950">
              <span>Estimated Total</span>
              <span>{formatPrice(estimatedTotal)}</span>
            </div>

            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="w-full bg-gray-950 hover:bg-stone-800 text-white font-extrabold py-3.5 rounded-full flex items-center justify-center gap-2 transition shadow-sm"
            >
              Secure Express Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
