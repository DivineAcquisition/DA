import 'server-only';

import { cookies } from 'next/headers';

import {
  ATTRIBUTION_COOKIE,
  attributionJourneyRows,
  decodeAttributionCookie,
  type AttributionState,
} from './journey';

/**
 * The shared attribution cookie as the browser sent it with this request.
 * Null outside a request (tests, scripts) or when nothing was captured.
 */
export async function readAttributionCookie(): Promise<AttributionState | null> {
  try {
    const jar = await cookies();
    return decodeAttributionCookie(jar.get(ATTRIBUTION_COOKIE)?.value);
  } catch {
    return null;
  }
}

/** First/last touch and YouTube video journey rows for a CRM note or team alert. */
export async function attributionJourneyRowsFromRequest(): Promise<Array<[string, string]>> {
  return attributionJourneyRows(await readAttributionCookie());
}
