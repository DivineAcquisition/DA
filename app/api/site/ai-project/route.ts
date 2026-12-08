import { NextResponse } from 'next/server';

import { parseAiProjectRequest } from '@/lib/site/forms';
import { aiProjectCalendarUrl, recordAiProjectRequest } from '@/lib/site/inquiry';

export const dynamic = 'force-dynamic';

/**
 * AI project consultation application, from acq.divineacquisition.io and
 * divineacquisition.io/ai-engineering. `booking` says whether the page should
 * show the calendar next: only for a supported budget, with a calendar set up.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = parseAiProjectRequest(body);
  if (!parsed.ok) {
    // Bots fill the hidden field. They get a quiet success and nothing is stored.
    if (parsed.error === 'honeypot') return NextResponse.json({ ok: true, inquiryId: null, booking: false });
    return NextResponse.json(parsed, { status: 400 });
  }

  const recorded = await recordAiProjectRequest(parsed.value);
  if (!recorded.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: 'We could not submit your application just now. Please try again in a moment, or email malik@divineacquisition.io.',
      },
      { status: 503 },
    );
  }

  return NextResponse.json({
    ok: true,
    inquiryId: recorded.inquiryId,
    booking: recorded.bookable && Boolean(aiProjectCalendarUrl()),
  });
}
