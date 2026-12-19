import { afterEach, expect, it, vi } from 'vitest';
import RayCastleScraper from '@/lib/scrapers/raycastle';
import type { LoginCredentials } from '@/lib/scrapers/base';

afterEach(() => vi.unstubAllGlobals());

function mockPage(...dates: string[]) {
  const html = `<table class="timeTbl"><tr><th>Castle</th></tr></table>
    <table class="timeScroll"><tr>${dates.map(date =>
      `<td><a onclick="fnLoginMove(${date});"><p>09:58</p></a></td>`
    ).join('')}</tr></table>`;
  const request = vi.fn(async (_url: RequestInfo | URL) => new Response(html));
  vi.stubGlobal('fetch', request);
  return request;
}

it('requests the selected day with the site’s compact date parameter', async () => {
  const request = mockPage('20261222');
  const result = await new RayCastleScraper('2026-12-22', {} as LoginCredentials).run();
  expect(String(request.mock.calls[0][0])).toContain('?date=20261222');
  expect(result).toMatchObject({
    success: true,
    teeTimes: [{ date: '2026-12-22', course: 'Castle', teeoff: '09:58' }],
  });
});

it('fails the entire scrape if even one slot belongs to another day', async () => {
  mockPage('20261222', '20261220');
  const result = await new RayCastleScraper('20261222', {} as LoginCredentials).run();
  expect(result).toMatchObject({ success: false, teeTimes: [], error: expect.stringContaining('20261220') });
});
