// Product configuration types and shared store labels.
// The live catalog must come from D1; keep no placeholder/demo products here.

export interface StorefrontImage {
  id: number;
  url: string;
  isActive: boolean;
  fit?: "contain" | "cover";
  scale?: number;
}

export interface StorefrontModel {
  id: string;
  name: string;
  colors: string[];
  stock: number;
  colorsRaw?: string;
}

export interface StorefrontProduct {
  id: string;
  isPublished: boolean;
  storeName: string;
  category: string;
  productName: string;
  nameAr: string;
  tagline: string;
  description: string;
  priceIQD: number;
  basePriceIQD: number;
  compareAtPriceIQD: number;
  features: string[];
  images: StorefrontImage[];
  models: StorefrontModel[];
}

export interface PromiseItem {
  id: string;
  icon: "truck" | "shield-check" | "clock3" | "star" | "package" | "check";
  title: string;
  subtitle: string;
}

export const DEFAULT_PROMISES: PromiseItem[] = [
  {
    id: "promise-1",
    icon: "truck",
    title: "تأكيد مباشر وتوصيل مجاني",
    subtitle: "مندوبنا يتواصل وياك ويصل لباب بيتك مجاناً"
  },
  {
    id: "promise-2",
    icon: "shield-check",
    title: "فحص ومعاينة قبل الدفع",
    subtitle: "افتح الطرد وافحص الساعة كاملة قبل تسليم المبلغ"
  },
  {
    id: "promise-3",
    icon: "clock3",
    title: "ماكينة صامتة 100%",
    subtitle: "حركة كوارتز انسيابية ناعمة بدون دقات مزعجة"
  }
];

export const STORE_CONFIG = {
  storeName: "الواحة للهداية",
  subtitle: "ساعات جدارية فاخرة",
  tagline: "ساعات جدارية بتفاصيل تختارها بعناية",
  currencyAr: "د.ع",
};

/** No built-in catalog: products are managed in the database/admin panel. */
export const PRODUCTS: StorefrontProduct[] = [];

/** Treat missing, invalid, fractional-below-one, or negative stock as unavailable. */
export function getAvailableStock(stock: unknown): number {
  if (typeof stock !== "number" && typeof stock !== "string") return 0;
  if (typeof stock === "string" && stock.trim() === "") return 0;
  const parsed = Number(stock);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, Math.floor(parsed));
}

export function formatIQD(value: number | null): string {
  if (value === null || value === undefined) return "يُضاف السعر من لوحة الإدارة";
  return `${new Intl.NumberFormat("ar-IQ", { maximumFractionDigits: 0 }).format(value)} د.ع`;
}

/**
 * Computes price based on a product, unit price, or ID in the provided catalog.
 * Flat pricing: total = basePrice * quantity. Unknown product IDs have no price.
 */
export function calculateOrderPrice(
  productOrIdOrPrice: string | StorefrontProduct | number,
  quantity: number,
  catalog: StorefrontProduct[] = PRODUCTS
): {
  unitPriceIQD: number;
  totalPriceIQD: number;
} {
  let basePrice = 0;
  if (typeof productOrIdOrPrice === "number") {
    basePrice = productOrIdOrPrice;
  } else if (typeof productOrIdOrPrice === "object" && productOrIdOrPrice !== null) {
    basePrice = productOrIdOrPrice.priceIQD;
  } else if (typeof productOrIdOrPrice === "string") {
    basePrice = catalog.find((product) => product.id === productOrIdOrPrice)?.priceIQD ?? 0;
  }

  const qty = Math.max(1, Math.min(50, Math.floor(quantity)));
  const unitPriceIQD = basePrice;
  const totalPriceIQD = unitPriceIQD * qty;

  return {
    unitPriceIQD,
    totalPriceIQD
  };
}
