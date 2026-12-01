import { describe, it, expect } from 'vitest';
import worker from '../src/worker/index';

class MockD1Database {
  writes = 0;

  constructor(private products: any[] = []) {}

  prepare(query: string) {
    const statement: any = {
      bind: () => statement,
      first: async () => null,
      all: async () => ({ results: query.includes('FROM products') ? this.products : [] }),
      run: async () => {
        this.writes += 1;
        return { success: true };
      },
    };
    return statement;
  }
}

describe('Public product catalog API', () => {
  it('returns an empty D1 catalog without reseeding demo products', async () => {
    const db = new MockD1Database();
    const response = await worker.fetch(
      new Request('https://store.example/api/products'),
      { DB: db } as any,
      { waitUntil: () => undefined } as any,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      success: true,
      products: [],
      source: 'd1',
    });
    expect(db.writes).toBe(0);
  });

  it('rejects orders for a model with zero stock before saving an order', async () => {
    const db = new MockD1Database([{
      id: 'clock-out-of-stock',
      is_published: 1,
      category: 'ساعة جدارية',
      product_name: 'ساعة مخزونها نافد',
      tagline: '',
      description: '',
      price_iqd: 35000,
      compare_at_price_iqd: 0,
      features_json: '[]',
      images_json: '[]',
      models_json: JSON.stringify([
        { id: 'model-empty', name: 'موديل نافد', colors: ['ذهبي'], stock: 0 },
      ]),
    }]);

    const response = await worker.fetch(
      new Request('https://store.example/api/order', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'idempotency-key': 'stock-zero-test',
        },
        body: JSON.stringify({
          name: 'أحمد كريم',
          phone: '07731234567',
          governorate: 'بغداد',
          address: 'شارع فلسطين قرب ساحة بيروت',
          productId: 'clock-out-of-stock',
          modelId: 'model-empty',
          colorId: 'ذهبي',
          quantity: 1,
        }),
      }),
      { DB: db } as any,
      { waitUntil: () => undefined } as any,
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      success: false,
      error: 'نفدت الكمية لهذا الموديل، لا يمكن إتمام الطلب حالياً.',
    });
    expect(db.writes).toBe(0);
  });
});
