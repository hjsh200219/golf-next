export const SCRAPE_HORIZON_DAYS = 30;
const NEAR_DAYS = 7;

// Four odd hours per 8h cycle split the remaining 23 days into 6/6/6/5.
// This keeps each single-session chain within the existing seven-date budget.
const FAR_BATCHES = 4;
const BATCH_SIZE = Math.ceil((SCRAPE_HORIZON_DAYS - NEAR_DAYS) / FAR_BATCHES);

export function scrapeWindow(utcHour: number) {
  if (utcHour % 2 === 0) return { startDay: 1, endDay: NEAR_DAYS };

  const batch = Math.floor(utcHour / 2) % FAR_BATCHES;
  const startDay = NEAR_DAYS + 1 + batch * BATCH_SIZE;
  return { startDay, endDay: Math.min(startDay + BATCH_SIZE - 1, SCRAPE_HORIZON_DAYS) };
}
