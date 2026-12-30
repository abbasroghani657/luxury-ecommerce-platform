"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, ArrowRight } from "lucide-react";

interface FaqItem {
  category: string;
  q: string;
  a: string;
}

export default function FaqClient({
  storeName,
  freeShipThreshold,
}: {
  storeName: string;
  freeShipThreshold: number;
}) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      category: "Shipping",
      q: "How long does delivery take to the US, UK, Australia, and Canada?",
      a: "Orders are quality-inspected and dispatched within 24–48 business hours. Tracked express delivery averages 5–9 business days via USPS/UPS (USA), Royal Mail/Evri (UK), AusPost (Australia), and Canada Post (Canada).",
    },
    {
      category: "Shipping",
      q: "How do I qualify for free express shipping?",
      a: `Orders over $${freeShipThreshold} USD (or local equivalent in GBP, AUD, or CAD) automatically qualify for complimentary tracked express shipping at checkout.`,
    },
    {
      category: "Customs & Duties",
      q: "Will I have to pay import taxes or customs duties?",
      a: "Most standard orders under local de minimis thresholds arrive with zero extra fees upon delivery. For rare high-value shipments where local customs apply, the exact carrier notice will appear on your tracking link.",
    },
    {
      category: "Returns",
      q: "What is your 30-day return & exchange policy?",
      a: "Try your purchase risk-free for 30 days. Unused items in original packaging are eligible for a free size/color exchange or a full refund back to your original payment method.",
    },
    {
      category: "Returns",
      q: "How do I submit a return or exchange request?",
      a: "Simply visit My Account, verify your email (via password or 1-time Email Code), and click 'Return / Exchange' right inside your order card. Our concierge team reviews requests within 24 hours.",
    },
    {
      category: "Orders",
      q: "Do I need to create an account to place an order?",
      a: "No — Guest Checkout is always available with zero signup required. Creating an optional account lets you save default shipping addresses, view printable invoices, and track return requests.",
    },
    {
      category: "Orders",
      q: "How do I track my parcel after ordering?",
      a: "Once your order ships, you receive a tracking email automatically. You can also visit the Track Order page anytime with your Order ID (AN-XXXXXX) and checkout email.",
    },
    {
      category: "Payments",
      q: "Which payment methods are accepted?",
      a: `${storeName} accepts encrypted PayPal, Pay Later, Visa, Mastercard, American Express, and Stripe-supported wallets (Apple Pay / Google Pay / Klarna) where enabled. We never store raw card details.`,
    },
    {
      category: "Payments",
      q: "How does the 15% Private Client welcome code work?",
      a: "New subscribers receive a unique, personal 15% OFF code valid for one single use on your first order. Limit one welcome privilege per email and device.",
    },
  ];

  const categories = ["All", "Shipping", "Customs & Duties", "Returns", "Orders", "Payments"];

  const filtered = faqs.filter((item) => {
    const matchesCat =
      activeCategory === "All" || item.category === activeCategory;
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      item.q.toLowerCase().includes(q) ||
      item.a.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700">
          Help Center
        </p>
        <h1 className="text-3xl sm:text-4xl font-black text-gray-950 tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-gray-600 max-w-xl mx-auto">
          Clear answers on delivery timelines, customs duties, sizing exchanges, and buyer-protected payments.
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-xl mx-auto">
        <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpenIndex(0);
          }}
          placeholder="Search shipping, customs, returns, promo codes..."
          className="w-full pl-11 pr-4 py-3 text-sm rounded-full border border-gray-300 bg-white focus:outline-none focus:border-gray-950"
        />
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setActiveCategory(cat);
              setOpenIndex(0);
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              activeCategory === cat
                ? "bg-gray-950 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Accordion */}
      <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden divide-y divide-gray-200">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">
            No answers matched &ldquo;{query}&rdquo;.
          </p>
        ) : (
          filtered.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-gray-50 transition cursor-pointer"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block mb-0.5">
                      {item.category}
                    </span>
                    <span className="text-sm font-bold text-gray-950">
                      {item.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Still Need Help Card */}
      <div className="bg-gray-950 text-white rounded-3xl p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black">Still have a question?</h2>
          <p className="text-xs text-gray-300 mt-0.5">
            Our concierge support responds within 24 hours, 7 days a week.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 bg-white hover:bg-stone-100 text-gray-950 text-xs font-extrabold px-6 py-3 rounded-full transition shrink-0"
        >
          Contact Concierge <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
