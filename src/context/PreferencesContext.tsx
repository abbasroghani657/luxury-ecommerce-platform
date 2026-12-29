"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CURRENCIES, CurrencyOption, STORE_CONFIG } from "@/lib/store-config";
import { StoreSettings } from "@/types/store";

const DEFAULT_CLIENT_SETTINGS: StoreSettings = {
  storeName: STORE_CONFIG.name,
  tagline: STORE_CONFIG.tagline,
  supportEmail: STORE_CONFIG.supportEmail,
  supportPhone: STORE_CONFIG.supportPhone,
  freeShippingThreshold: STORE_CONFIG.freeShippingThreshold,
  flatShippingRate: STORE_CONFIG.flatShippingRate,
  vipDiscountThreshold: STORE_CONFIG.vipDiscountThreshold,
  vipAutoDiscountRate: STORE_CONFIG.vipAutoDiscountRate,
  promoCodes: STORE_CONFIG.promoCodes,
};

interface PreferencesContextType {
  currency: CurrencyOption;
  setCurrencyCode: (code: CurrencyOption["code"]) => void;
  formatPrice: (usdAmount: number) => string;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  settings: StoreSettings;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(
  undefined
);

const WISHLIST_KEY = "anon_wishlist_v1";

function detectBrowserCurrency(): CurrencyOption["code"] {
  if (typeof window === "undefined") return "USD";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toUpperCase();

    if (tz.startsWith("Europe/London") || lang.endsWith("-GB")) return "GBP";
    if (tz.startsWith("Australia/") || lang.endsWith("-AU")) return "AUD";
    if (
      tz.includes("Toronto") ||
      tz.includes("Vancouver") ||
      tz.includes("Montreal") ||
      tz.includes("Edmonton") ||
      tz.includes("Winnipeg") ||
      tz.includes("Halifax") ||
      lang.endsWith("-CA")
    ) {
      return "CAD";
    }
  } catch {
    // fallback to USD
  }
  return "USD";
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [currencyCode, setCurrencyCode] =
    useState<CurrencyOption["code"]>("USD");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_CLIENT_SETTINGS);

  useEffect(() => {
    setCurrencyCode(detectBrowserCurrency());

    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) setSettings(d.settings);
      })
      .catch(() => {});

    // On Vercel/Cloudflare, refine using edge Geo-IP country header
    fetch("/api/geo")
      .then((r) => r.json())
      .then((d) => {
        if (d?.currency && CURRENCIES[d.currency as CurrencyOption["code"]]) {
          setCurrencyCode(d.currency);
        }
      })
      .catch(() => {});

    try {
      const savedWish = localStorage.getItem(WISHLIST_KEY);
      if (savedWish) {
        setWishlist(JSON.parse(savedWish));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const currency = CURRENCIES[currencyCode] || CURRENCIES.USD;

  const formatPrice = (usdAmount: number) => {
    const converted = usdAmount * currency.rate;
    return `${currency.symbol}${converted.toFixed(2)}`;
  };

  return (
    <PreferencesContext.Provider
      value={{
        currency,
        setCurrencyCode,
        formatPrice,
        wishlist,
        toggleWishlist,
        isWishlisted,
        settings,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return ctx;
}
