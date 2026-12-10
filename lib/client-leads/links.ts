import { randomBytes } from 'node:crypto';
import { appUrl } from '@/lib/apps';
import type { UntypedClient } from '@/lib/workspace/db';

type Db = UntypedClient;

/**
 * Private speed-to-lead links in the new-lead email. Each tap on Call, Text,
 * Email or Mark contacted goes through /l/<token>, which records the touch and
 * then opens the phone, messages or mail app. The token is the credential.
 */
export const LEAD_LINK_TOKEN = /^[0-9a-f]{48}$/;

export const LEAD_ACTIONS = ['call', 'text', 'email', 'contacted'] as const;
export type LeadAction = (typeof LEAD_ACTIONS)[number];

export function leadAction(value: string | null | undefined): LeadAction | null {
  const v = (value ?? '').trim().toLowerCase();
  return (LEAD_ACTIONS as readonly string[]).includes(v) ? (v as LeadAction) : null;
}

export function leadLinkToken(value: string | null | undefined): string | null {
  const token = (value ?? '').trim().toLowerCase();
  return LEAD_LINK_TOKEN.test(token) ? token : null;
}

export type LeadLinks = Record<LeadAction, string | null>;

/** The four button addresses for one token; Call and Text need a phone, Email an address. */
export function leadLinks(
  token: string,
  lead: { phone: string | null; email: string | null },
  base: string = appUrl('admin'),
): LeadLinks {
  const at = (action: LeadAction) => `${base.replace(/\/+$/, '')}/l/${token}?a=${action}`;
  const phone = Boolean(lead.phone && lead.phone.replace(/\D/g, '').length >= 7);
  return {
    call: phone ? at('call') : null,
    text: phone ? at('text') : null,
    email: lead.email ? at('email') : null,
    contacted: at('contacted'),
  };
}

/** Where a tap goes once it is recorded. Mark contacted stays on the page. */
export function actionTarget(action: LeadAction, lead: { phone: string | null; email: string | null }): string | null {
  const dial = lead.phone ? lead.phone.replace(/[^\d+]/g, '') : '';
  if (action === 'call') return dial ? `tel:${dial}` : null;
  if (action === 'text') return dial ? `sms:${dial}` : null;
  if (action === 'email') return lead.email ? `mailto:${lead.email}` : null;
  return null;
}

/** The token for this lead and operator, made on first use. */
export async function ensureLeadLink(db: Db, leadId: string, operatorId: string): Promise<string> {
  const existing = await db
    .from('client_lead_link')
    .select('token')
    .eq('lead_id', leadId)
    .eq('operator_id', operatorId)
    .maybeSingle();
  if (existing.error) throw new Error(`lead link: ${existing.error.message}`);
  if (existing.data?.token) return existing.data.token as string;

  const token = randomBytes(24).toString('hex');
  const inserted = await db
    .from('client_lead_link')
    .upsert({ token, lead_id: leadId, operator_id: operatorId }, { onConflict: 'lead_id,operator_id', ignoreDuplicates: true })
    .select('token')
    .maybeSingle();
  if (inserted.error) throw new Error(`lead link: ${inserted.error.message}`);
  if (inserted.data?.token) return inserted.data.token as string;

  // Lost a race with another delivery: read the one that won.
  const again = await db
    .from('client_lead_link')
    .select('token')
    .eq('lead_id', leadId)
    .eq('operator_id', operatorId)
    .single();
  if (again.error) throw new Error(`lead link: ${again.error.message}`);
  return again.data.token as string;
}

/** "4m 05s", "1h 12m", "38s". */
export function formatSpeed(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds)) return '';
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`;
  return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h`;
}

/** Link checkers and previewers open links without a person; their visits are not contact. */
export function isAutomatedVisitor(userAgent: string | null | undefined): boolean {
  const ua = (userAgent ?? '').toLowerCase();
  if (!ua) return true;
  return /bot|crawl|spider|slurp|headless|preview|scanner|safelinks|proofpoint|mimecast|barracuda|urldefense|facebookexternalhit|curl|wget|python-requests|go-http-client|node-fetch|axios/.test(
    ua,
  );
}

export type TouchResult = {
  recorded: boolean;
  first: boolean;
  firstContactAt: string | null;
  speedSeconds: number | null;
};

/**
 * Record one tap. The first tap on a lead stamps first_contact_at; later taps
 * are kept as touches and leave the stamp alone.
 */
export async function recordLeadTouch(
  db: Db,
  link: { leadId: string; operatorId: string },
  action: LeadAction,
  userAgent: string | null,
): Promise<TouchResult> {
  const now = new Date().toISOString();
  const touch = await db.from('client_lead_touch').insert({
    lead_id: link.leadId,
    operator_id: link.operatorId,
    action,
    occurred_at: now,
    user_agent: userAgent?.slice(0, 300) ?? null,
  });
  if (touch.error) throw new Error(`touch: ${touch.error.message}`);

  const stamped = await db
    .from('client_lead')
    .update({ first_contact_at: now, first_contact_operator_id: link.operatorId, first_contact_action: action })
    .eq('id', link.leadId)
    .is('first_contact_at', null)
    .select('id')
    .maybeSingle();
  if (stamped.error) throw new Error(`first contact: ${stamped.error.message}`);

  const lead = await db
    .from('client_lead')
    .select('first_contact_at, speed_to_lead_seconds')
    .eq('id', link.leadId)
    .single();
  if (lead.error) throw new Error(`lead: ${lead.error.message}`);
  return {
    recorded: true,
    first: Boolean(stamped.data),
    firstContactAt: (lead.data.first_contact_at as string | null) ?? null,
    speedSeconds: (lead.data.speed_to_lead_seconds as number | null) ?? null,
  };
}
