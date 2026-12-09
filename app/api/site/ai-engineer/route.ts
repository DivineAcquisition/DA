import { NextResponse } from 'next/server';

import { AI_ENGINEER_BOOK_PATH, parseAiDiscovery } from '@/lib/site/ai-discovery';
import { recordAiDiscovery } from '@/lib/site/ai-discovery-server';

export const dynamic = 'force-dynamic';

/**
 * AI Solution Discovery application. Tracker writes (GoHighLevel, da_leads,
 * Google Sheet) are independent; a valid application always returns the
 * booking path.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = parseAiDiscovery(body);
  if (!parsed.ok) {
    if (parsed.error === 'honeypot') return NextResponse.json({ ok: true, bookPath: AI_ENGINEER_BOOK_PATH });
    return NextResponse.json(parsed, { status: 400 });
  }

  const recorded = await recordAiDiscovery(parsed.value);
  return NextResponse.json({ ok: true, bookPath: recorded.bookPath });
}
