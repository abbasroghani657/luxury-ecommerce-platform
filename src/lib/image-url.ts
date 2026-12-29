export function extractImageUrls(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.flatMap((x) => extractImageUrls(x));
  }
  if (typeof raw !== "string") return [];
  const s = raw.trim();
  if (!s) return [];
  if (s.startsWith("[")) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) return extractImageUrls(parsed);
    } catch {
      // fall through to URL regex
    }
  }
  const matches = s.match(/https?:\/\/[^\s"'\]\[,]+/g);
  if (matches && matches.length > 0) return matches;
  if (s.startsWith("/") || s.startsWith("data:image/")) return [s];
  return [];
}

export function normalizeImageUrl(
  raw: unknown,
  fallback = "/images/products/watch-1.jpg"
): string {
  const urls = extractImageUrls(raw);
  return urls[0] || fallback;
}
