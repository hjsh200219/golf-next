import { kstToday } from '@/lib/utils/date';
import { SCRAPE_HORIZON_DAYS } from '@/lib/utils/scrapeWindow';

export { kstToday };

const DAY_MS = 86400000;

/** Reservable dates D+1..D+30 relative to KST today, as `YYYY-MM-DD` strings. */
export function datesInRange(now: number = Date.now()): string[] {
  return Array.from({ length: SCRAPE_HORIZON_DAYS }, (_, i) => kstToday(now + (i + 1) * DAY_MS));
}

/** Whether `date` (`YYYY-MM-DD`) falls within the D+1..D+30 reservable window. */
export function isDateInRange(date: string, now: number = Date.now()): boolean {
  return datesInRange(now).includes(date);
}
