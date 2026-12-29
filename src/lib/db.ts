import fs from "fs";
import path from "path";
import {
  AbandonedCheckout,
  AdSpendEntry,
  CartItem,
  CustomerAccount,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  RestockAlert,
  ReturnRequest,
  StoreSettings,
  SupportTicket,
} from "@/types/store";
import { STORE_CONFIG } from "@/lib/store-config";
import { extractImageUrls } from "@/lib/image-url";
import { SEED_PRODUCTS } from "@/data/seed-products";
import { SEED_REVIEWS } from "@/data/seed-reviews";

const DATA_DIR = path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const ABANDONED_FILE = path.join(DATA_DIR, "abandoned.json");
const REVIEWS_FILE = path.join(DATA_DIR, "reviews.json");
const WAITLIST_FILE = path.join(DATA_DIR, "waitlist.json");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");
const ADSPEND_FILE = path.join(DATA_DIR, "adspend.json");
const SUBSCRIBERS_FILE = path.join(DATA_DIR, "subscribers.json");
const RETURNS_FILE = path.join(DATA_DIR, "returns.json");
const CUSTOMERS_FILE = path.join(DATA_DIR, "customers.json");
const TICKETS_FILE = path.join(DATA_DIR, "tickets.json");

const KV_URL = process.env.UPSTASH_REDIS_REST_URL;
const KV_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const HAS_CLOUD_KV = Boolean(KV_URL && KV_TOKEN);

async function kvGet<T>(key: string): Promise<T | null> {
  if (!HAS_CLOUD_KV) return null;
  try {
    const res = await fetch(`${KV_URL}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${KV_TOKEN}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.result) return null;
    return JSON.parse(data.result) as T;
  } catch {
    return null;
  }
}

async function kvSet<T>(key: string, value: T): Promise<void> {
  if (!HAS_CLOUD_KV) return;
  try {
    await fetch(`${KV_URL}/set/${encodeURIComponent(key)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${KV_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(JSON.stringify(value)),
    });
  } catch {
    // ignore transient network error
  }
}

function readLocalJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2));
      return fallback;
    }
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(filePath: string, data: T): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch {
    // On read-only serverless filesystems (Vercel), Cloud KV handles persistence
  }
}

async function readStore<T>(
  kvKey: string,
  filePath: string,
  fallback: T
): Promise<T> {
  if (HAS_CLOUD_KV) {
    const remote = await kvGet<T>(kvKey);
    if (remote !== null) return remote;
    await kvSet(kvKey, fallback);
    return fallback;
  }
  return readLocalJson(filePath, fallback);
}

async function writeStore<T>(
  kvKey: string,
  filePath: string,
  data: T
): Promise<void> {
  if (HAS_CLOUD_KV) {
    await kvSet(kvKey, data);
  }
  writeLocalJson(filePath, data);
}

export async function getProducts(): Promise<Product[]> {
  const parsed = await readStore<Product[]>(
    "anon:products:v2",
    PRODUCTS_FILE,
    SEED_PRODUCTS
  );

  const updated = parsed.map((p) => {
    const seedMatch = SEED_PRODUCTS.find((s) => s.id === p.id);
    const mergedUrls = Array.from(
      new Set([
        ...extractImageUrls(p.image),
        ...extractImageUrls(p.gallery),
        ...extractImageUrls(p.hoverImage),
      ])
    );
    const cleanImage = mergedUrls[0] || seedMatch?.image || "/images/products/watch-1.jpg";
    const cleanHover = mergedUrls[1] || seedMatch?.hoverImage || cleanImage;
    const cleanGallery = mergedUrls.length > 0 ? mergedUrls.slice(0, 6) : [cleanImage];
    const base = {
      ...p,
      image: cleanImage,
      hoverImage: cleanHover,
      gallery: cleanGallery,
    };
    return seedMatch
      ? {
          ...seedMatch,
          ...base,
          department: p.department || seedMatch.department,
          subcategory: p.subcategory || seedMatch.subcategory,
          gender: p.gender || seedMatch.gender,
          colorSwatches: p.colorSwatches || seedMatch.colorSwatches,
          collections: p.collections || seedMatch.collections,
          materials: p.materials || seedMatch.materials,
          careInstructions: p.careInstructions || seedMatch.careInstructions,
          whatsInTheBox: p.whatsInTheBox || seedMatch.whatsInTheBox,
          modelInfo: p.modelInfo || seedMatch.modelInfo,
          fitTruePct: p.fitTruePct ?? seedMatch.fitTruePct,
          pairedProductIds: p.pairedProductIds || seedMatch.pairedProductIds,
          warehouseHub: p.warehouseHub || seedMatch.warehouseHub,
        }
      : base;
  });

  const existingIds = new Set(updated.map((p) => p.id));
  const missingSeeds = SEED_PRODUCTS.filter((s) => !existingIds.has(s.id));
  if (missingSeeds.length > 0) {
    const merged = [...updated, ...missingSeeds];
    await saveProducts(merged);
    return merged;
  }
  return updated;
}

export async function saveProducts(products: Product[]): Promise<void> {
  await writeStore("anon:products:v2", PRODUCTS_FILE, products);
}

export async function getProductBySlug(
  slug: string
): Promise<Product | undefined> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug);
}

export async function getReviews(productId?: string): Promise<ProductReview[]> {
  const all = await readStore<ProductReview[]>(
    "anon:reviews:v1",
    REVIEWS_FILE,
    SEED_REVIEWS
  );
  return productId ? all.filter((r) => r.productId === productId) : all;
}

export async function addReview(review: ProductReview): Promise<ProductReview> {
  const all = await getReviews();
  all.unshift(review);
  await writeStore("anon:reviews:v1", REVIEWS_FILE, all);
  return review;
}

export async function upvoteReview(
  reviewId: string
): Promise<ProductReview | null> {
  const all = await getReviews();
  const idx = all.findIndex((r) => r.id === reviewId);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], helpfulCount: all[idx].helpfulCount + 1 };
  await writeStore("anon:reviews:v1", REVIEWS_FILE, all);
  return all[idx];
}

export async function getRestockWaitlist(): Promise<RestockAlert[]> {
  return readStore<RestockAlert[]>("anon:waitlist:v1", WAITLIST_FILE, []);
}

export async function addRestockAlert(
  entry: Omit<RestockAlert, "id" | "createdAt">
): Promise<RestockAlert> {
  const list = await getRestockWaitlist();
  const record: RestockAlert = {
    id: `WL-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    ...entry,
  };
  list.unshift(record);
  await writeStore("anon:waitlist:v1", WAITLIST_FILE, list);
  return record;
}

export async function getOrders(): Promise<Order[]> {
  return readStore<Order[]>("anon:orders:v1", ORDERS_FILE, []);
}

export async function saveOrders(orders: Order[]): Promise<void> {
  await writeStore("anon:orders:v1", ORDERS_FILE, orders);
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const all = await getOrders();
  return all.find((o) => o.id.toUpperCase() === id.toUpperCase());
}

export async function addOrder(order: Order): Promise<Order> {
  const orders = await getOrders();
  orders.unshift(order);
  await saveOrders(orders);
  await removeAbandonedByEmail(order.customer.email);
  return order;
}

export async function updateOrderById(
  id: string,
  updates: Partial<
    Pick<
      Order,
      | "status"
      | "trackingNumber"
      | "courierName"
      | "paymentStatus"
      | "cjOrderId"
      | "stripeSessionId"
    >
  >
): Promise<Order | null> {
  const orders = await getOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], ...updates };
  await saveOrders(orders);
  return orders[idx];
}

export async function appendUpsellToOrder(
  orderId: string,
  upsellItem: CartItem
): Promise<Order | null> {
  const orders = await getOrders();
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx === -1) return null;
  const existing = orders[idx];
  if (existing.upsellAccepted) return existing;

  const extraSubtotal = Number(
    (upsellItem.price * upsellItem.quantity).toFixed(2)
  );
  const extraCost = Number(
    (upsellItem.costPrice * upsellItem.quantity).toFixed(2)
  );

  orders[idx] = {
    ...existing,
    items: [...existing.items, { ...upsellItem, isUpsell: true }],
    subtotal: Number((existing.subtotal + extraSubtotal).toFixed(2)),
    total: Number((existing.total + extraSubtotal).toFixed(2)),
    totalCost: Number((existing.totalCost + extraCost).toFixed(2)),
    upsellAccepted: true,
  };
  await saveOrders(orders);
  return orders[idx];
}

export async function getAbandonedCheckouts(): Promise<AbandonedCheckout[]> {
  return readStore<AbandonedCheckout[]>(
    "anon:abandoned:v1",
    ABANDONED_FILE,
    []
  );
}

export async function saveAbandonedCheckouts(
  list: AbandonedCheckout[]
): Promise<void> {
  await writeStore("anon:abandoned:v1", ABANDONED_FILE, list);
}

export async function upsertAbandonedCheckout(
  entry: Omit<AbandonedCheckout, "id" | "updatedAt">
): Promise<AbandonedCheckout> {
  const list = await getAbandonedCheckouts();
  const normalizedEmail = entry.email.trim().toLowerCase();
  const idx = list.findIndex((a) => a.email.toLowerCase() === normalizedEmail);
  const record: AbandonedCheckout = {
    id: idx > -1 ? list[idx].id : `AB-${Date.now().toString().slice(-6)}`,
    updatedAt: new Date().toISOString(),
    ...entry,
    email: normalizedEmail,
  };
  if (idx > -1) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }
  await saveAbandonedCheckouts(list.slice(0, 100));
  return record;
}

export async function removeAbandonedByEmail(email: string): Promise<void> {
  if (!email) return;
  const list = await getAbandonedCheckouts();
  const filtered = list.filter(
    (a) => a.email.toLowerCase() !== email.trim().toLowerCase()
  );
  if (filtered.length !== list.length) {
    await saveAbandonedCheckouts(filtered);
  }
}

export async function deleteReviewById(reviewId: string): Promise<boolean> {
  const all = await getReviews();
  const filtered = all.filter((r) => r.id !== reviewId);
  if (filtered.length === all.length) return false;
  await writeStore("anon:reviews:v1", REVIEWS_FILE, filtered);
  return true;
}

export async function bulkUpdateOrderStatus(
  orderIds: string[],
  status: OrderStatus
): Promise<number> {
  const idSet = new Set(orderIds);
  const orders = await getOrders();
  let count = 0;
  const updated = orders.map((o) => {
    if (idSet.has(o.id)) {
      count++;
      return { ...o, status };
    }
    return o;
  });
  if (count > 0) {
    await saveOrders(updated);
  }
  return count;
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: STORE_CONFIG.name,
  tagline: STORE_CONFIG.tagline,
  supportEmail: STORE_CONFIG.supportEmail,
  supportPhone: STORE_CONFIG.supportPhone,
  freeShippingThreshold: STORE_CONFIG.freeShippingThreshold,
  flatShippingRate: STORE_CONFIG.flatShippingRate,
  vipDiscountThreshold: STORE_CONFIG.vipDiscountThreshold,
  vipAutoDiscountRate: STORE_CONFIG.vipAutoDiscountRate,
  promoCodes: STORE_CONFIG.promoCodes,
  codEnabled: false,
};

export async function getStoreSettings(): Promise<StoreSettings> {
  return readStore<StoreSettings>(
    "anon:settings:v1",
    SETTINGS_FILE,
    DEFAULT_SETTINGS
  );
}

export async function saveStoreSettings(
  updates: Partial<StoreSettings>
): Promise<StoreSettings> {
  const current = await getStoreSettings();
  const next: StoreSettings = {
    ...current,
    ...updates,
    promoCodes: updates.promoCodes ?? current.promoCodes,
  };
  await writeStore("anon:settings:v1", SETTINGS_FILE, next);
  return next;
}

export async function getAdSpend(): Promise<AdSpendEntry[]> {
  return readStore<AdSpendEntry[]>("anon:adspend:v1", ADSPEND_FILE, []);
}

export async function addAdSpendEntry(
  entry: Omit<AdSpendEntry, "id">
): Promise<AdSpendEntry> {
  const list = await getAdSpend();
  const record: AdSpendEntry = {
    id: `AD-${Date.now().toString().slice(-6)}`,
    ...entry,
  };
  list.unshift(record);
  await writeStore("anon:adspend:v1", ADSPEND_FILE, list);
  return record;
}

export async function deleteAdSpendEntry(id: string): Promise<boolean> {
  const list = await getAdSpend();
  const filtered = list.filter((a) => a.id !== id);
  if (filtered.length === list.length) return false;
  await writeStore("anon:adspend:v1", ADSPEND_FILE, filtered);
  return true;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
  promoCode: string;
  promoUsed?: boolean;
  usedAt?: string;
  usedOrderId?: string;
  deviceHash?: string;
  unsubscribed?: boolean;
}

function generateUniqueWelcomeCode(existingCodes: Set<string>): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 20; attempt++) {
    let suffix = "";
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const candidate = `ANON-${suffix}`;
    if (!existingCodes.has(candidate)) return candidate;
  }
  return `ANON-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

export async function getSubscribers(): Promise<NewsletterSubscriber[]> {
  return readStore<NewsletterSubscriber[]>(
    "anon:subscribers:v1",
    SUBSCRIBERS_FILE,
    []
  );
}

export async function addSubscriber(
  email: string,
  deviceHash?: string
): Promise<{
  status: "created" | "duplicate_email" | "duplicate_device";
  subscriber: NewsletterSubscriber;
}> {
  const list = await getSubscribers();
  const normalized = email.trim().toLowerCase();

  const existingEmail = list.find((s) => s.email === normalized);
  if (existingEmail) {
    return { status: "duplicate_email", subscriber: existingEmail };
  }

  if (deviceHash) {
    const existingDevice = list.find((s) => s.deviceHash && s.deviceHash === deviceHash);
    if (existingDevice) {
      return { status: "duplicate_device", subscriber: existingDevice };
    }
  }

  const usedCodes = new Set(list.map((s) => s.promoCode).filter(Boolean));
  const record: NewsletterSubscriber = {
    id: `SUB-${Date.now().toString().slice(-6)}`,
    email: normalized,
    createdAt: new Date().toISOString(),
    promoCode: generateUniqueWelcomeCode(usedCodes),
    promoUsed: false,
    deviceHash: deviceHash || undefined,
    unsubscribed: false,
  };
  list.unshift(record);
  await writeStore("anon:subscribers:v1", SUBSCRIBERS_FILE, list);
  return { status: "created", subscriber: record };
}

export async function unsubscribeSubscriber(email: string): Promise<boolean> {
  const list = await getSubscribers();
  const normalized = email.trim().toLowerCase();
  const idx = list.findIndex((s) => s.email === normalized);
  if (idx === -1) return false;
  list[idx] = { ...list[idx], unsubscribed: true };
  await writeStore("anon:subscribers:v1", SUBSCRIBERS_FILE, list);
  return true;
}

export async function resolvePromoDiscount(
  rawCode: string | undefined,
  settingsPromoCodes: Record<string, number>
): Promise<{
  rate: number;
  isSingleUseWelcome: boolean;
  alreadyUsed?: boolean;
}> {
  const code = rawCode?.trim().toUpperCase();
  if (!code) return { rate: 0, isSingleUseWelcome: false };

  if (settingsPromoCodes[code]) {
    return { rate: settingsPromoCodes[code], isSingleUseWelcome: false };
  }

  const list = await getSubscribers();
  const match = list.find((s) => s.promoCode?.toUpperCase() === code);
  if (!match) return { rate: 0, isSingleUseWelcome: false };
  if (match.promoUsed) {
    return { rate: 0, isSingleUseWelcome: true, alreadyUsed: true };
  }
  return { rate: 0.15, isSingleUseWelcome: true };
}

export async function markWelcomeCodeUsed(
  rawCode: string,
  orderId: string
): Promise<void> {
  const code = rawCode.trim().toUpperCase();
  const list = await getSubscribers();
  const idx = list.findIndex(
    (s) => s.promoCode?.toUpperCase() === code && !s.promoUsed
  );
  if (idx === -1) return;
  list[idx] = {
    ...list[idx],
    promoUsed: true,
    usedAt: new Date().toISOString(),
    usedOrderId: orderId,
  };
  await writeStore("anon:subscribers:v1", SUBSCRIBERS_FILE, list);
}

export async function getReturnRequests(): Promise<ReturnRequest[]> {
  return readStore<ReturnRequest[]>("anon:returns:v1", RETURNS_FILE, []);
}

export async function addReturnRequest(
  req: Omit<ReturnRequest, "id" | "createdAt" | "status">
): Promise<ReturnRequest> {
  const list = await getReturnRequests();
  const record: ReturnRequest = {
    id: `RET-${Date.now().toString().slice(-6)}`,
    ...req,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  list.unshift(record);
  await writeStore("anon:returns:v1", RETURNS_FILE, list);
  return record;
}

export async function updateReturnRequestStatus(
  id: string,
  status: ReturnRequest["status"]
): Promise<ReturnRequest | null> {
  const list = await getReturnRequests();
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status };
  await writeStore("anon:returns:v1", RETURNS_FILE, list);
  return list[idx];
}

export async function getCustomerAccounts(): Promise<CustomerAccount[]> {
  return readStore<CustomerAccount[]>(
    "anon:customers:v1",
    CUSTOMERS_FILE,
    []
  );
}

export async function findCustomerByEmail(
  email: string
): Promise<CustomerAccount | undefined> {
  const normalized = email.trim().toLowerCase();
  const list = await getCustomerAccounts();
  return list.find((c) => c.email === normalized);
}

export async function createCustomerAccount(
  input: Omit<CustomerAccount, "id" | "createdAt">
): Promise<CustomerAccount> {
  const list = await getCustomerAccounts();
  const normalized = input.email.trim().toLowerCase();
  const existing = list.find((c) => c.email === normalized);
  if (existing) {
    throw new Error("DUPLICATE_EMAIL");
  }
  const record: CustomerAccount = {
    ...input,
    id: `CUS-${Date.now().toString().slice(-6)}`,
    email: normalized,
    createdAt: new Date().toISOString(),
  };
  list.unshift(record);
  await writeStore("anon:customers:v1", CUSTOMERS_FILE, list);
  return record;
}

export async function updateCustomerProfile(
  email: string,
  updates: Partial<
    Pick<
      CustomerAccount,
      "fullName" | "phone" | "address" | "city" | "country" | "postalCode"
    >
  >
): Promise<CustomerAccount | null> {
  const list = await getCustomerAccounts();
  const normalized = email.trim().toLowerCase();
  const idx = list.findIndex((c) => c.email === normalized);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...updates };
  await writeStore("anon:customers:v1", CUSTOMERS_FILE, list);
  return list[idx];
}

export async function updateCustomerPassword(
  email: string,
  newPasswordHash: string
): Promise<boolean> {
  const list = await getCustomerAccounts();
  const normalized = email.trim().toLowerCase();
  const idx = list.findIndex((c) => c.email === normalized);
  if (idx === -1) return false;
  list[idx] = { ...list[idx], passwordHash: newPasswordHash };
  await writeStore("anon:customers:v1", CUSTOMERS_FILE, list);
  return true;
}

export async function getSupportTickets(): Promise<SupportTicket[]> {
  return readStore<SupportTicket[]>("anon:tickets:v1", TICKETS_FILE, []);
}

export async function addSupportTicket(
  input: Omit<SupportTicket, "id" | "status" | "createdAt">
): Promise<SupportTicket> {
  const list = await getSupportTickets();
  const record: SupportTicket = {
    id: `SUP-${Date.now().toString().slice(-6)}`,
    ...input,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  list.unshift(record);
  await writeStore("anon:tickets:v1", TICKETS_FILE, list);
  return record;
}

export async function updateSupportTicketStatus(
  id: string,
  status: SupportTicket["status"]
): Promise<SupportTicket | null> {
  const list = await getSupportTickets();
  const idx = list.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status };
  await writeStore("anon:tickets:v1", TICKETS_FILE, list);
  return list[idx];
}
