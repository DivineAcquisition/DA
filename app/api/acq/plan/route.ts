import { NextResponse } from 'next/server';

import { parsePlanRequest, planQuery } from '@/lib/acq/plan';
import { recordPlanRequest } from '@/lib/site/inquiry';

export const dynamic = 'force-dynamic';

/** The Build, Buy or Skip plan form. `result` is the query for the plan's page. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = parsePlanRequest(body);
  if (!parsed.ok) {
    // Bots fill the hidden field. They get a quiet success and nothing is stored.
    if (parsed.error === 'honeypot') return NextResponse.json({ ok: true, result: null });
    return NextResponse.json(parsed, { status: 400 });
  }

  const recorded = await recordPlanRequest(parsed.value);
  if (!recorded.ok) {
    return NextResponse.json({ ok: false, error: 'We couldn’t save your plan just now. Please try again in a moment.' }, { status: 503 });
  }
  return NextResponse.json({ ok: true, result: `${planQuery(parsed.value.answers)}${recorded.emailed ? '&sent=1' : ''}` });
}
