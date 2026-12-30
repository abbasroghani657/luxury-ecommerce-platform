import { Order, Product } from "@/types/store";
import { extractImageUrls, normalizeImageUrl } from "@/lib/image-url";

const CJ_BASE = "https://developers.cjdropshipping.com/api2.0/v1";

let cachedAccessToken: string | null = null;
let cachedExpiryMs = 0;

export function isCjConfigured(): boolean {
  return Boolean(process.env.CJ_ACCESS_TOKEN || process.env.CJ_API_KEY);
}

async function getCjToken(): Promise<string> {
  if (process.env.CJ_ACCESS_TOKEN) {
    return process.env.CJ_ACCESS_TOKEN;
  }

  if (cachedAccessToken && Date.now() < cachedExpiryMs - 60_000) {
    return cachedAccessToken;
  }

  const apiKey = process.env.CJ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "CJ_API_KEY is not set in .env.local. Copy your API Key from My CJ → Authorization → API → API Key."
    );
  }

  const res = await fetch(`${CJ_BASE}/authentication/getAccessToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey }),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data?.result || !data?.data?.accessToken) {
    throw new Error(
      data?.message || "Failed to authenticate CJ API Key. Check CJ_API_KEY."
    );
  }

  cachedAccessToken = String(data.data.accessToken);
  const expStr = data.data.accessTokenExpiryDate;
  cachedExpiryMs = expStr
    ? new Date(expStr).getTime()
    : Date.now() + 1000 * 60 * 60 * 24 * 7;

  return cachedAccessToken;
}

export interface CjSearchItem {
  pid: string;
  productNameEn: string;
  productImage: string;
  sellPrice: number;
  categoryName?: string;
  productSku?: string;
}

export interface CjVariantItem {
  vid: string;
  variantNameEn: string;
  variantSku: string;
  variantSellPrice: number;
  variantImage?: string;
}

export interface CjProductDetail {
  pid: string;
  productNameEn: string;
  description?: string;
  productImage: string;
  gallery: string[];
  sellPrice: number;
  productSku?: string;
  variants: CjVariantItem[];
}

export async function searchCjProducts(
  keyword: string,
  pageNum = 1
): Promise<CjSearchItem[]> {
  const token = await getCjToken();
  const url = `${CJ_BASE}/product/list?productNameEn=${encodeURIComponent(
    keyword
  )}&pageNum=${pageNum}&pageSize=12`;

  const res = await fetch(url, {
    headers: { "CJ-Access-Token": token },
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok || !data?.result) {
    throw new Error(data?.message || "CJdropshipping product search failed.");
  }

  const list = (data.data?.list || []) as Array<Record<string, unknown>>;
  return list.map((item) => ({
    pid: String(item.pid || ""),
    productNameEn: String(item.productNameEn || "Untitled CJ Product"),
    productImage: normalizeImageUrl(item.productImage),
    sellPrice: parseCjPrice(item.sellPrice),
    categoryName: item.categoryName ? String(item.categoryName) : undefined,
    productSku: item.productSku ? String(item.productSku) : undefined,
  }));
}

export async function getCjProductDetail(
  pid: string
): Promise<CjProductDetail> {
  const token = await getCjToken();
  const res = await fetch(
    `${CJ_BASE}/product/query?pid=${encodeURIComponent(pid)}`,
    {
      headers: { "CJ-Access-Token": token },
      cache: "no-store",
    }
  );
  const data = await res.json();
  if (!res.ok || !data?.result || !data?.data) {
    throw new Error(data?.message || "Could not load CJ product details.");
  }

  const d = data.data as Record<string, unknown>;
  const mainUrls = extractImageUrls(d.productImage);
  const setUrls = extractImageUrls(d.productImageSet);
  const uniqueGallery = Array.from(new Set([...mainUrls, ...setUrls])).slice(0, 6);
  const mainImg = uniqueGallery[0] || "/images/products/watch-1.jpg";
  const gallery = uniqueGallery.length > 0 ? uniqueGallery : [mainImg];

  const rawVariants = Array.isArray(d.variants)
    ? (d.variants as Array<Record<string, unknown>>)
    : [];

  const variants: CjVariantItem[] = rawVariants.map((v) => ({
    vid: String(v.vid || ""),
    variantNameEn: String(v.variantNameEn || v.variantKey || "Standard"),
    variantSku: String(v.variantSku || ""),
    variantSellPrice: parseCjPrice(v.variantSellPrice),
    variantImage: v.variantImage
      ? normalizeImageUrl(v.variantImage, mainImg)
      : undefined,
  }));

  return {
    pid: String(d.pid || pid),
    productNameEn: String(d.productNameEn || "CJ Product"),
    description: d.description ? String(d.description) : undefined,
    productImage: mainImg,
    gallery,
    sellPrice: parseCjPrice(d.sellPrice || variants[0]?.variantSellPrice),
    productSku: d.productSku ? String(d.productSku) : variants[0]?.variantSku,
    variants,
  };
}

function parseCjPrice(val: unknown): number {
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    // CJ sometimes returns ranges like "8.50-12.30"
    const first = val.split("-")[0].replace(/[^0-9.]/g, "");
    const num = Number(first);
    return Number.isFinite(num) && num > 0 ? num : 12;
  }
  return 12;
}

const SPAM_WORDS = [
  "2024",
  "2025",
  "2026",
  "2027",
  "hot sale",
  "new arrival",
  "free shipping",
  "dropshipping",
  "wholesale",
  "cheap",
  "high quality",
  "top quality",
  "factory",
  "fashion",
  "trendy",
];

const TRAILING_STOP_WORDS = new Set([
  "for",
  "with",
  "and",
  "or",
  "in",
  "on",
  "of",
  "to",
  "by",
  "from",
  "the",
  "a",
  "an",
  "at",
  "as",
  "set",
]);

function titleCaseToken(token: string): string {
  return token
    .split("-")
    .map((part) =>
      part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ""
    )
    .join("-");
}

export function brandifyCjTitle(rawTitle: string): string {
  let cleaned = rawTitle;
  SPAM_WORDS.forEach((word) => {
    cleaned = cleaned.replace(new RegExp(`\\b${word}\\b`, "gi"), "");
  });
  cleaned = cleaned
    .replace(/[^a-zA-Z0-9\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const words = cleaned
    .split(" ")
    .filter(Boolean)
    .slice(0, 6);

  while (
    words.length > 2 &&
    TRAILING_STOP_WORDS.has(words[words.length - 1].toLowerCase()) &&
    words[words.length - 1].toLowerCase() !== "set"
  ) {
    words.pop();
  }

  const formatted = words.map(titleCaseToken).join(" ").trim();
  if (!formatted) return "Signature Everyday Essential";
  return /^signature\b/i.test(formatted) ? formatted : `Signature ${formatted}`;
}

function mapCountryCode(country: string): string {
  const c = country.toLowerCase();
  if (c.includes("united states") || c === "us" || c === "usa") return "US";
  if (c.includes("united kingdom") || c === "uk" || c === "gb") return "GB";
  if (c.includes("australia") || c === "au") return "AU";
  if (c.includes("canada") || c === "ca") return "CA";
  return "US";
}

export async function createCjOrder(
  order: Order,
  catalog: Product[]
): Promise<{ cjOrderId: string }> {
  const token = await getCjToken();

  const productsPayload = order.items.map((item) => {
    const prod = catalog.find((p) => p.id === item.productId);
    return {
      vid: prod?.supplierSku || item.productId,
      quantity: item.quantity,
    };
  });

  const res = await fetch(`${CJ_BASE}/shopping/order/createOrderV2`, {
    method: "POST",
    headers: {
      "CJ-Access-Token": token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      orderNumber: order.id,
      shippingZip: order.customer.postalCode || "00000",
      shippingCountryCode: mapCountryCode(order.customer.country),
      shippingCountry: order.customer.country,
      shippingProvince: order.customer.city,
      shippingCity: order.customer.city,
      shippingAddress: order.customer.address,
      shippingCustomerName: order.customer.fullName,
      shippingPhone: order.customer.phone,
      remark:
        "Blind dropshipping order — NO invoices, price tags, or supplier flyers inside parcel.",
      products: productsPayload,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data?.result) {
    throw new Error(data?.message || "CJdropshipping order creation failed.");
  }

  return { cjOrderId: String(data.data?.orderId || data.data || order.id) };
}

export async function fetchCjTracking(
  cjOrderId: string
): Promise<{ trackingNumber?: string; courierName?: string; status?: string }> {
  const token = await getCjToken();
  const res = await fetch(
    `${CJ_BASE}/shopping/order/getOrderDetail?orderId=${encodeURIComponent(
      cjOrderId
    )}`,
    {
      headers: { "CJ-Access-Token": token },
      cache: "no-store",
    }
  );

  const data = await res.json();
  if (!res.ok || !data?.result) {
    throw new Error(data?.message || "Could not fetch tracking from CJ.");
  }

  return {
    trackingNumber: data.data?.trackNumber || undefined,
    courierName: data.data?.logisticName || "CJPacket Express",
    status: data.data?.orderStatus || undefined,
  };
}
