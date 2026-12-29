import { DepartmentSlug } from "@/types/store";

export interface DepartmentConfig {
  slug: DepartmentSlug;
  name: string;
  shortLabel: string;
  icon: string;
  bannerImage: string;
  featuredImage: string;
  headline: string;
  subtitle: string;
  seoGuideTitle: string;
  seoGuideBody: string;
  subcategories: string[];
}

export const DEPARTMENTS: DepartmentConfig[] = [
  {
    slug: "mens",
    name: "Men's Apparel",
    shortLabel: "Men",
    icon: "/images/icons/jacket.svg",
    bannerImage: "/images/mens-banner.jpg",
    featuredImage: "/images/products/jacket-3.jpg",
    headline: "Men's Tailored Outerwear & Daily Layers",
    subtitle:
      "Weather-resistant bombers, breathable woven shirts, and athletic essentials built for modern commutes across NY, London, Sydney & Toronto.",
    seoGuideTitle: "Engineered for Four-Season Versatility",
    seoGuideBody:
      "Every piece in our Men's Apparel collection combines structured tailoring with technical weather protection. From matte pebble-grain bombers to breathable combed-cotton shirting, our silhouettes are pre-tested for true-to-size US/UK fit and effortless layering.",
    subcategories: ["Outerwear & Jackets", "Tailored Shirts", "Active Shorts"],
  },
  {
    slug: "womens",
    name: "Women's Edit",
    shortLabel: "Women",
    icon: "/images/icons/dress.svg",
    bannerImage: "/images/womens-banner.jpg",
    featuredImage: "/images/products/clothes-1.jpg",
    headline: "Women's Contemporary Wardrobe & Occasion Edit",
    subtitle:
      "Effortless linen-blend blouses, sculpted evening silhouettes, and soft everyday staples.",
    seoGuideTitle: "Refined Silhouettes Without Traditional Retail Markups",
    seoGuideBody:
      "Curated for day-to-evening versatility, our Women's Edit pairs breathable natural-blend fabrics with timeless cuts. Each garment arrives steam-finished in protective packaging with hassle-free 30-day size exchanges.",
    subcategories: ["Blouses & Tops", "Evening & Occasion", "Knitwear & Layers"],
  },
  {
    slug: "footwear",
    name: "Signature Footwear",
    shortLabel: "Footwear",
    icon: "/images/icons/shoes.svg",
    bannerImage: "/images/banner-2.jpg",
    featuredImage: "/images/products/sports-1.jpg",
    headline: "CloudKnit Runners & Hand-Burnished Dress Footwear",
    subtitle:
      "12-hour cushioned insoles meet featherlight knit runners and British-inspired formal derbies.",
    seoGuideTitle: "Built From the Ground Up for All-Day Comfort",
    seoGuideBody:
      "Whether logging 15,000 steps on city pavement or stepping into formal meetings, our Footwear range pairs high-rebound EVA cushioning with slip-resistant carbon-rubber outsoles.",
    subcategories: [
      "Performance Runners",
      "Hand-Burnished Dress",
      "Everyday Casual",
    ],
  },
  {
    slug: "watches-jewelry",
    name: "Watches & Jewelry",
    shortLabel: "Watches & Jewelry",
    icon: "/images/icons/watch.svg",
    bannerImage: "/images/electronics-banner-1.jpg",
    featuredImage: "/images/products/watch-1.jpg",
    headline: "Precision Timepieces, 18K Vermeil & Leather Goods",
    subtitle:
      "316L stainless steel chronographs, hypoallergenic 18K PVD jewelry, and reversible full-grain belts.",
    seoGuideTitle: "Gift-Ready Craftsmanship Built to Last",
    seoGuideBody:
      "Our Watches & Jewelry department uses 316L surgical-grade steel, hardened mineral crystal, and tarnish-resistant 18K gold PVD plating—shipped inside collector boxes and suede pouches ready for gifting.",
    subcategories: [
      "Chronograph Watches",
      "18K Plated Jewelry",
      "Leather Goods",
    ],
  },
  {
    slug: "grooming-scent",
    name: "Fragrance & Care",
    shortLabel: "Fragrance & Care",
    icon: "/images/icons/perfume.svg",
    bannerImage: "/images/banner-3.jpg",
    featuredImage: "/images/products/perfume.jpg",
    headline: "Extrait De Parfum & Botanical Daily Care",
    subtitle:
      "Long-lasting woody-amber fragrances and clean sulfate-free botanical hair & body rituals.",
    seoGuideTitle: "Clean Formulations, 10+ Hour Longevity",
    seoGuideBody:
      "Formulated without parabens or phthalates, our small-batch Extraits and botanical grooming essentials ship directly from hazmat-cleared US & UK hubs for fast doorstep delivery.",
    subcategories: ["Eau De Parfum", "Botanical Hair & Body"],
  },
];

export function getDepartmentBySlug(
  slug?: string
): DepartmentConfig | undefined {
  if (!slug) return undefined;
  return DEPARTMENTS.find((d) => d.slug === slug.toLowerCase());
}
