/**
 * Client accounts allowed to report into DA.
 *
 * Only Bay Area Cleaning Pros reports today. Each entry names the env var
 * holding its signing secret, so a client can never sign as another one.
 * Two kinds of report, each on its own endpoint:
 *  - wins (/api/webhooks/client-wins): a paid booking, emailed to the operators;
 *  - leads (/api/webhooks/client-leads): a Facebook Lead Ads lead, assigned to
 *    one placed operator in rotation and emailed to the placed team.
 * Nothing else (quotes, abandoned checkouts) is accepted.
 */
export type WinSource = {
  /** client_case_file.slug */
  slug: string;
  /** client_win.source */
  source: string;
  /** Env var (or Supabase Vault secret of the same name) with the HMAC secret shared with the client's system. */
  secretEnv: string;
  /** The only win events accepted from this client. */
  events: readonly string[];
  /** client_lead.source and the only lead events accepted; absent = no leads. */
  leads?: { source: string; events: readonly string[] };
};

export const WIN_SOURCES: Record<string, WinSource> = {
  'bay-area-cleaning-pros': {
    slug: 'bay-area-cleaning-pros',
    source: 'bacp_booking',
    secretEnv: 'BACP_WINS_WEBHOOK_SECRET',
    events: ['booking.paid'],
    leads: { source: 'bacp_facebook_lead_ads', events: ['lead.created'] },
  },
};

export function winSource(slug: unknown): WinSource | null {
  if (typeof slug !== 'string') return null;
  return WIN_SOURCES[slug.trim().toLowerCase()] ?? null;
}
