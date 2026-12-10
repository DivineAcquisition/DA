/** A paid booking reported by a client system, normalised for client_win. */
export type ClientWin = {
  event: string;
  externalId: string;
  reference: string | null;
  wonAt: string;
  amount: number | null;
  collected: number | null;
  balanceDue: number | null;
  currency: string;
  service: string | null;
  serviceType: string | null;
  frequency: string | null;
  isRecurring: boolean;
  homeSize: string | null;
  serviceDate: string | null;
  serviceWindow: string | null;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
  channel: string | null;
  promoCode: string | null;
  attribution: Record<string, string | boolean | null>;
};

function text(value: unknown, max = 200): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function money(value: unknown): number | null {
  const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) return null;
  return Math.round(n * 100) / 100;
}

function isoDate(value: unknown): string | null {
  const v = text(value, 10);
  return v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
}

function isoTime(value: unknown): string {
  const v = text(value, 40);
  const parsed = v ? Date.parse(v) : NaN;
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : new Date().toISOString();
}

const ATTRIBUTION_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'landing_page',
  'referrer',
  // Set when the buyer first came in through a Facebook Lead Ads form (client_lead.external_id).
  'facebook_lead_id',
];

export function parseClientWin(
  body: unknown,
  allowedEvents: readonly string[],
): { ok: true; win: ClientWin } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') return { ok: false, error: 'invalid body' };
  const b = body as Record<string, unknown>;

  const event = text(b.event, 40) ?? '';
  if (!allowedEvents.includes(event)) return { ok: false, error: 'only paid bookings are accepted' };

  const externalId = text(b.external_id, 100);
  if (!externalId) return { ok: false, error: 'external_id is required' };

  const attribution: Record<string, string | boolean | null> = {};
  if (b.attribution && typeof b.attribution === 'object') {
    const a = b.attribution as Record<string, unknown>;
    for (const key of ATTRIBUTION_KEYS) {
      const value = text(a[key], 500);
      if (value) attribution[key] = value;
    }
    if (typeof a.meta_click === 'boolean') attribution.meta_click = a.meta_click;
  }

  return {
    ok: true,
    win: {
      event,
      externalId,
      reference: text(b.booking_code, 40),
      wonAt: isoTime(b.paid_at),
      amount: money(b.amount),
      collected: money(b.deposit_paid),
      balanceDue: money(b.balance_due),
      currency: (text(b.currency, 3) ?? 'USD').toUpperCase(),
      service: text(b.service, 120),
      serviceType: text(b.service_type, 60),
      frequency: text(b.frequency, 40),
      isRecurring: b.is_recurring === true,
      homeSize: text(b.home_size, 80),
      serviceDate: isoDate(b.service_date),
      serviceWindow: text(b.service_time, 60),
      customerName: text(b.customer_name, 160),
      customerEmail: text(b.customer_email, 320)?.toLowerCase() ?? null,
      customerPhone: text(b.customer_phone, 40),
      city: text(b.city, 80),
      region: text(b.state, 40),
      postalCode: text(b.zip, 10),
      channel: text(b.booking_source, 40),
      promoCode: text(b.promo_code, 40),
      attribution,
    },
  };
}
