import 'server-only';

import { createSign } from 'node:crypto';

import { ghlPit } from '@/lib/ghl/pit';
import { serviceRoleClient } from '@/lib/workspace/db';

import {
  AI_DISCOVERY_APPLICANT_TAG,
  AI_DISCOVERY_SHEET_ID,
  AI_DISCOVERY_SHEET_TAB,
  AI_DISCOVERY_SOURCE,
  TIER_TAGS,
  discoveryBookPath,
  ghlCustomFields,
  leadSheetRow,
  opportunityName,
  scoreAiDiscovery,
  tierTag,
  type AiDiscoveryApplication,
  type LeadScore,
} from './ai-discovery';

const GHL_API = 'https://services.leadconnectorhq.com';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';

type TrackerIds = { contactId: string; opportunityId: string };

const EMPTY_IDS: TrackerIds = { contactId: '', opportunityId: '' };

function locationId(): string {
  return process.env.AI_DISCOVERY_LOCATION_ID?.trim() || process.env.GHL_LOCATION_ID?.trim() || process.env.ACQ_GHL_LOCATION_ID?.trim() || '';
}

function envValue(name: string): string {
  const value = process.env[name];
  return typeof value === 'string' ? value.trim() : '';
}

function safeError(error: unknown, secrets: string[]): string {
  let message = error instanceof Error ? error.message : String(error);
  for (const secret of secrets) {
    if (secret.length > 8) message = message.split(secret).join('[redacted]');
  }
  return message.slice(0, 500);
}

function logFailure(tracker: string, error: unknown, secrets: string[] = []): void {
  console.error(`[ai-discovery:${tracker}]`, safeError(error, secrets));
}

async function runTracker<T>(tracker: string, run: () => Promise<T>, secrets: string[] = []): Promise<T | null> {
  try {
    return await run();
  } catch (error) {
    logFailure(tracker, error, secrets);
    return null;
  }
}

type GhlResult = { ok: boolean; status: number; json: unknown };

async function ghl(token: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<GhlResult> {
  const response = await fetch(`${GHL_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Version: '2021-07-28',
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
    cache: 'no-store',
  });
  const text = await response.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  if (!response.ok) {
    const detail = text.replace(token, '[redacted]').slice(0, 300);
    throw new Error(`ghl_${method} ${path.split('?')[0]} ${response.status} ${detail}`);
  }
  return { ok: true, status: response.status, json };
}

function contactIdFrom(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return '';
  const record = payload as { contact?: { id?: string }; id?: string };
  return record.contact?.id || record.id || '';
}

function opportunityIdFrom(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return '';
  const record = payload as { opportunity?: { id?: string }; id?: string };
  return record.opportunity?.id || record.id || '';
}

async function writeGhl(application: AiDiscoveryApplication, score: LeadScore): Promise<TrackerIds> {
  if (envValue('GHL_AI_DISCOVERY_MOCK') === '1') {
    console.info('[ai-discovery:ghl] mock write', { email: application.email, score: score.score, tier: score.tier });
    return { contactId: 'mock-contact', opportunityId: 'mock-opportunity' };
  }

  const token = await ghlPit();
  const location = locationId();
  if (!token || !location) throw new Error('ghl_not_configured');

  const upsert = await ghl(token, 'POST', '/contacts/upsert', {
    locationId: location,
    email: application.email,
    phone: application.phone,
    firstName: application.firstName,
    lastName: application.lastName,
    name: application.fullName,
    companyName: application.company,
    ...(application.website ? { website: application.website } : {}),
    source: AI_DISCOVERY_SOURCE,
    tags: [AI_DISCOVERY_APPLICANT_TAG, tierTag(score.tier)],
    customFields: ghlCustomFields(application),
  });
  const contactId = contactIdFrom(upsert.json);
  if (!contactId) throw new Error('ghl_upsert_failed: missing contact id');

  const keep = tierTag(score.tier);
  await runTracker('ghl-tags', () =>
    ghl(token, 'POST', `/contacts/${contactId}/tags`, { tags: [AI_DISCOVERY_APPLICANT_TAG, keep] }),
  );
  await runTracker('ghl-tags', () =>
    ghl(token, 'DELETE', `/contacts/${contactId}/tags`, {
      tags: TIER_TAGS.filter((tag) => tag !== keep),
    }),
  );
  await runTracker('ghl-note', () =>
    ghl(token, 'POST', `/contacts/${contactId}/notes`, {
      body: [
        `${AI_DISCOVERY_SOURCE} · ${score.tier} · ${score.score}/100`,
        `Role: ${application.role}`,
        `Problem: ${application.problem}`,
        application.challenge ? `Details: ${application.challenge}` : '',
        `Awareness: ${application.awareness}`,
        `Timeline: ${application.timeline}`,
        `Budget: ${application.budget}`,
        `Decision: ${application.decision}`,
        application.website ? `Website: ${application.website}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    }),
  );

  const pipelineId = envValue('AI_DISCOVERY_PIPELINE_ID');
  const stageId = envValue('AI_DISCOVERY_STAGE_ID');
  if (!pipelineId || !stageId) {
    console.warn('[ai-discovery:ghl] opportunity skipped: set AI_DISCOVERY_PIPELINE_ID and AI_DISCOVERY_STAGE_ID');
    return { contactId, opportunityId: '' };
  }

  let opportunityId = '';
  try {
    const name = opportunityName(application);
    const found = await ghl(
      token,
      'GET',
      `/opportunities/search?location_id=${encodeURIComponent(location)}&contact_id=${encodeURIComponent(contactId)}&pipeline_id=${encodeURIComponent(pipelineId)}&limit=1`,
    );
    const existing =
      found.json && typeof found.json === 'object'
        ? ((found.json as { opportunities?: Array<{ id?: string }> }).opportunities ?? []).find((item) => item.id)?.id
        : '';
    if (existing) {
      await ghl(token, 'PUT', `/opportunities/${existing}`, {
        pipelineId,
        pipelineStageId: stageId,
        name,
        status: 'open',
      });
      opportunityId = existing;
    } else {
      const created = await ghl(token, 'POST', '/opportunities/', {
        locationId: location,
        pipelineId,
        pipelineStageId: stageId,
        contactId,
        name,
        status: 'open',
        monetaryValue: 0,
      });
      opportunityId = opportunityIdFrom(created.json);
    }
  } catch (error) {
    logFailure('ghl-opportunity', error, [token]);
  }

  return { contactId, opportunityId };
}

async function writeSupabase(application: AiDiscoveryApplication, score: LeadScore, ids: TrackerIds): Promise<void> {
  const db = serviceRoleClient();
  if (!db) throw new Error('supabase_not_configured');

  const summary = `AI Discovery (${score.tier}, ${score.score}/100). ${application.problem}`;
  const discovery = {
    source: AI_DISCOVERY_SOURCE,
    score: score.score,
    tier: score.tier,
    website: application.website,
    role: application.role,
    problem: application.problem,
    challenge: application.challenge,
    awareness: application.awareness,
    timeline: application.timeline,
    budget: application.budget,
    decision: application.decision,
    ghlContactId: ids.contactId,
    ghlOpportunityId: ids.opportunityId,
    at: new Date().toISOString(),
  };

  const { data: existingRaw, error: readError } = await db
    .from('da_leads')
    .select('id, stage, notes, payload, ghl_contact_id')
    .eq('email', application.email)
    .maybeSingle();
  if (readError) throw new Error(readError.message);

  const existing = existingRaw as {
    id?: string;
    notes?: string;
    payload?: Record<string, unknown> | null;
    ghl_contact_id?: string;
  } | null;

  if (!existing?.id) {
    const { error } = await db.from('da_leads').insert({
      full_name: application.fullName,
      email: application.email,
      phone: application.phone,
      company_name: application.company,
      stage: 'Qualified - Not Booked',
      ghl_contact_id: ids.contactId,
      next_action: 'Book the AI Solution Discovery call',
      notes: summary.slice(0, 20000),
      payload: { source: AI_DISCOVERY_SOURCE, origin: 'ai-engineer', aiDiscovery: discovery },
    });
    if (error) throw new Error(error.message);
    return;
  }

  const previous = existing.payload && typeof existing.payload === 'object' ? existing.payload : {};
  const notes = existing.notes?.includes('AI Discovery')
    ? existing.notes
    : `${existing.notes ? `${existing.notes}\n` : ''}${summary}`.slice(0, 20000);
  const { error } = await db
    .from('da_leads')
    .update({
      full_name: application.fullName,
      phone: application.phone,
      company_name: application.company,
      ghl_contact_id: ids.contactId || existing.ghl_contact_id || '',
      notes,
      payload: { ...previous, last_inquiry: 'ai_discovery', aiDiscovery: discovery },
    })
    .eq('id', existing.id);
  if (error) throw new Error(error.message);
}

type SheetsConfig = { email: string; privateKey: string; spreadsheetId: string };

export function readSheetsConfig(): SheetsConfig | null {
  const email = envValue('GOOGLE_SERVICE_ACCOUNT_EMAIL') || envValue('GOOGLE_DRIVE_CLIENT_EMAIL');
  const privateKey = (envValue('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY') || envValue('GOOGLE_DRIVE_PRIVATE_KEY')).replace(
    /\\n/g,
    '\n',
  );
  const spreadsheetId = envValue('GOOGLE_SHEETS_LEAD_TRACKER_ID') || AI_DISCOVERY_SHEET_ID;
  if (!email || !privateKey) return null;
  return { email, privateKey, spreadsheetId };
}

const base64url = (input: string | Buffer) =>
  Buffer.from(input).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

let cachedToken: { token: string; expiresAt: number; email: string } | null = null;

/** Test hook. Production callers never need this. */
export function forgetSheetsToken(): void {
  cachedToken = null;
}

async function sheetsAccessToken(config: SheetsConfig): Promise<string> {
  if (cachedToken && cachedToken.email === config.email && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token;
  }
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64url(
    JSON.stringify({
      iss: config.email,
      scope: SHEETS_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    }),
  );
  const signature = base64url(createSign('RSA-SHA256').update(`${header}.${claims}`).sign(config.privateKey));
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claims}.${signature}`,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`sheets_auth_failed: ${response.status}`);
  const body = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!body.access_token) throw new Error('sheets_auth_failed: no token');
  cachedToken = {
    token: body.access_token,
    expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000,
    email: config.email,
  };
  return cachedToken.token;
}

async function writeSheet(
  application: AiDiscoveryApplication,
  score: LeadScore,
  ids: TrackerIds,
  submittedAt: Date,
): Promise<void> {
  const config = readSheetsConfig();
  if (!config) throw new Error('sheets_not_configured');
  const token = await sheetsAccessToken(config);
  const range = encodeURIComponent(`${AI_DISCOVERY_SHEET_TAB}!A:T`);
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}` +
    `/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      values: [leadSheetRow({ application, score, contactId: ids.contactId, opportunityId: ids.opportunityId, submittedAt })],
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`sheets_append_failed: ${response.status}`);
}

/**
 * Writes the application to GoHighLevel, da_leads, and the lead tracker sheet.
 * Each write is independent: a failure is logged and the others still run.
 * The caller always redirects to booking after a valid application.
 */
export async function recordAiDiscovery(
  application: AiDiscoveryApplication,
  submittedAt: Date = new Date(),
): Promise<{ bookPath: string; score: LeadScore; ids: TrackerIds }> {
  const score = scoreAiDiscovery(application);
  console.info('[ai-discovery] scored', { email: application.email, score: score.score, tier: score.tier });

  const ids = (await runTracker('ghl', () => writeGhl(application, score))) ?? EMPTY_IDS;
  await Promise.all([
    runTracker('supabase', () => writeSupabase(application, score, ids)),
    runTracker('sheets', () => writeSheet(application, score, ids, submittedAt)),
  ]);

  return { bookPath: discoveryBookPath(application), score, ids };
}
