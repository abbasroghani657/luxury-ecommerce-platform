export interface CurrencyOption {
  code: "USD" | "GBP" | "AUD" | "CAD";
  symbol: string;
  rate: number; // relative to USD
  flag: string;
  country: string;
}

export const CURRENCIES: Record<CurrencyOption["code"], CurrencyOption> = {
  USD: { code: "USD", symbol: "$", rate: 1, flag: "🇺🇸", country: "United States" },
  GBP: { code: "GBP", symbol: "£", rate: 0.79, flag: "🇬🇧", country: "United Kingdom" },
  AUD: { code: "AUD", symbol: "A$", rate: 1.52, flag: "🇦🇺", country: "Australia" },
  CAD: { code: "CAD", symbol: "C$", rate: 1.38, flag: "🇨🇦", country: "Canada" },
};

export const STORE_CONFIG = {
  name: "ANON",
  tagline: "Modern Everyday Essentials — Fast US, UK, AU & CA Delivery",
  supportEmail: "support@anonstore.example",
  supportPhone: "+1 (302) 555-0198",
  whatsappNumber: "13025550198",
  currencySymbol: "$",
  currencyCode: "USD",
  freeShippingThreshold: 50, // USD base
  vipDiscountThreshold: 100, // USD base -> unlocks automatic 10% VIP reward
  vipAutoDiscountRate: 0.1,
  flatShippingRate: 5.99,
  shippingProtectionFee: 1.99,
  postPurchaseDiscountRate: 0.4, // 40% OFF 1-click post-purchase offer
  promoCodes: {
    WELCOME10: 0.1,
    SAVE20: 0.2,
  } as Record<string, number>,
};
