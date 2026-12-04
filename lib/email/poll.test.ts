import { describe, expect, it } from 'vitest';
import { interpretPolledEmail, settleStatus, type InterpretedEvent } from './events';
import { pollEmailStatuses, type FetchResult, type PendingEmail, type PollStore } from './poll';

describe('polled Resend status', () => {
  it('reads opens and clicks as delivered and a bounce as hard', () => {
    expect(interpretPolledEmail({ id: 'em_1', last_event: 'delivered' })?.status).toBe('delivered');
    expect(interpretPolledEmail({ id: 'em_1', last_event: 'opened' })?.status).toBe('delivered');
    expect(interpretPolledEmail({ id: 'em_1', last_event: 'clicked' })?.status).toBe('delivered');
    const bounced = interpretPolledEmail({ id: 'em_2', to: ['A@Example.com'], last_event: 'bounced' });
    expect(bounced?.status).toBe('bounced');
    expect(bounced?.suppress).toEqual([{ email: 'a@example.com', reason: 'hard_bounce' }]);
    expect(interpretPolledEmail({ id: 'em_3', last_event: 'delivery_delayed' })?.status).toBe('delayed');
    expect(interpretPolledEmail({ id: 'em_4', to: ['b@example.com'], last_event: 'complained' })?.suppress[0]?.reason).toBe('complaint');
    expect(interpretPolledEmail({ id: 'em_5', last_event: 'suppressed' })?.status).toBe('suppressed');
    expect(interpretPolledEmail({ id: 'em_6', last_event: 'canceled' })?.status).toBe('failed');
    expect(interpretPolledEmail({ id: 'em_7', last_event: 'sent' })?.status).toBeNull();
    expect(interpretPolledEmail({ id: '', last_event: 'delivered' })).toBeNull();
  });

  it('lets Resend turn an accepted email into failed or suppressed, but never undo a delivery', () => {
    expect(settleStatus('sent', 'failed')).toBe('failed');
    expect(settleStatus('sent', 'suppressed')).toBe('suppressed');
    expect(settleStatus('delayed', 'failed')).toBe('failed');
    expect(settleStatus('sent', 'delivered')).toBe('delivered');
    expect(settleStatus('delivered', 'failed')).toBe('delivered');
    expect(settleStatus('delivered', 'sent')).toBe('delivered');
    expect(settleStatus('bounced', 'delivered')).toBe('bounced');
  });
});

function memoryStore(rows: PendingEmail[]) {
  const touched: string[] = [];
  const recorded: InterpretedEvent[] = [];
  const store: PollStore = {
    async due(limit) {
      return rows.slice(0, limit);
    },
    async touch(id) {
      touched.push(id);
    },
    async record(interpreted) {
      recorded.push(interpreted);
    },
  };
  return { store, touched, recorded };
}

describe('pollEmailStatuses', () => {
  it('records what changed and rests the rest', async () => {
    const { store, touched, recorded } = memoryStore([
      { id: 'log-1', resendId: 'em_1', status: 'sent' },
      { id: 'log-2', resendId: 'em_2', status: 'sent' },
      { id: 'log-3', resendId: 'em_3', status: 'delayed' },
      { id: 'log-4', resendId: 'em_4', status: 'sent' },
    ]);
    const events: Record<string, FetchResult> = {
      em_1: { id: 'em_1', last_event: 'delivered', to: ['a@example.com'] },
      em_2: { id: 'em_2', last_event: 'sent', to: ['b@example.com'] },
      em_3: { id: 'em_3', last_event: 'delivery_delayed', to: ['c@example.com'] },
      em_4: { error: 'Email not found' },
    };
    const summary = await pollEmailStatuses({ store, fetchEmail: async (id) => events[id], pauseMs: 0 });
    expect(recorded.map((item) => [item.resendId, item.status])).toEqual([['em_1', 'delivered']]);
    expect(touched).toEqual(['log-2', 'log-3', 'log-4']);
    expect(summary).toEqual({ ok: false, checked: 3, changed: 1, error: 'Email not found' });
  });

  it('stops at a rate limit without marking the row as looked at', async () => {
    const { store, touched, recorded } = memoryStore([
      { id: 'log-1', resendId: 'em_1', status: 'sent' },
      { id: 'log-2', resendId: 'em_2', status: 'sent' },
    ]);
    let calls = 0;
    const summary = await pollEmailStatuses({
      store,
      fetchEmail: async () => {
        calls += 1;
        return { error: 'Too many requests', rateLimited: true };
      },
      pauseMs: 0,
    });
    expect(calls).toBe(1);
    expect(touched).toEqual([]);
    expect(recorded).toEqual([]);
    expect(summary.ok).toBe(false);
  });
});
