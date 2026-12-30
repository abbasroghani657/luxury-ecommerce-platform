"use client";

import React from "react";
import Link from "next/link";
import { usePreferences } from "@/context/PreferencesContext";
import { DEPARTMENTS } from "@/lib/categories";

export default function Footer() {
  const { settings } = usePreferences();

  return (
    <footer className="bg-gray-950 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-black text-white mb-3 uppercase">
            {settings.storeName}
            <span className="text-amber-400">.</span>
          </h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            {settings.tagline}. Quality-inspected essentials backed by our 30-day risk-free guarantee.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-extrabold text-white uppercase tracking-widest mb-3">
            Departments
          </h4>
          <ul className="space-y-2 text-sm">
            {DEPARTMENTS.map((d) => (
              <li key={d.slug}>
                <Link
                  href={`/category/${d.slug}`}
                  className="hover:text-amber-300 transition"
                >
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold text-white uppercase tracking-widest mb-3">
            Customer Care
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="hover:text-amber-300">
                Our Brand Story
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-amber-300">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-amber-300">
                Help &amp; FAQ
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-amber-300">
                24/7 Support
              </Link>
            </li>
            <li>
              <Link href="/policies/shipping" className="hover:text-amber-300">
                US / UK / AU / CA Shipping
              </Link>
            </li>
            <li>
              <Link href="/policies/refund" className="hover:text-amber-300">
                30-Day Returns & Exchanges
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold text-white uppercase tracking-widest mb-3">
            Legal & Checkout
          </h4>
          <ul className="space-y-2 text-sm mb-4">
            <li>
              <Link href="/policies/privacy" className="hover:text-amber-300">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/policies/terms" className="hover:text-amber-300">
                Terms of Service
              </Link>
            </li>
          </ul>
          <div className="flex flex-wrap gap-1.5" aria-label="Accepted Payment Methods">
            {["Visa", "Mastercard", "Amex", "PayPal", "Apple Pay"].map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] font-semibold tracking-wide text-gray-300"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-gray-900 py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} {settings.storeName}. All rights reserved.
      </div>
    </footer>
  );
}
