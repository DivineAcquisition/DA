import { createHash, randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';

import { HONEYPOT_FIELD } from '@/lib/site/forms';
import { parseProjectApplication, submissionTiming } from '@/lib/site/project-application';
import { recentApplicationCount, recordProjectApplication } from '@/lib/site/project-application-server';
import { createRateLimiter } from '@/lib/site/site-events';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store' };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FAILED =
  'We could not submit your application just now. Please try again in a moment, or email malik@divineacquisition.io.';
const TOO_MANY =
  'We have received several submissions from your connection. Please wait a few minutes and try again, or email malik@divineacquisition.io.';

/** 6 attempts per 10 minutes per connection, per server instance. */
const limited = createRateLimiter(6, 10 * 60_000);
/** Stored applications per connection per hour, across instances. */
const STORED_PER_HOUR = 10;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function hashIp(ip: string): string {
  const salt = process.env.SITE_IP_HASH_SALT?.trim() || 'divine-acquisition-site-project-v1';
  return createHash('sha256').update(`${salt}|${ip}`).digest('hex').slice(0, 32);
}

/** A quiet success: bots and too-fast scripts are told it worked, and nothing is stored. */
function quiet() {
  return json({ ok: true, applicationId: null, next: 'received', duplicate: false });
}

/**
 * Project application from divineacquisition.io/discuss.
 *
 * 200 {ok: true, applicationId, next: 'book' | 'received', duplicate}
 * 400 {ok: false, error, field?, fields?}  invalid JSON or invalid answers
 * 429 {ok: false, error}                   rate limited
 * 503 {ok: false, error}                   not stored; safe to retry with the same submissionId
 *
 * The internal classification and rationale never leave the server.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid request.' }, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ ok: false, error: 'Invalid request.' }, 400);
  const record = body as Record<string, unknown>;

  if (typeof record[HONEYPOT_FIELD] === 'string' && record[HONEYPOT_FIELD].trim()) return quiet();
  if (submissionTiming(record) === 'too_fast') return quiet();

  const parsed = parseProjectApplication(record);
  if (!parsed.ok) {
    if (parsed.error === 'honeypot') return quiet();
    return json(parsed, 400);
  }

  const ipHash = hashIp(clientIp(request));
  if (limited(ipHash)) return json({ ok: false, error: TOO_MANY }, 429);
  const stored = await recentApplicationCount(ipHash, 60);
  if (stored !== null && stored >= STORED_PER_HOUR) return json({ ok: false, error: TOO_MANY }, 429);

  const submissionId = typeof record.submissionId === 'string' && UUID.test(record.submissionId) ? record.submissionId : randomUUID();
  const page = typeof record.page === 'string' && record.page.startsWith('/') ? record.page.split(/[?#]/)[0].slice(0, 200) : '/discuss';

  const recorded = await recordProjectApplication(parsed.value, {
    submissionId,
    attribution: record.attribution,
    page,
    userAgent: request.headers.get('user-agent') ?? '',
    ipHash,
  });
  if (!recorded.ok) return json({ ok: false, error: FAILED }, 503);

  return json({ ok: true, applicationId: recorded.applicationId, next: recorded.next, duplicate: recorded.duplicate });
}
