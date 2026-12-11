import { createHash } from 'node:crypto';

import { createRateLimiter, parseSiteEventText } from '@/lib/site/site-events';
import { serviceRoleClient } from '@/lib/workspace/db';

export const dynamic = 'force-dynamic';

/** 120 events per minute per connection, per server instance. */
const limited = createRateLimiter(120, 60_000);

function noContent() {
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

function connectionKey(request: Request): string {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip')?.trim() || 'unknown';
  return createHash('sha256').update(ip).digest('hex').slice(0, 24);
}

/**
 * First-party measurement beacon (app/site/components/analytics.ts). Always
 * answers 204 with no body: measurement must never error the page, even when
 * the event is invalid, rate limited, or the table is not there yet.
 */
export async function POST(request: Request) {
  try {
    if (limited(connectionKey(request))) return noContent();
    const row = parseSiteEventText(await request.text());
    if (!row) return noContent();
    const db = serviceRoleClient();
    if (!db) return noContent();
    const { error } = await db.from('site_event').insert(row);
    if (error) console.warn('[site:events] insert failed', error.code ?? error.message);
  } catch {
    // Ignore: see above.
  }
  return noContent();
}
