import { NextResponse } from 'next/server';
import { SCRAPE_HORIZON_DAYS } from '@/lib/utils/scrapeWindow';

export function GET() {
  return NextResponse.json(
    { horizonDays: SCRAPE_HORIZON_DAYS },
    { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
  );
}
