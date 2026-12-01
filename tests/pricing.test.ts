import { describe, it, expect } from 'vitest';
import { calculateOrderPrice, type StorefrontProduct } from '../src/config/products';

const product: StorefrontProduct = {
  id: 'pricing-fixture',
  isPublished: true,
  storeName: 'الواحة للهداية',
  category: 'ساعة جدارية',
  productName: 'ساعة اختبار التسعير',
  nameAr: 'ساعة اختبار التسعير',
  tagline: '',
  description: '',
  priceIQD: 32000,
  basePriceIQD: 32000,
  compareAtPriceIQD: 0,
  features: [],
  images: [],
  models: [],
};
const catalog = [product];

describe('Pricing Recomputation', () => {
  it('correctly calculates price for single unit', () => {
    const pricing = calculateOrderPrice(product.id, 1, catalog);
    expect(pricing.unitPriceIQD).toBe(product.basePriceIQD);
    expect(pricing.totalPriceIQD).toBe(product.basePriceIQD);
  });

  it('keeps flat unit price for 2 units without discount', () => {
    const pricing = calculateOrderPrice(product.id, 2, catalog);
    expect(pricing.unitPriceIQD).toBe(product.basePriceIQD);
    expect(pricing.totalPriceIQD).toBe(product.basePriceIQD * 2);
  });

  it('keeps flat unit price for 3 or more units without discount', () => {
    const pricing = calculateOrderPrice(product.id, 3, catalog);
    expect(pricing.unitPriceIQD).toBe(product.basePriceIQD);
    expect(pricing.totalPriceIQD).toBe(product.basePriceIQD * 3);
  });

  it('clamps invalid or extreme quantities safely', () => {
    const minClamped = calculateOrderPrice(product.id, -5, catalog);
    expect(minClamped.totalPriceIQD).toBe(product.basePriceIQD);

    const maxClamped = calculateOrderPrice(product.id, 999, catalog);
    expect(maxClamped.totalPriceIQD).toBe(product.basePriceIQD * 50);
  });

  it('does not invent a price for a product missing from the catalog', () => {
    expect(calculateOrderPrice('missing-product', 1).totalPriceIQD).toBe(0);
  });
});
