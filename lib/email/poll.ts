import { interpretPolledEmail, settleStatus, type InterpretedEvent, type PolledEmail } from './events';
import type { EmailStatus } from './policy';

/** Rows still waiting on Resend: accepted, not yet delivered, bounced or failed. */
export type PendingEmail = { id: string; resendId: string; status: EmailStatus };

export type FetchResult = PolledEmail | { error: string; rateLimited?: boolean };

export type PollStore = {
  /** Up to `limit` rows sent since `since` and not looked at since `before`, oldest look first. */
  due(limit: number, since: string, before: string): Promise<PendingEmail[]>;
  /** Marks a row as looked at, so the next run moves on to others. */
  touch(id: string): Promise<void>;
  record(interpreted: InterpretedEvent): Promise<void>;
};

export type PollOptions = {
  store?: PollStore;
  fetchEmail?: (resendId: string) => Promise<FetchResult>;
  limit?: number;
  now?: Date;
  /** Wait between Resend calls, to stay under its rate limit. */
  pauseMs?: number;
};

export type PollSummary = { ok: boolean; checked: number; changed: number; error?: string };

/** How long after sending an email is still worth asking about. */
const LOOK_BACK_MS = 3 * 24 * 60 * 60 * 1000;
/** How long a row rests between looks. */
const REST_MS = 10 * 60 * 1000;

/**
 * Asks Resend for the latest event of each email that is still only "sent" or
 * "delayed", and records deliveries, bounces, complaints and failures. This
 * keeps the log true even when Resend's webhook does not reach the app.
 */
export async function pollEmailStatuses(options: PollOptions = {}): Promise<PollSummary> {
  const store = options.store ?? (await supabaseStore());
  if (!store) return { ok: false, checked: 0, changed: 0, error: 'SUPABASE_SERVICE_ROLE_KEY is required' };
  const fetchEmail = options.fetchEmail ?? resendFetcher();
  if (!fetchEmail) return { ok: false, checked: 0, changed: 0, error: 'RESEND_API_KEY is required' };

  const now = options.now ?? new Date();
  const pauseMs = options.pauseMs ?? 600;
  const rows = await store.due(
    options.limit ?? 40,
    new Date(now.getTime() - LOOK_BACK_MS).toISOString(),
    new Date(now.getTime() - REST_MS).toISOString(),
  );

  let checked = 0;
  let changed = 0;
  let error: string | undefined;
  for (const [index, row] of rows.entries()) {
    if (index > 0 && pauseMs > 0) await new Promise((resolve) => setTimeout(resolve, pauseMs));
    const result = await fetchEmail(row.resendId);
    if ('error' in result) {
      error = result.error;
      if (result.rateLimited) break;
      await store.touch(row.id);
      continue;
    }
    checked += 1;
    const interpreted = interpretPolledEmail(result);
    if (interpreted?.status && settleStatus(row.status, interpreted.status) !== row.status) {
      await store.record(interpreted);
      changed += 1;
    } else {
      await store.touch(row.id);
    }
  }
  return { ok: !error, checked, changed, error };
}

function resendFetcher(): ((resendId: string) => Promise<FetchResult>) | null {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return null;
  let client: { emails: { get(id: string): Promise<{ data: unknown; error: { message?: string; name?: string; statusCode?: number | null } | null }> } } | null = null;
  return async (resendId) => {
    if (!client) {
      const { Resend } = await import('resend');
      client = new Resend(key);
    }
    try {
      const { data, error } = await client.emails.get(resendId);
      if (error || !data) {
        const rateLimited = error?.statusCode === 429 || /rate.?limit/i.test(`${error?.name ?? ''} ${error?.message ?? ''}`);
        return { error: error?.message || 'Resend returned no email', rateLimited };
      }
      return data as PolledEmail;
    } catch (cause) {
      return { error: cause instanceof Error ? cause.message : 'Resend lookup failed' };
    }
  };
}

async function supabaseStore(): Promise<PollStore | null> {
  const { serviceRoleClient } = await import('@/lib/workspace/db');
  const client = serviceRoleClient();
  if (!client) return null;
  const { recordEmailEvent } = await import('./ingest');
  return {
    async due(limit, since, before) {
      const { data, error } = await client
        .from('email_log')
        .select('id, resend_id, status')
        .in('status', ['sent', 'delayed'])
        .not('resend_id', 'is', null)
        .gte('sent_at', since)
        .lte('updated_at', before)
        .order('updated_at', { ascending: true })
        .limit(limit);
      if (error) throw new Error(error.message);
      return ((data ?? []) as { id: string; resend_id: string; status: EmailStatus }[]).map((row) => ({
        id: row.id,
        resendId: row.resend_id,
        status: row.status,
      }));
    },
    async touch(id) {
      await client.from('email_log').update({ updated_at: new Date().toISOString() }).eq('id', id);
    },
    async record(interpreted) {
      await recordEmailEvent(client, interpreted);
    },
  };
}
