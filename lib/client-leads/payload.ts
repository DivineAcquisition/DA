/** A lead reported by a client system (today: a Facebook Lead Ads lead from BACP), normalised for client_lead. */
export type ClientLead = {
  event: string;
  externalId: string;
  channel: string | null;
  createdAt: string;
  isTest: boolean;
  fullName: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
  platform: string | null;
  isOrganic: boolean | null;
  pageId: string | null;
  formId: string | null;
  formName: string | null;
  campaignId: string | null;
  campaignName: string | null;
  adsetId: string | null;
  adsetName: string | null;
  adId: string | null;
  adName: string | null;
  answers: Record<string, string>;
};

function text(value: unknown, max = 200): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function isoTime(value: unknown): string {
  const v = text(value, 40);
  const parsed = v ? Date.parse(v) : NaN;
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : new Date().toISOString();
}

function answers(value: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (Object.keys(out).length >= 50 || !/^[a-z0-9_]{1,80}$/.test(key)) continue;
    const v = text(raw, 500);
    if (v) out[key] = v;
  }
  return out;
}

export function parseClientLead(
  body: unknown,
  allowedEvents: readonly string[],
): { ok: true; lead: ClientLead } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') return { ok: false, error: 'invalid body' };
  const b = body as Record<string, unknown>;

  const event = text(b.event, 40) ?? '';
  if (!allowedEvents.includes(event)) return { ok: false, error: 'only new leads are accepted' };

  const externalId = text(b.external_id, 100);
  if (!externalId) return { ok: false, error: 'external_id is required' };

  const email = text(b.email, 320)?.toLowerCase() ?? null;
  const phone = text(b.phone, 40);
  if (!email && !phone) return { ok: false, error: 'a lead needs an email or a phone number' };

  return {
    ok: true,
    lead: {
      event,
      externalId,
      channel: text(b.source, 60),
      createdAt: isoTime(b.created_at),
      isTest: b.is_test === true,
      fullName: text(b.full_name, 160),
      firstName: text(b.first_name, 80),
      lastName: text(b.last_name, 80),
      email,
      phone,
      city: text(b.city, 80),
      region: text(b.state, 40),
      postalCode: text(b.zip, 10),
      platform: text(b.platform, 20),
      isOrganic: typeof b.is_organic === 'boolean' ? b.is_organic : null,
      pageId: text(b.page_id, 40),
      formId: text(b.form_id, 40),
      formName: text(b.form_name, 160),
      campaignId: text(b.campaign_id, 40),
      campaignName: text(b.campaign_name, 200),
      adsetId: text(b.adset_id, 40),
      adsetName: text(b.adset_name, 200),
      adId: text(b.ad_id, 40),
      adName: text(b.ad_name, 200),
      answers: answers(b.answers),
    },
  };
}
