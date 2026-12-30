"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Star,
  Check,
  Truck,
  ShieldCheck,
  Zap,
  ShoppingBag,
  Heart,
  ZoomIn,
  ChevronDown,
  Package,
  Ruler,
  MapPin,
  Bell,
} from "lucide-react";
import { Product } from "@/types/store";
import { getBundleUnitPrice, useCart } from "@/context/CartContext";
import { usePreferences } from "@/context/PreferencesContext";
import SizeFinderModal from "@/components/SizeFinderModal";
import { recordRecentlyViewed } from "@/components/RecentlyViewed";
import { trackPixelEvent } from "@/components/AttributionAndPixels";

const FAQS = [
  {
    q: "How fast will my order arrive?",
    a: "All orders are multi-point quality-inspected and dispatched within 24–48 hours from our nearest partner fulfillment hub. Tracked express delivery takes 5–9 business days across the USA (USPS/UPS), UK (Royal Mail), Australia (AusPost), and Canada (Canada Post).",
  },
  {
    q: "What payment options do you accept?",
    a: "We accept instant buyer-protected direct payments via PayPal, Pay Later, Visa, Mastercard, American Express, and Stripe wallets (Apple Pay / Google Pay / Klarna).",
  },
  {
    q: "How does the 30-Day Money-Back Guarantee work?",
    a: "Try your item risk-free for 30 days. If the fit isn't spot-on or it doesn't meet expectations, message our 24/7 support team for a free size exchange or full refund.",
  },
];

function formatFutureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const images =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.image];
  const [activeImage, setActiveImage] = useState(images[0]);
  const [bundleQty, setBundleQty] = useState<1 | 2 | 3>(1);
  const [specTab, setSpecTab] = useState<"materials" | "box" | "shipping">(
    "materials"
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [sizeModalVariant, setSizeModalVariant] = useState<{
    label: string;
    options: string[];
  } | null>(null);

  // Restock Waitlist & Hover Lens Zoom
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistDone, setWaitlistDone] = useState(false);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    () => {
      const initial: Record<string, string> = {};
      product.variants?.forEach((v) => {
        initial[v.label] = v.options[0];
      });
      return initial;
    }
  );

  const { addItem, setIsCartOpen } = useCart();
  const { formatPrice, toggleWishlist, isWishlisted } = usePreferences();
  const router = useRouter();

  useEffect(() => {
    recordRecentlyViewed(product.id);
    trackPixelEvent("ViewContent", {
      content_ids: [product.id],
      content_name: product.title,
      value: product.price,
      currency: "USD",
    });

    const onScroll = () => {
      setShowStickyBar(window.scrollY > 560);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [product.id]);

  const variantLabel = Object.entries(selectedOptions)
    .map(([k, v]) => `${k}: ${v}`)
    .join(" | ");

  const activeUnitPrice = getBundleUnitPrice(product.price, bundleQty);
  const bundleTotal = activeUnitPrice * bundleQty;
  const saved = isWishlisted(product.id);

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      costPrice: product.costPrice,
      image: product.image,
      quantity: bundleQty,
      variant: variantLabel || undefined,
    });
  };

  const handleBuyNow = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        title: product.title,
        price: product.price,
        costPrice: product.costPrice,
        image: product.image,
        quantity: bundleQty,
        variant: variantLabel || undefined,
      },
      false
    );
    setIsCartOpen(false);
    router.push("/checkout");
  };

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail.includes("@")) return;
    await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        productTitle: product.title,
        email: waitlistEmail,
        variant: variantLabel || undefined,
      }),
    });
    setWaitlistDone(true);
  };

  return (
    <>
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Media Gallery */}
        <div>
          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin({ x, y });
              setIsZooming(true);
            }}
            onMouseLeave={() => setIsZooming(false)}
            className="aspect-square bg-gray-50 border border-gray-200 rounded-3xl overflow-hidden flex items-center justify-center relative group cursor-zoom-in"
          >
              <img
                src={activeImage}
                alt={product.title}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.endsWith("/images/products/watch-1.jpg")) {
                    target.src = "/images/products/watch-1.jpg";
                  }
                }}
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: isZooming ? "scale(1.85)" : "scale(1)",
                }}
                className="w-full h-full object-cover transition-transform duration-150 ease-out"
              />
            <span className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-4 right-4 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-gray-200 text-[11px] font-semibold text-gray-700 shadow-sm pointer-events-none opacity-80 group-hover:opacity-0 transition-opacity">
              <ZoomIn className="w-3.5 h-3.5 text-gray-500" /> Hover to zoom
            </span>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center shadow-sm hover:scale-105 transition"
            >
              <Heart
                className={`w-5 h-5 ${
                  saved ? "fill-rose-500 text-rose-500" : "text-gray-700"
                }`}
              />
            </button>
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 mt-3">
              {images.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition ${
                    activeImage === img
                      ? "border-gray-950"
                      : "border-gray-200 opacity-75 hover:opacity-100"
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

          {product.modelInfo && (
            <p className="mt-3 text-xs text-gray-500 italic bg-gray-50 px-3.5 py-2 rounded-xl border border-gray-100">
              Studio Note: {product.modelInfo}
            </p>
          )}
        </div>

        {/* Right Column: Heritage Brand Buy Box */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-rose-500">
              {product.category}
            </span>
            {product.inStock ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                In Stock • Dispatches in 24h
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full">
                Restocking Soon • Join Priority List
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 mt-1.5 leading-tight">
            {product.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs">
            <a href="#reviews" className="flex items-center gap-1 hover:underline">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-extrabold text-gray-900">
                {product.rating}
              </span>
              <span className="text-gray-500">
                ({product.reviewsCount} verified reviews)
              </span>
            </a>
          </div>

          {/* Price Display */}
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-black text-gray-950">
              {formatPrice(activeUnitPrice)}
            </span>
            <span className="text-xs text-gray-500 font-medium">each</span>
            {product.compareAtPrice && (
              <span className="text-base text-gray-400 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="text-gray-600 text-sm leading-relaxed mt-3">
            {product.description}
          </p>

          {/* Regional Warehouse Dispatch Pill */}
          {product.warehouseHub && (
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-gray-800 bg-gray-100 px-3 py-1.5 rounded-full">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>{product.warehouseHub}</span>
            </div>
          )}

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-5 space-y-3">
              {product.variants.map((v) => (
                <div key={v.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="text-xs font-extrabold uppercase text-gray-700">
                      {v.label}:{" "}
                      <span className="text-rose-600">
                        {selectedOptions[v.label]}
                      </span>
                    </p>
                    {v.label.toLowerCase().includes("size") &&
                      v.options.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setSizeModalVariant(v)}
                          className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1"
                        >
                          <Ruler className="w-3.5 h-3.5" />
                          Find My Fit (96% Match)
                        </button>
                      )}
                  </div>
                  <div className="flex flex-wrap gap-2">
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
                        className={`px-4 py-2 text-xs font-bold rounded-xl border transition ${
                          selectedOptions[v.label] === opt
                            ? "bg-gray-950 text-white border-gray-950"
                            : "bg-white text-gray-800 border-gray-200 hover:border-gray-400"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {product.inStock ? (
            <>
              {/* Tiered Volume Bundle Selector */}
              <div className="mt-6 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-gray-800">
                  Bundle & Save Automatically
                </p>
                {(
                  [
                    {
                      qty: 1 as const,
                      title: "Single (1x)",
                      sub: "Standard price",
                      tag: null,
                    },
                    {
                      qty: 2 as const,
                      title: "Duo Bundle (2x)",
                      sub: "Save 15% instantly",
                      tag: "MOST POPULAR",
                    },
                    {
                      qty: 3 as const,
                      title: "VIP Pack (3x)",
                      sub: "Save 25% + Free Shipping",
                      tag: "BEST VALUE",
                    },
                  ] as const
                ).map((tier) => {
                  const unit = getBundleUnitPrice(product.price, tier.qty);
                  const total = unit * tier.qty;
                  const active = bundleQty === tier.qty;
                  return (
                    <button
                      key={tier.qty}
                      type="button"
                      onClick={() => setBundleQty(tier.qty)}
                      className={`w-full p-3.5 rounded-2xl border-2 flex items-center justify-between text-left transition relative ${
                        active
                          ? "border-rose-500 bg-rose-50/40"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            active ? "border-rose-500" : "border-gray-300"
                          }`}
                        >
                          {active && (
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                          )}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-gray-950">
                              {tier.title}
                            </span>
                            {tier.tag && (
                              <span className="bg-gray-950 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                                {tier.tag}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-emerald-700 font-semibold">
                            {tier.sub}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-gray-950">
                          {formatPrice(total)}
                        </p>
                        {tier.qty > 1 && (
                          <p className="text-[11px] text-gray-400 line-through">
                            {formatPrice(product.price * tier.qty)}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Primary CTAs */}
              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full bg-gray-950 hover:bg-gray-800 text-white font-extrabold py-3.5 px-6 rounded-full flex items-center justify-center gap-2 transition"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag — {formatPrice(bundleTotal)}
                </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="w-full bg-white hover:bg-stone-100 text-gray-950 border border-gray-950 font-extrabold py-3.5 px-6 rounded-full flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Zap className="w-4 h-4 text-amber-600" />
                    Express Buy Now (PayPal &amp; Card)
                  </button>
              </div>
            </>
          ) : (
            /* Restock Waitlist Capture */
            <div className="mt-6 p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-gray-950">
                <Bell className="w-4 h-4 text-amber-600" />
                <span>Sold Out — Get Priority Restock Access</span>
              </div>
              {waitlistDone ? (
                <p className="text-xs font-bold text-emerald-700">
                  ✓ You&apos;re on the list! We&apos;ll email you the moment this item restocks (plus a 10% priority code).
                </p>
              ) : (
                <form onSubmit={handleJoinWaitlist} className="flex gap-2">
                  <input
                    required
                    type="email"
                    value={waitlistEmail}
                    onChange={(e) => setWaitlistEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 px-3.5 py-2.5 text-xs bg-white border border-gray-300 rounded-full"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-gray-950 hover:bg-rose-500 text-white text-xs font-extrabold transition"
                  >
                    Notify Me
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Estimated Delivery Timeline */}
          <div className="mt-5 p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 text-xs text-gray-700">
            <div className="flex items-center gap-2 font-bold text-gray-900">
              <Package className="w-4 h-4 text-rose-500 shrink-0" />
              <span>
                Estimated arrival:{" "}
                <span className="text-emerald-700">
                  {formatFutureDate(5)} – {formatFutureDate(9)}
                </span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-gray-600 pt-1">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-gray-800" /> USPS / Royal Mail / AusPost
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-gray-800" /> 30-Day
                Risk-Free Guarantee
              </span>
            </div>
          </div>

          {/* Heritage Craftsmanship Spec Tabs */}
          <div className="mt-6 border border-gray-200 rounded-2xl overflow-hidden">
            <div className="grid grid-cols-3 bg-gray-50 border-b border-gray-200 text-xs font-extrabold">
              {[
                { key: "materials" as const, label: "Craftsmanship" },
                { key: "box" as const, label: "In The Box" },
                { key: "shipping" as const, label: "Care & Origin" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setSpecTab(t.key)}
                  className={`py-3 px-2 transition ${
                    specTab === t.key
                      ? "bg-white text-gray-950 border-b-2 border-rose-500"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-4 text-xs text-gray-700 space-y-2 leading-relaxed bg-white">
              {specTab === "materials" && (
                <>
                  {product.materials && (
                    <p className="font-semibold text-gray-900 mb-2">
                      {product.materials}
                    </p>
                  )}
                  <ul className="space-y-1.5">
                    {product.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {specTab === "box" && (
                <ul className="space-y-1.5">
                  {(
                    product.whatsInTheBox || [
                      `1x ${product.title}`,
                      "Protective Branded Packaging",
                    ]
                  ).map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {specTab === "shipping" && (
                <div className="space-y-2">
                  <p>
                    <strong>Care Guide:</strong>{" "}
                    {product.careInstructions ||
                      "Wipe gently with a soft dry cloth."}
                  </p>
                  <p>
                    <strong>Fulfillment:</strong>{" "}
                    {product.warehouseHub || "US / UK / AU Express Hub"} — full
                    door-to-door tracking number emailed within 24–48h.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Interactive FAQs */}
          <div className="mt-5 divide-y divide-gray-200 border-t border-gray-200">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left text-sm font-bold text-gray-900"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="text-xs text-gray-600 leading-relaxed mt-2">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {sizeModalVariant && (
        <SizeFinderModal
          options={sizeModalVariant.options}
          onSelectSize={(picked) =>
            setSelectedOptions((prev) => ({
              ...prev,
              [sizeModalVariant.label]: picked,
            }))
          }
          onClose={() => setSizeModalVariant(null)}
        />
      )}

      {/* Sticky Bottom Add-to-Cart Bar */}
      {showStickyBar && product.inStock && (
        <div className="fixed bottom-14 md:bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 py-3 px-4 shadow-2xl animate-fade-in">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={product.image}
                alt={product.title}
                className="w-11 h-11 rounded-xl object-cover border border-gray-200 hidden sm:block"
              />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold text-gray-950 truncate">
                  {product.title} ({bundleQty}x)
                </p>
                <p className="text-xs font-bold text-rose-600">
                  {formatPrice(bundleTotal)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleAddToCart}
                className="bg-gray-950 hover:bg-rose-500 text-white text-xs font-extrabold px-5 py-2.5 rounded-full transition"
              >
                Add to Bag
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="hidden sm:inline-flex bg-rose-500 hover:bg-rose-600 text-white text-xs font-extrabold px-5 py-2.5 rounded-full transition"
              >
                Express Buy
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
