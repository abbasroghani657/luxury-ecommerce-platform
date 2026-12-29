"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CartItem } from "@/types/store";
import { trackPixelEvent } from "@/components/AttributionAndPixels";

export function getBundleUnitPrice(basePrice: number, quantity: number): number {
  if (quantity >= 3) return Number((basePrice * 0.75).toFixed(2)); // 25% OFF 3+ pack
  if (quantity === 2) return Number((basePrice * 0.85).toFixed(2)); // 15% OFF Duo pack
  return basePrice;
}

interface CartContextType {
  items: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addItem: (item: CartItem, openDrawer?: boolean) => void;
  removeItem: (productId: string, variant?: string) => void;
  undoRemove: () => void;
  lastRemoved: CartItem | null;
  updateQuantity: (productId: string, quantity: number, variant?: string) => void;
  clearCart: () => void;
  shippingProtection: boolean;
  setShippingProtection: (enabled: boolean) => void;
  totalItems: number;
  rawSubtotal: number;
  subtotal: number; // after volume bundle savings
  bundleSavings: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const STORAGE_KEY = "anon_dropship_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [shippingProtection, setShippingProtection] = useState(false);
  const [lastRemoved, setLastRemoved] = useState<CartItem | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const addItem = (newItem: CartItem, openDrawer = true) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === newItem.productId && i.variant === newItem.variant
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + newItem.quantity,
        };
        return updated;
      }
      return [...prev, newItem];
    });
    if (openDrawer) setIsCartOpen(true);
    trackPixelEvent("AddToCart", {
      content_ids: [newItem.productId],
      content_name: newItem.title,
      value: newItem.price * newItem.quantity,
      currency: "USD",
    });
  };

  const removeItem = (productId: string, variant?: string) => {
    setItems((prev) => {
      const target = prev.find(
        (i) => i.productId === productId && i.variant === variant
      );
      if (target) setLastRemoved(target);
      return prev.filter(
        (i) => !(i.productId === productId && i.variant === variant)
      );
    });
  };

  const undoRemove = () => {
    if (!lastRemoved) return;
    addItem(lastRemoved, false);
    setLastRemoved(null);
  };

  const updateQuantity = (productId: string, quantity: number, variant?: string) => {
    if (quantity <= 0) {
      removeItem(productId, variant);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variant === variant
          ? { ...i, quantity }
          : i
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setLastRemoved(null);
    setShippingProtection(false);
  };

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const rawSubtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const subtotal = items.reduce(
    (sum, i) => sum + getBundleUnitPrice(i.price, i.quantity) * i.quantity,
    0
  );
  const bundleSavings = Math.max(0, Number((rawSubtotal - subtotal).toFixed(2)));

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        addItem,
        removeItem,
        undoRemove,
        lastRemoved,
        updateQuantity,
        clearCart,
        shippingProtection,
        setShippingProtection,
        totalItems,
        rawSubtotal,
        subtotal,
        bundleSavings,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
