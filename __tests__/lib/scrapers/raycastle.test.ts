import { afterEach, expect, it, vi } from 'vitest';
import RayCastleScraper from '@/lib/scrapers/raycastle';
import type { LoginCredentials } from '@/lib/scrapers/base';

afterEach(() => vi.unstubAllGlobals());

function mockPage(...dates: string[]) {
  return mockCells(dates.map(date =>
    `<td><a onclick="fnLoginMove(${date});"><p>09:58</p></a></td>`
  ).join(''));
}

function mockCells(cells: string) {
  const html = `<table class="timeTbl"><tr><th>Castle</th></tr></table>
    <table class="timeScroll"><tr>${cells}</tr></table>`;
  const request = vi.fn(async (_url: RequestInfo | URL) => new Response(html));
  vi.stubGlobal('fetch', request);
  return request;
}

it('succeeds with no tee times when the course has no available slots', async () => {
  mockCells('<td colspan="6">현재 예약 가능한 시간이 없습니다.</td>');
  const result = await new RayCastleScraper('20261221', {} as LoginCredentials).run();
  expect(result).toMatchObject({ success: true, teeTimes: [] });
});

it('keeps only valid HH:MM and HHMM cells after removing whitespace', async () => {
  mockCells(`<td>마감</td><td>09:50 마감</td><td>24:00</td><td>0960</td>
    <td>09 : 50</td><td>1 305</td>`);
  const result = await new RayCastleScraper('20261222', {} as LoginCredentials).run();
  expect(result).toMatchObject({ success: true, teeTimes: [{ teeoff: '09:50' }, { teeoff: '13:05' }] });
});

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
