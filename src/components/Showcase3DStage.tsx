"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Rotate3d, ZoomIn, Sparkles, ArrowRight, ShieldCheck } from "lucide-react";
import { Product } from "@/types/store";
import { usePreferences } from "@/context/PreferencesContext";
import { useCart } from "@/context/CartContext";

const ANGLES = [
  { label: "Front Studio", rx: 0, ry: 0, scale: 1 },
  { label: "3D Tilt Left", rx: 8, ry: -22, scale: 1.05 },
  { label: "3D Tilt Right", rx: -6, ry: 22, scale: 1.05 },
  { label: "Macro Zoom", rx: 4, ry: 8, scale: 1.18 },
];

export default function Showcase3DStage({ product }: { product: Product }) {
  const { formatPrice } = usePreferences();
  const { addItem } = useCart();

  const [angleIdx, setAngleIdx] = useState(1);
  const [dragTilt, setDragTilt] = useState<{ rx: number; ry: number } | null>(
    null
  );
  const [zoomed, setZoomed] = useState(false);

  const activePreset = ANGLES[angleIdx];
  const rx = dragTilt ? dragTilt.rx : activePreset.rx;
  const ry = dragTilt ? dragTilt.ry : activePreset.ry;
  const scale = zoomed ? 1.2 : activePreset.scale;

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setDragTilt({
      ry: (x - 0.5) * 44,
      rx: (0.5 - y) * 28,
    });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      <div className="rounded-3xl bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white p-6 sm:p-10 lg:p-12 border border-gray-800 shadow-2xl overflow-hidden relative">
        {/* Ambient 3D Glow */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-96 h-96 bg-rose-500/20 rounded-full blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none"
        />

        <div className="grid lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left: Interactive 3D Stage */}
          <div className="lg:col-span-6 space-y-4">
            <div
              onMouseMove={handleStageMove}
              onMouseLeave={() => setDragTilt(null)}
              onClick={() => setZoomed((z) => !z)}
              className="relative aspect-square max-h-[380px] w-full mx-auto rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md flex items-center justify-center p-8 cursor-grab active:cursor-grabbing overflow-hidden"
            >
              {/* Floating Spec Pills */}
              <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-black/60 border border-white/15 text-[11px] font-bold flex items-center gap-1.5 backdrop-blur-xs">
                <Rotate3d className="w-3.5 h-3.5 text-rose-400" />
                <span>Move Mouse for 3D Inspect</span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed((z) => !z);
                }}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/60 border border-white/15 flex items-center justify-center hover:bg-rose-500 transition"
                title="Toggle Macro Zoom"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <div
                style={{
                  transform: `perspective(1100px) rotateX(${rx.toFixed(
                    1
                  )}deg) rotateY(${ry.toFixed(1)}deg) scale(${scale})`,
                  transition: dragTilt
                    ? "transform 90ms linear"
                    : "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
                  transformStyle: "preserve-3d",
                }}
                className="w-60 h-60 sm:w-72 sm:h-72 rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-white"
              >
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* 3D Shadow Floor */}
              <div
                aria-hidden="true"
                className="absolute bottom-5 w-48 h-5 bg-black/60 blur-md rounded-full pointer-events-none"
              />
            </div>

            {/* Angle Preset Buttons */}
            <div className="flex flex-wrap justify-center gap-2">
              {ANGLES.map((a, idx) => (
                <button
                  key={a.label}
                  type="button"
                  onClick={() => {
                    setDragTilt(null);
                    setZoomed(false);
                    setAngleIdx(idx);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition border ${
                    angleIdx === idx && !dragTilt
                      ? "bg-rose-500 border-rose-500 text-white"
                      : "bg-white/5 border-white/15 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Editorial Details & 1-Click Buy */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 bg-rose-500/20 border border-rose-400/30 text-rose-300 text-[11px] font-extrabold tracking-widest uppercase px-3.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive 3D Signature Showcase
            </span>

            <h2 className="text-3xl sm:text-4xl font-black leading-tight">
              {product.title}
            </h2>

            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              {product.description}
            </p>

            {product.materials && (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-gray-300">
                <strong className="text-white">Craftsmanship Spec:</strong>{" "}
                {product.materials}
              </div>
            )}

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-white">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-lg text-gray-500 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 ml-2">
                <ShieldCheck className="w-4 h-4" />
                30-Day Guarantee
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  addItem({
                    productId: product.id,
                    slug: product.slug,
                    title: product.title,
                    price: product.price,
                    costPrice: product.costPrice,
                    image: product.image,
                    quantity: 1,
                    variant: product.variants?.[0]?.options[0],
                  })
                }
                className="bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-sm px-7 py-3.5 rounded-full transition shadow-lg"
              >
                Add to Bag Now
              </button>
              <Link
                href={`/product/${product.slug}`}
                className="bg-white/10 hover:bg-white/20 text-white font-bold text-sm px-6 py-3.5 rounded-full inline-flex items-center gap-2 border border-white/15 transition"
              >
                Full Details
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
