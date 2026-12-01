import { describe, it, expect } from 'vitest';
import worker from '../src/worker/index';

class EmptyD1Database {
  writes = 0;

  prepare(_query: string) {
    const statement: any = {
      bind: () => statement,
      first: async () => null,
      all: async () => ({ results: [] }),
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
    const db = new EmptyD1Database();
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
});
