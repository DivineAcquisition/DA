import { idempotencyKey } from '@/lib/email/policy';
import { sendAppEmail } from '@/lib/email/service';
import { serviceRoleClient, type UntypedClient } from '@/lib/workspace/db';
import { winLetter } from './mail';
import type { ClientWin } from './payload';
import type { WinSource } from './sources';

export type RecordWinResult =
  | { ok: true; winId: string; duplicate: boolean; notified: number }
  | { ok: false; status: number; error: string };

type Operator = { id: string; name: string; email: string };

/** Sales operators currently placed on the client: active placement covering today. */
export async function placedOperators(db: UntypedClient, caseFileId: string, today: string): Promise<Operator[]> {
  const { data, error } = await db
    .from('placement')
    .select('operator:operator_id (id, name, email, status)')
    .eq('case_file_id', caseFileId)
    .eq('status', 'active')
    .lte('start_date', today)
    .gte('end_date', today);
  if (error) throw new Error(`placements: ${error.message}`);
  const seen = new Set<string>();
  const out: Operator[] = [];
  type Embedded = Operator & { status: string };
  // A many-to-one embed comes back as an object; the generated types say array.
  for (const row of (data ?? []) as unknown as Array<{ operator: Embedded | Embedded[] | null }>) {
    const op = Array.isArray(row.operator) ? row.operator[0] : row.operator;
    if (!op?.email || op.status === 'inactive' || seen.has(op.id)) continue;
    seen.add(op.id);
    out.push({ id: op.id, name: op.name, email: op.email });
  }
  return out;
}

export function todayInChicago(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(now);
}

/**
 * Store the win (once per client booking) and email every operator placed on
 * the account. A redelivery of a win already emailed is a no-op; one whose
 * email failed is retried.
 */
export async function recordClientWin(source: WinSource, win: ClientWin, raw: unknown): Promise<RecordWinResult> {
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
    source: source.source,
    external_id: win.externalId,
    reference: win.reference,
    won_at: win.wonAt,
    amount: win.amount,
    collected: win.collected,
    balance_due: win.balanceDue,
    currency: win.currency,
    service: win.service,
    service_type: win.serviceType,
    frequency: win.frequency,
    is_recurring: win.isRecurring,
    home_size: win.homeSize,
    service_date: win.serviceDate,
    service_window: win.serviceWindow,
    customer_name: win.customerName,
    customer_email: win.customerEmail,
    customer_phone: win.customerPhone,
    city: win.city,
    region: win.region,
    postal_code: win.postalCode,
    channel: win.channel,
    promo_code: win.promoCode,
    attribution: win.attribution,
    payload: raw,
  };

  const inserted = await db
    .from('client_win')
    .upsert(row, { onConflict: 'case_file_id,source,external_id', ignoreDuplicates: true })
    .select('id, notified_at')
    .maybeSingle();
  if (inserted.error) return { ok: false, status: 503, error: inserted.error.message };

  let stored = inserted.data as { id: string; notified_at: string | null } | null;
  const duplicate = !stored;
  if (!stored) {
    const existing = await db
      .from('client_win')
      .select('id, notified_at')
      .eq('case_file_id', client.id)
      .eq('source', source.source)
      .eq('external_id', win.externalId)
      .maybeSingle();
    if (existing.error || !existing.data) return { ok: false, status: 503, error: existing.error?.message ?? 'win lookup failed' };
    stored = existing.data as { id: string; notified_at: string | null };
  }
  if (stored.notified_at) return { ok: true, winId: stored.id, duplicate, notified: 0 };

  let operators: Operator[];
  try {
    operators = await placedOperators(db, client.id, todayInChicago());
  } catch (error) {
    return { ok: false, status: 503, error: error instanceof Error ? error.message : 'placements failed' };
  }

  if (operators.length) {
    const letter = winLetter({ clientName: client.name, win });
    const sent = await sendAppEmail({
      purpose: 'team',
      to: operators.map((o) => o.email),
      subject: letter.subject,
      html: letter.html,
      text: letter.text,
      template: 'client-win',
      idempotencyKey: idempotencyKey(['client-win', stored.id]),
      event: 'client.win',
      related: { clientId: client.id, relatedType: 'client_win', relatedId: stored.id },
      payload: { client: source.slug, reference: win.reference, amount: win.amount, operators: operators.length },
    });
    if (!sent.ok) {
      // Not marked notified: the client's next delivery or sweep retries the email.
      return { ok: false, status: 502, error: sent.error || sent.status };
    }
  }

  await db
    .from('client_win')
    .update({ notified_at: new Date().toISOString(), notified_operator_ids: operators.map((o) => o.id) })
    .eq('id', stored.id);

  return { ok: true, winId: stored.id, duplicate, notified: operators.length };
}
