import { NextResponse, type NextRequest } from 'next/server';
import { pollEmailStatuses } from '@/lib/email/poll';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Every 10 minutes: asks Resend what happened to email that is still only
 * "sent" (delivered, bounced, complained, failed) and records it on the log.
 * The Resend webhook does the same when it is set up; this does not rely on it.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }
  try {
    const summary = await pollEmailStatuses();
    return NextResponse.json(summary, { status: summary.ok ? 200 : 500 });
  } catch (cause) {
    const error = cause instanceof Error ? cause.message : 'Status poll failed';
    return NextResponse.json({ ok: false, checked: 0, changed: 0, error }, { status: 500 });
  }
}
