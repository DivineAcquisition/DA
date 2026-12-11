import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { PROJECT_CLASSIFICATION_TAGS, SOURCE_TAGS, TAGS } from '@/lib/ghl/tags';

import { AI_DISCOVERY_CALENDAR_URL } from './ai-discovery';
import { HONEYPOT_FIELD } from './forms';
import {
  CHALLENGE_MAX,
  CLASSIFICATION_LABELS,
  assessProjectApplication,
  normalizeChallenge,
  parseProjectApplication,
  projectCalendarUrl,
  projectNext,
  projectSummary,
  sanitizeAttribution,
  submissionTiming,
  type ProjectApplication,
} from './project-application';
import {
  projectDedupeKey,
  projectIdempotencyKeys,
  recordProjectApplication,
  type ProjectContext,
  type ProjectDestinations,
} from './project-application-server';

const VALID = {
  fullName: 'Jordan Avery Lee',
  email: 'Jordan@NorthwindLogistics.com',
  company: 'Northwind Logistics',
  website: 'northwindlogistics.com',
  role: 'COO',
  industry: 'Distribution & Logistics',
  industryOther: '',
  challenge:
    'Our dispatch team re-keys 400 purchase orders a week from emailed PDFs into NetSuite, then builds a weekly KPI report in Excel by hand. We want an automated workflow that extracts the orders, syncs them with the ERP and produces the reporting dashboard.',
  orgSize: '51–150',
  stage: 'Ready to begin implementation',
  timeline: 'Within 30 days',
};

function parsed(overrides: Record<string, unknown> = {}): ProjectApplication {
  const result = parseProjectApplication({ ...VALID, ...overrides });
  if (!result.ok) throw new Error(`fixture should parse: ${result.error}`);
  return result.value;
}

describe('parsing a project application', () => {
  it('accepts a complete application and normalizes it', () => {
    const app = parsed();
    expect(app).toMatchObject({
      firstName: 'Jordan',
      lastName: 'Avery Lee',
      email: 'jordan@northwindlogistics.com',
      website: 'https://northwindlogistics.com',
      industry: 'Distribution & Logistics',
      industryOther: '',
    });
  });

  it('reports every missing field, the first one first', () => {
    const result = parseProjectApplication({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.field).toBe('fullName');
    expect(Object.keys(result.fields ?? {})).toEqual(
      expect.arrayContaining(['fullName', 'email', 'company', 'role', 'industry', 'challenge', 'orgSize', 'stage', 'timeline']),
    );
    expect(result.fields?.website).toBeUndefined();
    expect(result.fields?.industryOther).toBeUndefined();
  });

  it('keeps the industry description optional, and only for Other', () => {
    expect(parsed({ industry: 'Other', industryOther: '' }).industryOther).toBe('');
    expect(parsed({ industry: 'Other', industryOther: 'Veterinary clinics' }).industryOther).toBe('Veterinary clinics');
    expect(parsed({ industry: 'Insurance', industryOther: 'ignored' }).industryOther).toBe('');
  });

  it('treats a filled honeypot as a bot', () => {
    expect(parseProjectApplication({ ...VALID, [HONEYPOT_FIELD]: 'https://spam.example' })).toEqual({ ok: false, error: 'honeypot' });
  });

  it('rejects a bad email, a bad website, a short or long challenge, and unknown options', () => {
    const fields = (overrides: Record<string, unknown>) => {
      const result = parseProjectApplication({ ...VALID, ...overrides });
      return result.ok ? {} : (result.fields ?? {});
    };
    expect(fields({ email: 'not-an-email' }).email).toMatch(/valid email/);
    expect(fields({ website: 'nope' }).website).toBeDefined();
    expect(fields({ challenge: 'Too short.' }).challenge).toMatch(/at least 20/);
    expect(fields({ challenge: 'x'.repeat(CHALLENGE_MAX + 1) }).challenge).toMatch(/under 1,500/);
    expect(fields({ orgSize: '1000+' }).orgSize).toBeDefined();
    expect(fields({ stage: 'Whenever' }).stage).toBeDefined();
  });

  it('needs no budget and ignores one if sent', () => {
    const result = parseProjectApplication({ ...VALID, budget: '$10k+', revenue: '$5M' });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).not.toHaveProperty('budget');
      expect(result.value).not.toHaveProperty('revenue');
    }
  });

  it('flags submissions completed too quickly', () => {
    expect(submissionTiming({ elapsedMs: 1200 })).toBe('too_fast');
    expect(submissionTiming({ elapsedMs: 45_000 })).toBe('ok');
    expect(submissionTiming({ startedAt: 1_000 }, 2_000)).toBe('too_fast');
    expect(submissionTiming({ startedAt: 1_000 }, 60_000)).toBe('ok');
    expect(submissionTiming({})).toBe('too_fast');
  });
});

describe('assessing a project application', () => {
  it('rates a specific, aligned, ready application from a COO as a priority consultation', () => {
    const assessment = assessProjectApplication(parsed());
    expect(assessment.classification).toBe('priority_consultation');
    expect(assessment.rationale.length).toBeGreaterThanOrEqual(2);
    expect(assessment.rationale.length).toBeLessThanOrEqual(5);
    expect(assessment.rationale.join(' ')).toMatch(/decision-maker/);
    expect(assessment.signals.specificity).toBe('specific');
  });

  it('treats a vague one-liner with no timeline as early stage or for review', () => {
    const assessment = assessProjectApplication(
      parsed({
        challenge: 'Not sure, we want to use AI somehow.',
        role: 'Assistant',
        stage: 'Exploring potential opportunities',
        timeline: 'No defined timeline',
        orgSize: '11–50',
      }),
    );
    expect(['early_stage', 'additional_review']).toContain(assessment.classification);
  });

  it('never rules an application out for a small organization alone', () => {
    const assessment = assessProjectApplication(parsed({ orgSize: '1–10', role: 'Founder' }));
    expect(assessment.classification).not.toBe('out_of_scope');
    expect(['priority_consultation', 'standard_consultation']).toContain(assessment.classification);
  });

  it('marks a job seeker as out of scope', () => {
    const assessment = assessProjectApplication(
      parsed({
        challenge: 'I am looking for a job as a machine learning engineer. Please find my resume attached and let me know.',
        role: 'Engineer',
      }),
    );
    expect(assessment.classification).toBe('out_of_scope');
    expect(assessment.rationale[0]).toMatch(/job seeking/);
  });

  it('marks a lead-selling pitch and an SEO-only ask as out of scope, but not SEO alongside automation', () => {
    expect(assessProjectApplication(parsed({ challenge: 'We sell leads and email lists for your industry at great rates.' })).classification).toBe(
      'out_of_scope',
    );
    expect(assessProjectApplication(parsed({ challenge: 'We need SEO and backlinks so we rank higher on Google this year.' })).classification).toBe(
      'out_of_scope',
    );
    expect(
      assessProjectApplication(parsed({ challenge: 'Our SEO agency sends leads into a spreadsheet; we want to automate routing them into HubSpot.' }))
        .classification,
    ).not.toBe('out_of_scope');
  });

  it('labels every classification for people and tags each in the CRM', () => {
    for (const [key, label] of Object.entries(CLASSIFICATION_LABELS)) {
      expect(label.length).toBeGreaterThan(5);
      expect(PROJECT_CLASSIFICATION_TAGS[key as keyof typeof PROJECT_CLASSIFICATION_TAGS]).toMatch(/^[a-z]+ - [a-z0-9][a-z0-9 ]*$/);
    }
    expect(SOURCE_TAGS.corporateWebsite).toMatch(/^[a-z]+ - [a-z0-9][a-z0-9 ]*$/);
    expect(TAGS.projectApplication).toMatch(/^[a-z]+ - [a-z0-9][a-z0-9 ]*$/);
  });
});

describe('routing and summary', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('uses the dedicated AI calendar unless overridden', () => {
    vi.stubEnv('SITE_AI_PROJECT_CALENDAR_URL', '');
    expect(projectCalendarUrl()).toBe(AI_DISCOVERY_CALENDAR_URL);
    vi.stubEnv('SITE_AI_PROJECT_CALENDAR_URL', ' https://calendar.example/own ');
    expect(projectCalendarUrl()).toBe('https://calendar.example/own');
  });

  it('offers the calendar only to consultations', () => {
    expect(projectNext('priority_consultation', 'https://cal')).toBe('book');
    expect(projectNext('standard_consultation', 'https://cal')).toBe('book');
    expect(projectNext('standard_consultation', null)).toBe('received');
    expect(projectNext('additional_review', 'https://cal')).toBe('received');
    expect(projectNext('early_stage', 'https://cal')).toBe('received');
    expect(projectNext('out_of_scope', 'https://cal')).toBe('received');
  });

  it('summarizes the answers with the classification and the application id', () => {
    const app = parsed({ industry: 'Other', industryOther: 'Marine services' });
    const rows = projectSummary(app, assessProjectApplication(app), 'app-1');
    const map = Object.fromEntries(rows);
    expect(map['Application ID']).toBe('app-1');
    expect(map.Industry).toBe('Other: Marine services');
    expect(map.Classification).toBeDefined();
    expect(rows.some(([label]) => /budget|revenue|invest|pric/i.test(label))).toBe(false);
  });

  it('keeps only known attribution fields and drops anything that looks like an email', () => {
    const clean = sanitizeAttribution({
      first: { channel: 'linkedin', source: 'linkedin', campaign: 'me@example.com', landing: '/discuss', clickIds: ['li_fat_id', 'x'.repeat(40)], extra: 'no' },
      last: 'garbage',
    });
    expect(clean.first).toMatchObject({ channel: 'linkedin', source: 'linkedin', campaign: '', landing: '/discuss', clickIds: ['li_fat_id'] });
    expect(clean.first).not.toHaveProperty('extra');
    expect(clean.last).toBeNull();
  });

  it('dedupes on email and challenge text, ignoring case and punctuation', () => {
    expect(normalizeChallenge('  Automate   Invoices! ')).toBe('automate invoices');
    expect(projectDedupeKey('A@B.co', 'Automate invoices.')).toBe(projectDedupeKey('a@b.co ', 'automate   INVOICES'));
    expect(projectDedupeKey('a@b.co', 'one')).not.toBe(projectDedupeKey('a@b.co', 'two'));
  });
});

describe('recording a project application', () => {
  const context: ProjectContext = {
    submissionId: '6f1c1d0e-2f5a-4c4b-9d1e-0a6b7c8d9e01',
    attribution: { first: { channel: 'linkedin', source: 'linkedin', landing: '/' }, last: null },
    page: '/discuss',
    userAgent: 'vitest',
    ipHash: 'hash-1',
  };

  function destinations(overrides: Partial<ProjectDestinations> = {}) {
    const failures: string[] = [];
    const live: ProjectDestinations = {
      persist: vi.fn(async (input) => ({ leadId: 'lead-1', inquiryId: input.inquiryId, duplicate: false, classification: null })),
      crm: vi.fn(async () => 'contact-1'),
      alert: vi.fn(async () => true),
      confirm: vi.fn(async () => true),
      logFailure: vi.fn(async (step: string) => {
        failures.push(step);
      }),
      ...overrides,
    };
    return { live, failures };
  }

  it('stores first, then writes the CRM, alerts the team and confirms to the applicant', async () => {
    const { live } = destinations();
    const result = await recordProjectApplication(parsed(), context, live);
    expect(result).toMatchObject({ ok: true, applicationId: context.submissionId, duplicate: false, classification: 'priority_consultation' });

    const stored = vi.mocked(live.persist).mock.calls[0][0];
    expect(stored.inquiryId).toBe(context.submissionId);
    expect(stored.attribution).toMatchObject({ ip_hash: 'hash-1', page: '/discuss', first: { channel: 'linkedin' } });
    expect(stored.assessment.classification).toBe('priority_consultation');
    expect(stored.dedupeKey).toBe(projectDedupeKey(VALID.email, VALID.challenge));

    const crm = vi.mocked(live.crm).mock.calls[0][0];
    expect(crm.tags).toEqual(['source - corporate website', 'project - website application', 'project - priority consultation']);
    expect(crm.note).toContain('Internal assessment: Priority consultation');
    expect(crm).not.toHaveProperty('phone');

    const alert = vi.mocked(live.alert).mock.calls[0][0];
    expect(alert.subject).toBe('Project application: Northwind Logistics — Priority consultation');
    expect(alert.rows.map(([label]) => label)).toEqual(expect.arrayContaining(['Application ID', 'Assessment', 'First touch', 'Last touch']));
    expect(alert.key).toBe(projectIdempotencyKeys(context.submissionId).alert);

    const confirm = vi.mocked(live.confirm).mock.calls[0][0];
    expect(confirm).toMatchObject({ to: 'jordan@northwindlogistics.com', next: result.ok ? result.next : 'x' });
    expect(confirm.key).toBe(projectIdempotencyKeys(context.submissionId).confirm);
  });

  it('fails, and sends nothing, when the application cannot be stored', async () => {
    const { live, failures } = destinations({ persist: vi.fn(async () => Promise.reject(new Error('db down'))) });
    const result = await recordProjectApplication(parsed(), context, live);
    expect(result).toEqual({ ok: false });
    expect(live.crm).not.toHaveBeenCalled();
    expect(live.alert).not.toHaveBeenCalled();
    expect(live.confirm).not.toHaveBeenCalled();
    expect(failures).toEqual(['site-project-pipeline']);
  });

  it('still succeeds when the CRM or an email fails after storing', async () => {
    const { live, failures } = destinations({
      crm: vi.fn(async () => Promise.reject(new Error('ghl down'))),
      confirm: vi.fn(async () => Promise.reject(new Error('resend down'))),
    });
    const result = await recordProjectApplication(parsed(), context, live);
    expect(result.ok).toBe(true);
    expect(live.alert).toHaveBeenCalledOnce();
    expect(failures.sort()).toEqual(['site-project-confirm', 'site-project-crm']);
  });

  it('answers a duplicate from the stored application without sending anything again', async () => {
    const { live } = destinations({
      persist: vi.fn(async () => ({ leadId: 'lead-1', inquiryId: 'earlier-id', duplicate: true, classification: 'additional_review' as const })),
    });
    const result = await recordProjectApplication(parsed(), context, live);
    expect(result).toEqual({ ok: true, applicationId: 'earlier-id', duplicate: true, next: 'received', classification: 'additional_review' });
    expect(live.crm).not.toHaveBeenCalled();
    expect(live.alert).not.toHaveBeenCalled();
    expect(live.confirm).not.toHaveBeenCalled();
  });

  it('uses idempotency keys that depend only on the application id', () => {
    const first = projectIdempotencyKeys('6f1c1d0e-2f5a-4c4b-9d1e-0a6b7c8d9e01');
    expect(projectIdempotencyKeys('6f1c1d0e-2f5a-4c4b-9d1e-0a6b7c8d9e01')).toEqual(first);
    expect(first.alert).not.toBe(first.confirm);
    expect(projectIdempotencyKeys('another').alert).not.toBe(first.alert);
  });

  it('replaces a submission id that is not a uuid', async () => {
    const { live } = destinations();
    await recordProjectApplication(parsed(), { ...context, submissionId: 'not-a-uuid' }, live);
    expect(vi.mocked(live.persist).mock.calls[0][0].inquiryId).toMatch(/^[0-9a-f-]{36}$/);
  });
});
