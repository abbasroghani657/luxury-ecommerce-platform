"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutGrid,
  Heart,
  ShoppingBag,
  MessageCircle,
  User,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { usePreferences } from "@/context/PreferencesContext";

export default function FloatingWidgets() {
  const pathname = usePathname();
  const { totalItems, setIsCartOpen } = useCart();
  const { wishlist } = usePreferences();

  if (pathname.startsWith("/portal/")) return null;

  return (
    <>
      {/* Subtle Desktop Concierge Support Pill */}
      <Link
        href="/contact"
        className="hidden md:inline-flex fixed bottom-5 right-5 z-30 bg-gray-950 hover:bg-gray-800 text-white px-4 py-2.5 rounded-full shadow-lg items-center gap-2 text-xs font-bold border border-gray-800 transition"
      >
        <MessageCircle className="w-4 h-4 text-amber-300" />
        <span>Concierge</span>
      </Link>

      {/* Mobile Native-App Bottom Bar (5 Slots incl. Account) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 grid grid-cols-5 py-2 text-[10px] font-semibold text-gray-500">
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 transition ${
            pathname === "/" ? "text-gray-950 font-bold" : ""
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>
        <Link
          href="/shop"
          className={`flex flex-col items-center gap-0.5 transition ${
            pathname.startsWith("/shop") || pathname.startsWith("/category")
              ? "text-gray-950 font-bold"
              : ""
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>Shop</span>
        </Link>
        <Link
          href="/wishlist"
          className={`flex flex-col items-center gap-0.5 relative transition ${
            pathname === "/wishlist" ? "text-gray-950 font-bold" : ""
          }`}
        >
          <Heart className="w-5 h-5" />
          <span>Saved</span>
          {wishlist.length > 0 && (
            <span className="absolute -top-1 right-3.5 min-w-[16px] h-4 px-1 rounded-full bg-gray-950 text-white text-[9px] font-bold flex items-center justify-center">
              {wishlist.length}
            </span>
          )}
        </Link>
        <Link
          href="/account"
          className={`flex flex-col items-center gap-0.5 transition ${
            pathname === "/account" ? "text-gray-950 font-bold" : ""
          }`}
        >
          <User className="w-5 h-5" />
          <span>Account</span>
        </Link>
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center gap-0.5 text-gray-900 relative cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5" />
          <span>Bag</span>
          {totalItems > 0 && (
            <span className="absolute -top-1 right-3.5 min-w-[16px] h-4 px-1 rounded-full bg-gray-950 text-white text-[9px] font-bold flex items-center justify-center">
              {totalItems}
            </span>
          )}
        </button>
      </nav>
    </>
  );
}
