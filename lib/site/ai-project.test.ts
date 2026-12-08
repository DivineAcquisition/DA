import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { AI_PROJECT_STEP_ONE, HONEYPOT_FIELD, aiProjectBookable, parseAiProjectRequest } from './forms';
import { recordAiProjectRequest, type Destinations } from './inquiry';

const application = {
  company: 'Harbor Freight Brokers',
  area: 'Operations',
  problem: 'Our coordinators re-key every bill of lading into three systems before a load can be invoiced.',
  budget: '$5,000–$7,500',
  fullName: 'Jordan Reyes',
  email: 'Jordan@Harbor.example',
  phone: '',
  role: 'COO',
  companySize: '51–200 employees',
  software: 'NetSuite, a TMS, Outlook',
  timeline: 'Within 1–3 months',
  decision: 'I make the final decision',
  privacyConsent: true,
  marketingConsent: false,
};

function destinations(): Destinations {
  return {
    store: vi.fn(async () => 'lead-1'),
    crm: vi.fn(async () => 'contact-1'),
    alert: vi.fn(async () => true),
    logFailure: vi.fn(async () => undefined),
  };
}

describe('the AI project application', () => {
  it('parses a complete application and lower-cases the email', () => {
    const parsed = parseAiProjectRequest(application);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value.email).toBe('jordan@harbor.example');
  });

  it('reports every missing field, starting with the first one on the form', () => {
    const parsed = parseAiProjectRequest({});
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.field).toBe('company');
    for (const field of [...AI_PROJECT_STEP_ONE, 'fullName', 'email', 'role', 'companySize', 'timeline', 'decision', 'privacyConsent']) {
      expect(parsed.fields?.[field]).toBeTruthy();
    }
    expect(parsed.fields?.phone).toBeUndefined();
    expect(parsed.fields?.software).toBeUndefined();
  });

  it('asks for more than a few words about the problem', () => {
    const parsed = parseAiProjectRequest({ ...application, problem: 'AI please' });
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.field).toBe('problem');
  });

  it('rejects a budget that is not on the list', () => {
    const parsed = parseAiProjectRequest({ ...application, budget: '$1' });
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.field).toBe('budget');
  });

  it('flags the hidden field as a bot', () => {
    expect(parseAiProjectRequest({ ...application, [HONEYPOT_FIELD]: 'x' })).toEqual({ ok: false, error: 'honeypot' });
  });

  it('books every budget except under $3,000', () => {
    expect(aiProjectBookable({ budget: 'Under $3,000' })).toBe(false);
    expect(aiProjectBookable({ budget: 'Require guidance' })).toBe(true);
    expect(aiProjectBookable({ budget: '$10,000+' })).toBe(true);
  });

  it('records the application with its own kind, tags and alert', async () => {
    const parsed = parseAiProjectRequest(application);
    if (!parsed.ok) throw new Error('fixture should parse');
    const live = destinations();
    const result = await recordAiProjectRequest(parsed.value, live);
    expect(result).toMatchObject({ ok: true, bookable: true });
    expect(vi.mocked(live.store).mock.calls[0][0]).toMatchObject({ kind: 'ai_project', email: 'jordan@harbor.example', inquiryId: result.inquiryId });
    expect(vi.mocked(live.crm).mock.calls[0][0].tags).toEqual(['source - ai project consultation', 'project - ai inquiry']);
    expect(vi.mocked(live.alert).mock.calls[0][0]).toMatchObject({ event: 'site.ai-project-request', replyTo: 'jordan@harbor.example' });
  });

  it('records an application under $3,000 and tags it, without offering the calendar', async () => {
    const parsed = parseAiProjectRequest({ ...application, budget: 'Under $3,000', marketingConsent: true });
    if (!parsed.ok) throw new Error('fixture should parse');
    const live = destinations();
    const result = await recordAiProjectRequest(parsed.value, live);
    expect(result).toMatchObject({ ok: true, bookable: false });
    expect(vi.mocked(live.crm).mock.calls[0][0].tags).toEqual([
      'source - ai project consultation',
      'project - ai inquiry',
      'project - below minimum',
      'consent - marketing opt in',
    ]);
  });
});
