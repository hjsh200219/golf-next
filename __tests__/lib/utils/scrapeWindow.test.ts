import { expect, it } from 'vitest';
import { scrapeWindow } from '@/lib/utils/scrapeWindow';

it('covers all 30 offsets every eight hours with at most seven dates per run', () => {
  for (let hour = 0; hour < 24; hour++) {
    const expected = [[8, 13], [14, 19], [20, 25], [26, 30]];
    const [startDay, endDay] = hour % 2 ? expected[Math.floor((hour % 8) / 2)] : [1, 7];
    expect(scrapeWindow(hour)).toEqual({ startDay, endDay });
  }
});
