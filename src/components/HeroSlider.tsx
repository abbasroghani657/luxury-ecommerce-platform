"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Globe2, ArrowRight } from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";

export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const { formatPrice, settings } = usePreferences();

  const slides = [
    {
      badge: "NEW SEASON • CURATED EDIT",
      title: "Modern Essentials, Crafted to Last",
      subtitle:
        "Refined outerwear, precision timepieces, and everyday staples — shipped direct without retail markups.",
      startUsd: 22,
      cta: "Explore Collection",
      href: "/shop",
      image: "/images/hero-luxury-1.jpg",
    },
    {
      badge: "FOOTWEAR ARCHIVE",
      title: "Engineered for Effortless Movement",
      subtitle:
        "Minimalist knit silhouettes and breathable all-day cushioning. Save 15% automatically on any pair of 2 items.",
      startUsd: 29,
      cta: "Shop Footwear",
      href: "/category/footwear",
      image: "/images/hero-luxury-2.jpg",
    },
    {
      badge: "SIGNATURE OBJECTS",
      title: "Elevated Details, Direct to Your Door",
      subtitle:
        settings.codEnabled === true
          ? "Pay via PayPal, Card, or Cash on Delivery — backed by tracked express shipping and our 30-day guarantee."
          : "Direct, encrypted PayPal & Card checkout — backed by tracked express shipping and our 30-day guarantee.",
      startUsd: 24.99,
      cta: "View Arrivals",
      href: "/category/watches-jewelry",
      image: "/images/hero-luxury-3.jpg",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[index];

  return (
    <div className="relative rounded-3xl overflow-hidden bg-gray-950 min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] flex items-center group shadow-xl border border-stone-800/80">
      <img
        key={slide.image}
        src={slide.image}
        alt={slide.title}
        className="absolute inset-0 w-full h-full object-cover object-center sm:object-right transition-opacity duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/15 sm:from-black/85 sm:via-black/50 sm:to-transparent" />

      <div className="relative z-10 max-w-xl p-7 sm:p-12 lg:p-16 text-white">
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 text-stone-200 text-[10px] sm:text-[11px] font-bold tracking-[0.16em] uppercase px-3.5 py-1.5 rounded-full mb-5">
          <Globe2 className="w-3.5 h-3.5 text-amber-300" />
          <span>Tracked Delivery · US, UK, AU &amp; CA</span>
        </div>

        <p className="text-amber-300 font-bold tracking-[0.22em] uppercase text-[11px] mb-2.5">
          {slide.badge}
        </p>

        <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black text-white leading-[1.06] tracking-tight mb-4">
          {slide.title}
        </h1>

        <p className="text-stone-300 text-sm sm:text-base leading-relaxed mb-7 max-w-md">
          {slide.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-5">
          <Link
            href={slide.href}
            className="inline-flex items-center gap-2 bg-white hover:bg-stone-100 text-gray-950 font-extrabold text-sm px-7 py-3.5 rounded-full transition shadow-lg"
          >
            {slide.cta}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <span className="text-xs sm:text-sm text-stone-300 font-medium">
            From{" "}
            <strong className="text-white font-black text-base">
              {formatPrice(slide.startUsd)}
            </strong>
          </span>
        </div>
      </div>

      {/* Subtle Arrows */}
      <button
        type="button"
        onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
        className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md border border-white/15 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={() => setIndex((i) => (i + 1) % slides.length)}
        className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md border border-white/15 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Progress Dots */}
      <div className="absolute bottom-5 left-7 sm:left-12 lg:left-16 z-20 flex items-center gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setIndex(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              idx === index ? "w-8 bg-amber-300" : "w-2 bg-white/35 hover:bg-white/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
