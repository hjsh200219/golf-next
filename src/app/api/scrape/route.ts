import { NextRequest, NextResponse } from 'next/server';
import { waitUntil } from '@vercel/functions';
import { createAdminClient } from '@/lib/supabase/server';
import { createLogger } from '@/lib/logger';

const log = createLogger('scrape');

// Clubs whose login breaks under concurrent per-date scrapes, so their dates are
// dispatched one at a time (one chain per club). onetheclub: single live session,
// 7 parallel dates → 6 blank 본진 lists (2026-10-17). skyvalley: overlapping
// logins get loginChk success:"E" → 7 parallel dates → 6 empty lists (2026-11-21).
// pinestone·namchuncheon_new (holeinonecloud): one session per account — overlapping
// logins get FN_COMMON_001, a newer login kicks the older token (FM_LOGIN_002).
const SINGLE_SESSION_CLUBS = new Set(['onetheclub', 'skyvalley', 'pinestone', 'namchuncheon_new']);

// Serial chain: up to 7 dates per cron run × ~25s of onetheclub scraping must outlive the
// response, so give waitUntil room beyond the platform default.
export const maxDuration = 800;

function validateApiKey(request: NextRequest): boolean {
  const headerKey = request.headers.get('x-api-key');
  const envKey = process.env.SCRAPE_API_KEY;

  if (!envKey) {
    log.error('SCRAPE_API_KEY env var is not set');
    return false;
  }

  return headerKey === envKey;
}

export async function POST(request: NextRequest) {
  if (!validateApiKey(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { dates?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { dates } = body;

  if (!Array.isArray(dates) || dates.length === 0) {
    return NextResponse.json(
      { error: 'dates is required and must be a non-empty array of YYYY-MM-DD strings' },
      { status: 400 },
    );
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  const invalidDates = (dates as unknown[]).filter(
    (d) => typeof d !== 'string' || !dateRegex.test(d as string),
  );
  if (invalidDates.length > 0) {
    return NextResponse.json(
      { error: 'All dates must be in YYYY-MM-DD format', invalid: invalidDates },
      { status: 400 },
    );
  }

  const validDates = dates as string[];

  try {

    const supabase = createAdminClient();

    // Fetch all active clubs
    const { data: clubs, error: clubsError } = await supabase
      .from('golf_clubs')
      .select('id, name, scraper_type')
      .eq('is_active', true);

    if (clubsError) {
      log.error('Failed to fetch clubs', { error: clubsError.message });
      return NextResponse.json(
        { error: 'Failed to fetch active clubs' },
        { status: 500 },
      );
    }

    if (!clubs || clubs.length === 0) {
      return NextResponse.json(
        { error: 'No active clubs found' },
        { status: 404 },
      );
    }

    const baseUrl = process.env.APP_URL ?? 'http://localhost:3000';
    const triggerClub = (jobId: number, clubId: string, date: string) =>
      fetch(`${baseUrl}/api/scrape/club`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.SCRAPE_API_KEY ?? '',
        },
        body: JSON.stringify({ jobId, clubId, date }),
      }).catch((err) => {
        log.error(`Failed to trigger scraper for club ${clubId}, date ${date}`, { error: err instanceof Error ? err.message : String(err) });
      });

    // Create a scrape_job record for each date
    const jobIds: number[] = [];
    const pendingFetches: Promise<unknown>[] = [];
    const serialQueue: { jobId: number; clubId: string; date: string }[] = [];

    for (const date of validDates) {
      const { data: job, error: jobError } = await supabase
        .from('scrape_jobs')
        .insert({
          date,
          status: 'pending',
          total_clubs: clubs.length,
          completed_clubs: 0,
          failed_clubs: [],
          started_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (jobError || !job) {
        log.error(`Failed to create job for date ${date}`, { error: jobError?.message });
        return NextResponse.json(
          { error: `Failed to create scrape job for date ${date}` },
          { status: 500 },
        );
      }

      jobIds.push(job.id);

      // Insert club result placeholders
      const clubResults = clubs.map((club) => ({
        job_id: job.id,
        club_id: club.id,
        status: 'pending',
        tee_time_count: 0,
      }));

      const { error: resultsError } = await supabase
        .from('scrape_club_results')
        .insert(clubResults);

      if (resultsError) {
        log.error(`Failed to insert club results for job ${job.id}`, { error: resultsError.message });
        // Non-fatal — job was created, continue
      }

      // Dispatch all club scrapes. Don't await responses — each
      // /api/scrape/club runs as its own serverless function on Vercel.
      // We collect the promises so they stay referenced in the event loop.
      for (const club of clubs) {
        if (SINGLE_SESSION_CLUBS.has(club.id)) {
          serialQueue.push({ jobId: job.id, clubId: club.id, date });
        } else {
          pendingFetches.push(triggerClub(job.id, club.id, date));
        }
      }

      // Update job status to running
      await supabase
        .from('scrape_jobs')
        .update({ status: 'running' })
        .eq('id', job.id);
    }

    // /api/scrape/club responds only after its scrape finishes, so awaiting
    // each trigger serialises the logins. triggerClub never rejects.
    // One chain per club: a slow onetheclub chain must not delay skyvalley.
    const chains = new Map<string, Promise<unknown>>();
    for (const t of serialQueue) {
      const prev = chains.get(t.clubId) ?? Promise.resolve();
      chains.set(t.clubId, prev.then(() => triggerClub(t.jobId, t.clubId, t.date)));
    }
    pendingFetches.push(...chains.values());

    // Keep the function alive until the trigger fetches flush WITHOUT blocking
    // the response on them. Each /api/scrape/club runs as its own serverless
    // function and scrapes synchronously before responding, so awaiting their
    // responses here bounded this route — and the cron caller that awaits it —
    // by the SLOWEST club, tripping Vercel's 60s maxDuration (504) on a slow
    // tail. waitUntil hands the settle to the platform so dispatch returns
    // immediately; the club functions keep running and persist independently.
    waitUntil(Promise.allSettled(pendingFetches));

    return NextResponse.json(
      {
        jobIds,
        dates: validDates,
        totalClubs: clubs.length,
        message: `Scrape jobs created for ${validDates.length} date(s) across ${clubs.length} club(s)`,
      },
      { status: 201 },
    );
  } catch (err) {
    log.error('Unexpected error', { error: err instanceof Error ? err.message : String(err) });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
