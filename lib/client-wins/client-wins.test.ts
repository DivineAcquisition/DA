import { describe, expect, it } from 'vitest';
import { parseClientWin } from './payload';
import { parseWinSignature, signWin, verifyWinSignature } from './signature';
import { winLetter } from './mail';
import { winSource } from './sources';

const body = {
  client: 'bay-area-cleaning-pros',
  event: 'booking.paid',
  external_id: '6a1d3c1e-0000-4000-8000-000000000001',
  booking_code: 'BACP-7K2M9Q',
  paid_at: '2026-12-08T16:04:00Z',
  amount: 289.5,
  deposit_paid: 144.75,
  balance_due: 144.75,
  service: 'Deep Clean',
  service_type: 'deep',
  frequency: 'one_time',
  is_recurring: false,
  home_size: '1,500–2,000 sq ft',
  service_date: '2026-12-12',
  service_time: '9:00 AM - 11:00 AM',
  customer_name: 'Jordan Reyes',
  customer_email: 'Jordan@Example.com',
  customer_phone: '(281) 555-0142',
  city: 'Baytown',
  state: 'TX',
  zip: '77521',
  booking_source: 'web',
  attribution: { utm_source: 'facebook', utm_medium: 'paid', utm_campaign: 'deep-clean-dec', meta_click: true },
};

describe('client win signature', () => {
  const secret = 'shared-secret';
  const raw = JSON.stringify(body);
  const now = 1_796_000_000_000;
  const t = String(now / 1000);

  it('accepts a fresh, correct signature', () => {
    const header = `t=${t},v1=${signWin(secret, t, raw)}`;
    expect(verifyWinSignature({ secret, header, body: raw, nowMs: now })).toBe(true);
  });

  it('refuses a changed body, a wrong secret, or an old timestamp', () => {
    const header = `t=${t},v1=${signWin(secret, t, raw)}`;
    expect(verifyWinSignature({ secret, header, body: `${raw} `, nowMs: now })).toBe(false);
    expect(verifyWinSignature({ secret: 'other', header, body: raw, nowMs: now })).toBe(false);
    expect(verifyWinSignature({ secret, header, body: raw, nowMs: now + 301_000 })).toBe(false);
    expect(verifyWinSignature({ secret: '', header, body: raw, nowMs: now })).toBe(false);
  });

  it('only parses the t=…,v1=… form', () => {
    expect(parseWinSignature('abc')).toBeNull();
    expect(parseWinSignature(`t=${t},v1=xyz`)).toBeNull();
  });
});

describe('client win payload', () => {
  it('only Bay Area Cleaning Pros reports wins', () => {
    expect(winSource('bay-area-cleaning-pros')?.secretEnv).toBe('BACP_WINS_WEBHOOK_SECRET');
    expect(winSource('someone-else')).toBeNull();
  });

  it('accepts only paid bookings', () => {
    const events = winSource('bay-area-cleaning-pros')!.events;
    expect(parseClientWin({ ...body, event: 'lead.created' }, events)).toEqual({
      ok: false,
      error: 'only paid bookings are accepted',
    });
    expect(parseClientWin({ ...body, external_id: '' }, events).ok).toBe(false);
  });

  it('normalises a paid booking', () => {
    const parsed = parseClientWin(body, winSource('bay-area-cleaning-pros')!.events);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.win).toMatchObject({
      externalId: body.external_id,
      reference: 'BACP-7K2M9Q',
      amount: 289.5,
      collected: 144.75,
      customerEmail: 'jordan@example.com',
      serviceDate: '2026-12-12',
      region: 'TX',
      attribution: { utm_source: 'facebook', meta_click: true },
    });
  });
});

describe('win email', () => {
  it('tells the operators who paid, for what, and where it came from', () => {
    const parsed = parseClientWin(body, ['booking.paid']);
    if (!parsed.ok) throw new Error(parsed.error);
    const mail = winLetter({ clientName: 'Bay Area Cleaning Pros', win: parsed.win });
    expect(mail.subject).toBe('Win: Deep Clean · $289.50 — Bay Area Cleaning Pros');
    expect(mail.text).toContain('Jordan just paid for a Deep Clean with Bay Area Cleaning Pros ($289.50).');
    expect(mail.text).toContain('Collected today: $144.75');
    expect(mail.text).toContain('Source: facebook / paid / deep-clean-dec');
    expect(mail.html).toContain('BACP-7K2M9Q');
  });
});
