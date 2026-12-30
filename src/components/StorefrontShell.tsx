"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import FloatingWidgets from "@/components/FloatingWidgets";
import CookieBanner from "@/components/CookieBanner";

export default function StorefrontShell({
  footer,
  children,
}: {
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/portal/");

  if (isAdmin) {
    return <main className="flex-1 min-h-screen bg-gray-50">{children}</main>;
  }

  return (
    <div className="min-h-full flex flex-col pb-16 md:pb-0">
      <Header />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      {footer}
      <FloatingWidgets />
      <CookieBanner />
    </div>
  );
}
