import { generateKeyPairSync } from 'node:crypto';

import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { HONEYPOT_FIELD } from './forms';
import {
  AI_DISCOVERY_FIELD_IDS,
  AI_DISCOVERY_SOURCE,
  SCORE_WEIGHTS,
  SHEET_HEADERS,
  discoveryBookPath,
  discoveryCalendarSrc,
  ghlCustomFields,
  leadSheetRow,
  parseAiDiscovery,
  scoreAiDiscovery,
} from './ai-discovery';
import { forgetSheetsToken, recordAiDiscovery } from './ai-discovery-server';

const application = {
  fullName: 'Ada Lovelace',
  email: 'Ada@Analytical.example',
  phone: '(202) 555-0199',
  company: 'Analytical Engines',
  website: 'analytical.example',
  role: 'Owner/Founder',
  problem: 'Repetitive admin or data entry',
  challenge: 'Invoices are re-keyed into two systems.',
  awareness: 'Clear build idea',
  timeline: 'ASAP',
  budget: '$10k+',
  decision: 'Just me',
};

function parsed() {
  const result = parseAiDiscovery(application);
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

describe('AI discovery application', () => {
  it('parses a complete application and normalizes email, phone and website', () => {
    const value = parsed();
    expect(value.email).toBe('ada@analytical.example');
    expect(value.phone).toBe('+12025550199');
    expect(value.website).toBe('https://analytical.example');
    expect(value.firstName).toBe('Ada');
    expect(value.lastName).toBe('Lovelace');
  });

  it('allows a blank website and blank details', () => {
    const result = parseAiDiscovery({ ...application, website: '  ', challenge: '' });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.website).toBeNull();
      expect(result.value.challenge).toBe('');
    }
  });

  it('rejects a bad email, phone, url, single name and unknown option', () => {
    const result = parseAiDiscovery({
      ...application,
      fullName: 'Ada',
      email: 'not-an-email',
      phone: '123',
      website: 'not a url',
      role: 'Intern',
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fields?.fullName).toMatch(/first and last/i);
      expect(result.fields?.email).toMatch(/valid email/i);
      expect(result.fields?.phone).toMatch(/valid phone/i);
      expect(result.fields?.website).toMatch(/valid website/i);
      expect(result.fields?.role).toMatch(/role/i);
    }
  });

  it('treats a filled honeypot as spam', () => {
    const result = parseAiDiscovery({ ...application, [HONEYPOT_FIELD]: 'https://spam.example' });
    expect(result).toMatchObject({ ok: false, error: 'honeypot' });
  });

  it('scores hot, warm and cold from the documented weights', () => {
    expect(scoreAiDiscovery(parsed())).toEqual({ score: 99, tier: 'Hot' });
    const warm = scoreAiDiscovery({
      ...parsed(),
      budget: 'Under $3k',
      timeline: 'ASAP',
      role: 'Owner/Founder',
      decision: 'Just me',
      awareness: 'Project fully defined',
    });
    expect(warm).toEqual({ score: 66, tier: 'Warm' });
    const unsure = scoreAiDiscovery({ ...parsed(), budget: 'Not sure yet', awareness: 'Project fully defined' });
    expect(unsure).toEqual({ score: 72, tier: 'Warm' });
    const cold = scoreAiDiscovery({
      budget: 'Under $3k',
      timeline: 'Just researching',
      role: 'Other',
      decision: 'Someone else decides',
      awareness: 'Something feels off',
    });
    expect(cold).toEqual({ score: 16, tier: 'Cold' });
    const max =
      Math.max(...Object.values(SCORE_WEIGHTS.budget)) +
      Math.max(...Object.values(SCORE_WEIGHTS.timeline)) +
      Math.max(...Object.values(SCORE_WEIGHTS.role)) +
      Math.max(...Object.values(SCORE_WEIGHTS.decision)) +
      Math.max(...Object.values(SCORE_WEIGHTS.awareness));
    expect(max).toBe(100);
  });

  it('builds the booking path and calendar prefill', () => {
    const value = parsed();
    const path = discoveryBookPath(value);
    expect(path.startsWith('/AI-Engineer/book?')).toBe(true);
    const params = new URL(path, 'https://www.divineacquisition.io').searchParams;
    expect(params.get('first_name')).toBe('Ada');
    expect(params.get('email')).toBe('ada@analytical.example');
    expect(params.get('phone')).toBe('+12025550199');

    const src = new URL(discoveryCalendarSrc(value));
    expect(src.pathname).toBe('/widget/bookings/divineacq-ai-discovery');
    expect(src.searchParams.get('full_name')).toBe('Ada Lovelace');
    expect(src.searchParams.get('phone')).toBe('+12025550199');
  });

  it('puts custom fields on the GHL ids and leaves booked-call blank on the sheet', () => {
    const value = parsed();
    const fields = ghlCustomFields(value);
    expect(fields.map((field) => field.id)).toEqual([
      AI_DISCOVERY_FIELD_IDS.role,
      AI_DISCOVERY_FIELD_IDS.problem,
      AI_DISCOVERY_FIELD_IDS.awareness,
      AI_DISCOVERY_FIELD_IDS.timeline,
      AI_DISCOVERY_FIELD_IDS.budget,
      AI_DISCOVERY_FIELD_IDS.decision,
      AI_DISCOVERY_FIELD_IDS.challenge,
    ]);
    const row = leadSheetRow({
      application: { ...value, company: '=IMPORTXML()' },
      score: { score: 99, tier: 'Hot' },
      contactId: 'c-1',
      opportunityId: 'o-1',
      submittedAt: new Date('2026-12-09T06:53:00Z'),
    });
    expect(row).toHaveLength(SHEET_HEADERS.length);
    expect(row[0]).toBe('2026-12-09 01:53:00 ET');
    expect(row[5]).toBe("'=IMPORTXML()");
    expect(row[14]).toBe(99);
    expect(row[15]).toBe('Hot');
    expect(row[16]).toBe('c-1');
    expect(row[17]).toBe('o-1');
    expect(row[18]).toBe('');
    expect(row[19]).toBe(AI_DISCOVERY_SOURCE);
    expect(SHEET_HEADERS[18]).toBe('Booked Call');
  });
});

describe('AI discovery trackers', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    forgetSheetsToken();
    vi.restoreAllMocks();
  });

  it('still returns the booking path when GoHighLevel and Sheets both fail', async () => {
    vi.stubEnv('GHL_PIT_TOKEN', 'pit-test-token');
    vi.stubEnv('GHL_LOCATION_ID', 'loc-test');
    vi.stubEnv('GOOGLE_SERVICE_ACCOUNT_EMAIL', '');
    vi.stubEnv('GOOGLE_DRIVE_CLIENT_EMAIL', '');
    const fetchMock = vi.fn(async () => new Response('nope', { status: 500 }));
    vi.stubGlobal('fetch', fetchMock);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const result = await recordAiDiscovery(parsed(), new Date('2026-12-09T06:53:00Z'));

    expect(result.bookPath).toContain('/AI-Engineer/book?');
    expect(result.score).toEqual({ score: 99, tier: 'Hot' });
    expect(fetchMock).toHaveBeenCalled();
    expect(error.mock.calls.some((call) => String(call[0]).includes('[ai-discovery:ghl]'))).toBe(true);
    expect(error.mock.calls.some((call) => String(call[0]).includes('[ai-discovery:sheets]'))).toBe(true);
    expect(error.mock.calls.some((call) => String(call[0]).includes('[ai-discovery:supabase]'))).toBe(true);
  });

  it('writes GHL, then the sheet, and does not stop when the sheet rejects', async () => {
    const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
    vi.stubEnv('GHL_PRIVATE_INTEGRATION_TOKEN', 'pit-test-token');
    vi.stubEnv('GHL_LOCATION_ID', 'pNbNaLXpftikGN2jOFKG');
    vi.stubEnv('AI_DISCOVERY_PIPELINE_ID', 'pipe-1');
    vi.stubEnv('AI_DISCOVERY_STAGE_ID', 'stage-1');
    vi.stubEnv('GOOGLE_SERVICE_ACCOUNT_EMAIL', 'sheets@example.iam.gserviceaccount.com');
    vi.stubEnv('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY', pem);
    vi.stubEnv('GOOGLE_SHEETS_LEAD_TRACKER_ID', 'sheet-1');

    const calls: Array<{ url: string; body: string }> = [];
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const body = typeof init?.body === 'string' ? init.body : '';
      calls.push({ url, body });
      if (url.includes('oauth2.googleapis.com')) {
        return new Response(JSON.stringify({ access_token: 'sheet-token', expires_in: 3600 }), { status: 200 });
      }
      if (url.includes('/contacts/upsert')) {
        return new Response(JSON.stringify({ contact: { id: 'c-1' } }), { status: 200 });
      }
      if (url.includes('/opportunities/search')) {
        return new Response(JSON.stringify({ opportunities: [] }), { status: 200 });
      }
      if (url.includes('/opportunities/')) {
        return new Response(JSON.stringify({ opportunity: { id: 'o-1' } }), { status: 200 });
      }
      if (url.includes('sheets.googleapis.com')) {
        return new Response('forbidden', { status: 403 });
      }
      return new Response('{}', { status: 200 });
    }));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const result = await recordAiDiscovery(parsed(), new Date('2026-12-09T06:53:00Z'));

    expect(result.bookPath).toContain('email=ada%40analytical.example');
    expect(result.ids).toEqual({ contactId: 'c-1', opportunityId: 'o-1' });
    const upsert = calls.find((call) => call.url.includes('/contacts/upsert'));
    const upsertBody = JSON.parse(upsert?.body ?? '{}') as {
      source?: string;
      tags?: string[];
      customFields?: Array<{ id: string }>;
      monetaryValue?: number;
    };
    expect(upsertBody.source).toBe(AI_DISCOVERY_SOURCE);
    expect(upsertBody.tags).toEqual(['ai-discovery-applicant', 'ai-lead-hot']);
    expect(upsertBody.customFields?.map((field) => field.id)).toContain(AI_DISCOVERY_FIELD_IDS.budget);
    const created = calls.find((call) => call.url.endsWith('/opportunities/') || call.url.includes('/opportunities/'));
    const opportunity = JSON.parse(calls.find((call) => call.body.includes('monetaryValue'))?.body ?? '{}') as {
      name?: string;
      monetaryValue?: number;
    };
    expect(opportunity.name).toBe('Ada Lovelace | AI Discovery');
    expect(opportunity.monetaryValue).toBe(0);
    expect(created).toBeTruthy();
    const sheet = calls.find((call) => call.url.includes('sheets.googleapis.com'));
    expect(sheet?.url).toContain('valueInputOption=USER_ENTERED');
    expect(sheet?.url).toContain('sheet-1');
    const sheetBody = JSON.parse(sheet?.body ?? '{}') as { values?: Array<Array<string | number>> };
    expect(sheetBody.values?.[0]?.[16]).toBe('c-1');
    expect(sheetBody.values?.[0]?.[17]).toBe('o-1');
    expect(sheetBody.values?.[0]?.[18]).toBe('');
  });
});
