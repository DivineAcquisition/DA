import { serviceRoleClient } from '@/lib/workspace/db';
import type { WinSource } from '@/lib/client-wins/sources';
import type { ClientLead } from './payload';

export type RecordLeadResult =
  | { ok: true; leadId: string; duplicate: boolean }
  | { ok: false; status: number; error: string };

/**
 * Store a client's lead once per client lead id. Data collection only: no
 * email goes out. A redelivery is a no-op.
 */
export async function recordClientLead(source: WinSource, lead: ClientLead, raw: unknown): Promise<RecordLeadResult> {
  if (!source.leads) return { ok: false, status: 404, error: 'leads are not collected for this client' };
  const db = serviceRoleClient();
  if (!db) return { ok: false, status: 503, error: 'database not configured' };

  const { data: client, error: clientError } = await db
    .from('client_case_file')
    .select('id')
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

  const inserted = await db
    .from('client_lead')
    .upsert(row, { onConflict: 'case_file_id,source,external_id', ignoreDuplicates: true })
    .select('id')
    .maybeSingle();
  if (inserted.error) return { ok: false, status: 503, error: inserted.error.message };
  if (inserted.data) return { ok: true, leadId: (inserted.data as { id: string }).id, duplicate: false };

  const existing = await db
    .from('client_lead')
    .select('id')
    .eq('case_file_id', client.id)
    .eq('source', source.leads.source)
    .eq('external_id', lead.externalId)
    .maybeSingle();
  if (existing.error || !existing.data) return { ok: false, status: 503, error: existing.error?.message ?? 'lead lookup failed' };
  return { ok: true, leadId: (existing.data as { id: string }).id, duplicate: true };
}
