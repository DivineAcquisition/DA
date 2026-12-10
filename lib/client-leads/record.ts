import { idempotencyKey } from '@/lib/email/policy';
import { sendAppEmail } from '@/lib/email/service';
import { serviceRoleClient } from '@/lib/workspace/db';
import { placedOperators, todayInChicago } from '@/lib/client-wins/record';
import type { WinSource } from '@/lib/client-wins/sources';
import { ensureLeadLink, leadLinks, type LeadLinks } from './links';
import { leadLetter } from './mail';
import type { ClientLead } from './payload';

export type RecordLeadResult =
  | {
      ok: true;
      leadId: string;
      duplicate: boolean;
      assignedOperatorId: string | null;
      notified: number;
    }
  | { ok: false; status: number; error: string };

type StoredLead = {
  id: string;
  is_test: boolean;
  notified_at: string | null;
  assigned_operator_id: string | null;
};

/**
 * Store a client's lead once per client lead id, assign it to one Sales
 * Operator placed on the account (rotation, see assign_client_lead), and email
 * the placed team: the assignee in To, everyone else in Cc. Facebook test
 * leads are stored but neither assigned nor emailed. A redelivery of a lead
 * already emailed is a no-op; one whose email failed is retried. The
 * assignee's buttons are speed-to-lead links (see ./links and app/l).
 */
export async function recordClientLead(source: WinSource, lead: ClientLead, raw: unknown): Promise<RecordLeadResult> {
  if (!source.leads) return { ok: false, status: 404, error: 'leads are not collected for this client' };
  const db = serviceRoleClient();
  if (!db) return { ok: false, status: 503, error: 'database not configured' };

  const { data: client, error: clientError } = await db
    .from('client_case_file')
    .select('id, name')
    .eq('slug', source.slug)
    .maybeSingle();
  if (clientError) return { ok: false, status: 503, error: clientError.message };
  if (!client) return { ok: false, status: 404, error: 'client not found' };

  const row = {
    case_file_id: client.id,
    source: source.leads.source,
    external_id: lead.externalId,
    channel: lead.channel,
    lead_created_at: lead.createdAt,
    is_test: lead.isTest,
    full_name: lead.fullName,
    first_name: lead.firstName,
    last_name: lead.lastName,
    email: lead.email,
    phone: lead.phone,
    city: lead.city,
    region: lead.region,
    postal_code: lead.postalCode,
    platform: lead.platform,
    is_organic: lead.isOrganic,
    page_id: lead.pageId,
    form_id: lead.formId,
    form_name: lead.formName,
    campaign_id: lead.campaignId,
    campaign_name: lead.campaignName,
    adset_id: lead.adsetId,
    adset_name: lead.adsetName,
    ad_id: lead.adId,
    ad_name: lead.adName,
    answers: lead.answers,
    payload: raw,
  };

  const columns = 'id, is_test, notified_at, assigned_operator_id';
  const inserted = await db
    .from('client_lead')
    .upsert(row, { onConflict: 'case_file_id,source,external_id', ignoreDuplicates: true })
    .select(columns)
    .maybeSingle();
  if (inserted.error) return { ok: false, status: 503, error: inserted.error.message };

  let stored = inserted.data as StoredLead | null;
  const duplicate = !stored;
  if (!stored) {
    const existing = await db
      .from('client_lead')
      .select(columns)
      .eq('case_file_id', client.id)
      .eq('source', source.leads.source)
      .eq('external_id', lead.externalId)
      .maybeSingle();
    if (existing.error || !existing.data) return { ok: false, status: 503, error: existing.error?.message ?? 'lead lookup failed' };
    stored = existing.data as StoredLead;
  }

  const done = { ok: true as const, leadId: stored.id, duplicate, assignedOperatorId: stored.assigned_operator_id };
  if (stored.is_test || stored.notified_at) return { ...done, notified: 0 };

  let operators;
  try {
    operators = await placedOperators(db, client.id, todayInChicago());
  } catch (error) {
    return { ok: false, status: 503, error: error instanceof Error ? error.message : 'placements failed' };
  }

  let assigneeId = stored.assigned_operator_id;
  if (!assigneeId && operators.length) {
    const assigned = await db.rpc('assign_client_lead', {
      p_lead_id: stored.id,
      p_operator_ids: operators.map((o) => o.id),
    });
    if (assigned.error) return { ok: false, status: 503, error: `assign: ${assigned.error.message}` };
    assigneeId = typeof assigned.data === 'string' ? assigned.data : null;
  }

  if (operators.length) {
    const assignee = operators.find((o) => o.id === assigneeId) ?? null;
    const to = assignee ? [assignee.email] : operators.map((o) => o.email);
    const cc = assignee ? operators.filter((o) => o.id !== assignee.id).map((o) => o.email) : [];
    // The assignee's Call / Text / Email buttons time their speed-to-lead.
    let links: LeadLinks | null = null;
    if (assignee) {
      try {
        links = leadLinks(await ensureLeadLink(db, stored.id, assignee.id), lead);
      } catch (error) {
        // Never hold the lead email for this: it goes out with plain tel: / mailto: links.
        console.error('[client-leads] lead link:', error instanceof Error ? error.message : error);
      }
    }
    const letter = leadLetter({ clientName: client.name, lead, assignee, links });
    const sent = await sendAppEmail({
      purpose: 'team',
      to,
      cc,
      subject: letter.subject,
      html: letter.html,
      text: letter.text,
      template: 'client-lead',
      idempotencyKey: idempotencyKey(['client-lead', stored.id]),
      event: 'client.lead',
      related: { clientId: client.id, relatedType: 'client_lead', relatedId: stored.id },
      payload: { client: source.slug, assignee: assignee?.id ?? null, operators: operators.length },
    });
    if (!sent.ok) {
      // Not marked notified: the client's next delivery or sweep retries the email.
      return { ok: false, status: 502, error: sent.error || sent.status };
    }
  }

  await db
    .from('client_lead')
    .update({ notified_at: new Date().toISOString(), notified_operator_ids: operators.map((o) => o.id) })
    .eq('id', stored.id);

  return { ...done, assignedOperatorId: assigneeId, notified: operators.length };
}
