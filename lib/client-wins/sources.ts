/**
 * Client accounts allowed to report wins into DA.
 *
 * Only Bay Area Cleaning Pros reports today. Each entry names the env var
 * holding its signing secret, so a client can never sign as another one.
 * A win is a paid booking — nothing else (leads, quotes, abandoned checkouts)
 * is accepted.
 */
export type WinSource = {
  /** client_case_file.slug */
  slug: string;
  /** client_win.source */
  source: string;
  /** Env var (or Supabase Vault secret of the same name) with the HMAC secret shared with the client's system. */
  secretEnv: string;
  /** The only events accepted from this client. */
  events: readonly string[];
};

export const WIN_SOURCES: Record<string, WinSource> = {
  'bay-area-cleaning-pros': {
    slug: 'bay-area-cleaning-pros',
    source: 'bacp_booking',
    secretEnv: 'BACP_WINS_WEBHOOK_SECRET',
    events: ['booking.paid'],
  },
};

export function winSource(slug: unknown): WinSource | null {
  if (typeof slug !== 'string') return null;
  return WIN_SOURCES[slug.trim().toLowerCase()] ?? null;
}
