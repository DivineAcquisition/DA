import { NextResponse } from 'next/server';
import { parseClientWin } from '@/lib/client-wins/payload';
import { recordClientWin } from '@/lib/client-wins/record';
import { winSecret } from '@/lib/client-wins/secret';
import { verifyWinSignature } from '@/lib/client-wins/signature';
import { winSource } from '@/lib/client-wins/sources';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Wins from a client's own booking system: a paid booking, nothing else.
 *
 * Bay Area Cleaning Pros posts here from its `booking-conversion` edge
 * function. The body is signed with the client's own secret
 * (`x-da-signature: t=<unix>,v1=<hmac>`), the win is stored once per booking
 * in client_win, and every Sales Operator placed on the account is emailed.
 * A redelivery is a no-op; a 5xx makes the client retry.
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

  const parsed = parseClientWin(body, source.events);
  if (!parsed.ok) {
    // A 2xx so the client does not retry something DA will never accept.
    return NextResponse.json({ ok: false, ignored: true, error: parsed.error }, { status: 202 });
  }

  const result = await recordClientWin(source, parsed.win, body);
  if (!result.ok) {
    console.error('[client-wins]', source.slug, parsed.win.externalId, result.error);
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    win_id: result.winId,
    duplicate: result.duplicate,
    notified: result.notified,
  });
}
