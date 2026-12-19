import { expect, it } from 'vitest';
import { GET } from '@/app/api/meta/route';

it('GET /api/meta returns the scrape horizon with shared cache headers', async () => {
  const response = await GET();
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ horizonDays: 30 });
  expect(response.headers.get('Cache-Control')).toBe('public, s-maxage=3600, stale-while-revalidate=86400');
});
