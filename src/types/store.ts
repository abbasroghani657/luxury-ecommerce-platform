export type PaymentMethod = "cod" | "paypal" | "stripe";

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type DepartmentSlug =
  | "mens"
  | "womens"
  | "footwear"
  | "watches-jewelry"
  | "grooming-scent";

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  department?: DepartmentSlug;
  category: string;
  subcategory?: string;
  gender?: "Men" | "Women" | "Unisex";
  collections?: string[];
  colorSwatches?: ColorSwatch[];
  price: number;
  compareAtPrice?: number;
  costPrice: number;
  supplierUrl?: string;
  supplierSku?: string;
  warehouseHub?: string;
  image: string;
  hoverImage?: string;
  gallery?: string[];
  badge?: "SALE" | "NEW" | "HOT";
  rating: number;
  reviewsCount: number;
  variants?: {
    label: string;
    options: string[];
  }[];
  description: string;
  features: string[];
  materials?: string;
  careInstructions?: string;
  whatsInTheBox?: string[];
  modelInfo?: string;
  fitTruePct?: number;
  pairedProductIds?: string[];
  inStock: boolean;
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  location: string;
  countryFlag: string;
  rating: number;
  title: string;
  body: string;
  variantPurchased?: string;
  fitFeedback?: "Runs Small" | "True to Size" | "Runs Large";
  photos?: string[];
  helpfulCount: number;
  verified: boolean;
  createdAt: string;
}

export interface RestockAlert {
  id: string;
  productId: string;
  productTitle: string;
  email: string;
  variant?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  price: number;
  costPrice: number;
  image: string;
  quantity: number;
  variant?: string;
  isUpsell?: boolean;
}

export interface OrderCustomer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  postalCode?: string;
}

export interface OrderAttribution {
  source: string;
  medium?: string;
  campaign?: string;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: OrderCustomer;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  totalCost: number;
  promoCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: "pending" | "paid";
  paypalOrderId?: string;
  stripeSessionId?: string;
  cjOrderId?: string;
  status: OrderStatus;
  trackingNumber?: string;
  courierName?: string;
  attribution?: OrderAttribution;
  upsellAccepted?: boolean;
  giftNote?: string;
}

export interface AbandonedCheckout {
  id: string;
  updatedAt: string;
  fullName?: string;
  email: string;
  phone?: string;
  country?: string;
  items: CartItem[];
  subtotal: number;
  source?: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  freeShippingThreshold: number;
  flatShippingRate: number;
  vipDiscountThreshold: number;
  vipAutoDiscountRate: number;
  promoCodes: Record<string, number>;
  codEnabled?: boolean;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  customerEmail: string;
  type: "return" | "exchange";
  reason: string;
  notes?: string;
  status: "pending" | "approved" | "rejected" | "completed";
  createdAt: string;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  orderId?: string;
  subject: string;
  message: string;
  status: "open" | "replied" | "resolved";
  createdAt: string;
}

export interface AdSpendEntry {
  id: string;
  date: string; // YYYY-MM-DD
  channel: "meta" | "tiktok" | "google" | "other";
  amount: number;
  notes?: string;
}
