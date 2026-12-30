"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const COOKIE_KEY = "anon_cookie_consent_v1";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(COOKIE_KEY)) {
        setVisible(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const accept = (level: "all" | "essential") => {
    try {
      localStorage.setItem(COOKIE_KEY, level);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-16 md:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-xl bg-gray-950 text-white rounded-2xl p-4 shadow-2xl border border-gray-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
      <p className="text-gray-300 leading-relaxed">
        We use cookies to keep your shopping bag saved and personalize currency
        for US, UK, AU & CA.{" "}
        <Link href="/policies/privacy" className="underline text-white">
          Privacy Policy
        </Link>
      </p>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => accept("essential")}
          className="px-3 py-1.5 rounded-full border border-gray-700 text-gray-300 hover:text-white font-semibold"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => accept("all")}
          className="px-4 py-1.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-bold"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
