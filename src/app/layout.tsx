import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PreferencesProvider } from "@/context/PreferencesContext";
import { CartProvider } from "@/context/CartContext";
import AttributionAndPixels from "@/components/AttributionAndPixels";
import StorefrontShell from "@/components/StorefrontShell";
import Footer from "@/components/Footer";
import { STORE_CONFIG } from "@/lib/store-config";

import { getStoreSettings } from "@/lib/db";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  const brand = settings.storeName || STORE_CONFIG.name;
  const tag = settings.tagline || STORE_CONFIG.tagline;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(siteUrl),
    title: `${brand} — ${tag}`,
    description: tag,
    openGraph: {
      title: `${brand} — ${tag}`,
      description: tag,
      siteName: brand,
      type: "website",
      images: [
        {
          url: "/images/hero-luxury-1.jpg",
          width: 1200,
          height: 675,
          alt: `${brand} Flagship Collection`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${brand} — ${tag}`,
      description: tag,
      images: ["/images/hero-luxury-1.jpg"],
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-gray-900 font-sans">
        <PreferencesProvider>
          <CartProvider>
            <AttributionAndPixels />
            <StorefrontShell footer={<Footer />}>{children}</StorefrontShell>
          </CartProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
