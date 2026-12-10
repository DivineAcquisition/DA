import { NextResponse } from 'next/server';
import { parseClientLead } from '@/lib/client-leads/payload';
import { recordClientLead } from '@/lib/client-leads/record';
import { winSecret } from '@/lib/client-wins/secret';
import { verifyWinSignature } from '@/lib/client-wins/signature';
import { winSource } from '@/lib/client-wins/sources';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Leads from a client's own systems.
 *
 * Bay Area Cleaning Pros posts every Facebook Lead Ads lead here from its
 * `facebook-lead` edge function (Zapier delivers the lead there). Signed with
 * the same per-client secret as wins (`x-da-signature: t=<unix>,v1=<hmac>`),
 * stored once per lead in client_lead, assigned to one placed Sales Operator
 * in rotation, and emailed to the placed team. A 5xx makes the client retry.
 */
export async function POST(request: Request) {
  const raw = await request.text();

  let body: unknown;
  try {
    body = raw ? JSON.parse(raw) : null;
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid json' }, { status: 400 });
  }

  // The slug only picks which secret to check; nothing is trusted until it verifies.
  const source = winSource((body as { client?: unknown } | null)?.client);
  const secret = source ? await winSecret(source.secretEnv) : '';
  if (
    !source ||
    !verifyWinSignature({ secret, header: request.headers.get('x-da-signature'), body: raw })
  ) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const parsed = parseClientLead(body, source.leads?.events ?? []);
  if (!parsed.ok) {
    // A 2xx so the client does not retry something DA will never accept.
    return NextResponse.json({ ok: false, ignored: true, error: parsed.error }, { status: 202 });
  }

  const result = await recordClientLead(source, parsed.lead, body);
  if (!result.ok) {
    console.error('[client-leads]', source.slug, parsed.lead.externalId, result.error);
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    lead_id: result.leadId,
    duplicate: result.duplicate,
    assigned_operator_id: result.assignedOperatorId,
    notified: result.notified,
  });
}
