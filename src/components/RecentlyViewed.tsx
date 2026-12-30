"use client";

import React, { useEffect, useState } from "react";
import { History } from "lucide-react";
import { Product } from "@/types/store";
import ProductCard from "@/components/ProductCard";

const RECENT_KEY = "anon_recently_viewed_v1";

export function recordRecentlyViewed(productId: string) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [productId, ...list.filter((id) => id !== productId)].slice(
      0,
      6
    );
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export default function RecentlyViewed({
  excludeId,
}: {
  excludeId?: string;
}) {
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const ids: string[] = raw ? JSON.parse(raw) : [];
      const filteredIds = ids.filter((id) => id !== excludeId).slice(0, 4);
      if (filteredIds.length === 0) return;

      fetch("/api/products")
        .then((r) => r.json())
        .then((d) => {
          const all: Product[] = d.products || [];
          const ordered = filteredIds
            .map((id) => all.find((p) => p.id === id))
            .filter((p): p is Product => Boolean(p));
          setRecentProducts(ordered);
        })
        .catch(() => {});
    } catch {
      // ignore
    }
  }, [excludeId]);

  if (recentProducts.length === 0) return null;

  return (
    <section className="mt-14 border-t border-gray-200 pt-10">
      <div className="flex items-center gap-2 mb-6">
        <History className="w-4 h-4 text-rose-500" />
        <h2 className="text-lg sm:text-xl font-black text-gray-950">
          Recently Viewed By You
        </h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {recentProducts.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
