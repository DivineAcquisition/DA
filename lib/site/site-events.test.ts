import { describe, expect, it } from 'vitest';

import { MAX_EVENT_BODY, SITE_EVENT_NAMES, createRateLimiter, parseSiteEvent, parseSiteEventText } from './site-events';

const BEACON = {
  session: '3b6f0a5e-6d3c-4c2a-9a59-2b1f3f6e7d10',
  name: 'application_step',
  path: '/discuss?utm_source=linkedin',
  props: { step: 2 },
  channel: 'linkedin',
  campaign: 'q1-ops',
};

describe('site event beacon', () => {
  it('accepts a valid beacon and strips the query string', () => {
    expect(parseSiteEvent(BEACON)).toEqual({
      session: BEACON.session,
      name: 'application_step',
      path: '/discuss',
      props: { step: 2 },
      channel: 'linkedin',
      campaign: 'q1-ops',
    });
  });

  it('allows only the known event names', () => {
    expect(SITE_EVENT_NAMES).toContain('booking_view');
    expect(parseSiteEvent({ ...BEACON, name: 'purchase' })).toBeNull();
    expect(parseSiteEvent({ ...BEACON, name: 'toString' })).toBeNull();
    expect(parseSiteEvent(null)).toBeNull();
    expect(parseSiteEvent([])).toBeNull();
  });

  it('drops anything that looks like an email', () => {
    const row = parseSiteEvent({
      ...BEACON,
      path: '/discuss/jane@example.com',
      campaign: 'jane@example.com',
      props: { email: 'jane@example.com', next: 'book' },
    });
    expect(row?.path).toBeNull();
    expect(row?.campaign).toBeNull();
    expect(row?.props).toEqual({ next: 'book' });
  });

  it('caps props at 12 primitive values with safe keys and short strings', () => {
    const props: Record<string, unknown> = { nested: { a: 1 }, list: [1], 'bad key': 'x', nan: Number.NaN, long: 'y'.repeat(500) };
    for (let index = 0; index < 20; index += 1) props[`k${index}`] = index;
    const row = parseSiteEvent({ ...BEACON, props });
    expect(Object.keys(row?.props ?? {})).toHaveLength(12);
    expect(row?.props).not.toHaveProperty('nested');
    expect(row?.props).not.toHaveProperty('list');
    expect(row?.props).not.toHaveProperty('bad key');
    expect(row?.props).not.toHaveProperty('nan');
    expect(String(row?.props.long)).toHaveLength(120);
  });

  it('nulls a malformed session or channel instead of rejecting the event', () => {
    const row = parseSiteEvent({ ...BEACON, session: '<script>', channel: 'Not A Channel!', path: 'relative' });
    expect(row).toMatchObject({ session: null, channel: null, path: null, name: 'application_step' });
  });

  it('parses the raw beacon text and rejects junk or oversized bodies', () => {
    expect(parseSiteEventText(JSON.stringify(BEACON))?.name).toBe('application_step');
    expect(parseSiteEventText('not json')).toBeNull();
    expect(parseSiteEventText('')).toBeNull();
    expect(parseSiteEventText(JSON.stringify({ ...BEACON, campaign: 'x'.repeat(MAX_EVENT_BODY) }))).toBeNull();
  });

  it('rate limits per key within the window', () => {
    const limited = createRateLimiter(2, 1000);
    expect(limited('a', 0)).toBe(false);
    expect(limited('a', 10)).toBe(false);
    expect(limited('a', 20)).toBe(true);
    expect(limited('b', 20)).toBe(false);
    expect(limited('a', 2000)).toBe(false);
  });
});
