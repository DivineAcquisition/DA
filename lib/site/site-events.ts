/**
 * Validation for the first-party measurement beacon (POST /api/site/events),
 * sent by app/site/components/analytics.ts. Events are anonymous: anything
 * that looks like an email is dropped, strings are capped, and only known
 * event names are kept. Nothing in this file touches the network.
 */

import type { SiteEvent } from '@/app/site/components/analytics';

/** Every SiteEvent, and nothing else. The Record type fails to compile if the two drift apart. */
const EVENT_NAMES: Record<SiteEvent, true> = {
  page_view: true,
  cta_click: true,
  nav_open: true,
  capability_view: true,
  function_view: true,
  architecture_layer_view: true,
  challenge_toggle: true,
  demo_run: true,
  demo_pause: true,
  demo_reset: true,
  demo_step: true,
  demo_approval: true,
  demo_complete: true,
  application_start: true,
  application_step: true,
  application_submit_attempt: true,
  application_completed: true,
  application_failed: true,
  booking_view: true,
  insight_open: true,
  video_open: true,
};

export const SITE_EVENT_NAMES = Object.keys(EVENT_NAMES) as SiteEvent[];

/** The largest beacon body accepted, in characters. */
export const MAX_EVENT_BODY = 4096;
export const MAX_PROPS = 12;

export type SiteEventRow = {
  session: string | null;
  name: SiteEvent;
  path: string | null;
  props: Record<string, string | number | boolean>;
  channel: string | null;
  campaign: string | null;
};

const EMAIL_LIKE = /[^\s@]+@[^\s@]+\.[^\s@]+/;

export function isSiteEvent(value: unknown): value is SiteEvent {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(EVENT_NAMES, value);
}

function clean(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
  if (!text || EMAIL_LIKE.test(text)) return null;
  return text;
}

function path(value: unknown): string | null {
  const text = clean(value, 400);
  if (!text || !text.startsWith('/')) return null;
  return text.split(/[?#]/)[0].slice(0, 200) || null;
}

function props(value: unknown): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (Object.keys(out).length >= MAX_PROPS) break;
    if (!/^[A-Za-z0-9_]{1,40}$/.test(key)) continue;
    if (typeof raw === 'boolean') out[key] = raw;
    else if (typeof raw === 'number' && Number.isFinite(raw)) out[key] = raw;
    else if (typeof raw === 'string') {
      const text = clean(raw, 120);
      if (text) out[key] = text;
    }
  }
  return out;
}

/** The row to store, or null when the body is not a valid event. */
export function parseSiteEvent(body: unknown): SiteEventRow | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const record = body as Record<string, unknown>;
  if (!isSiteEvent(record.name)) return null;
  const session = clean(record.session, 64);
  const channel = clean(record.channel, 32)?.toLowerCase() ?? null;
  return {
    session: session && /^[A-Za-z0-9-]{1,64}$/.test(session) ? session : null,
    name: record.name,
    path: path(record.path),
    props: props(record.props),
    channel: channel && /^[a-z_]{1,32}$/.test(channel) ? channel : null,
    campaign: clean(record.campaign, 120),
  };
}

/** Parses the raw beacon text (sent as a JSON Blob or text/plain). */
export function parseSiteEventText(raw: string): SiteEventRow | null {
  if (!raw || raw.length > MAX_EVENT_BODY) return null;
  try {
    return parseSiteEvent(JSON.parse(raw));
  } catch {
    return null;
  }
}

/**
 * A small sliding-window limiter kept in memory. Each server instance has its
 * own, so it limits bursts rather than enforcing an exact global count.
 * Returns true when the key is over the limit (and records the attempt).
 */
export function createRateLimiter(limit: number, windowMs: number, maxKeys = 5000) {
  const hits = new Map<string, number[]>();
  return function limited(key: string, now = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs);
    recent.push(now);
    hits.delete(key);
    hits.set(key, recent);
    if (hits.size > maxKeys) {
      const oldest = hits.keys().next().value;
      if (oldest !== undefined) hits.delete(oldest);
    }
    return recent.length > limit;
  };
}
