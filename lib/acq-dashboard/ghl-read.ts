import 'server-only';

import { ghlFetch } from '@/lib/acq/pipeline';
import { ghlPit } from '@/lib/ghl/pit';
import {
  CONTACT_FIELD_NAMES,
  DASH_ASSESSMENT_CALENDAR_ID,
  DASH_ASSESSMENT_FORM_ID,
  DASH_DEMO_CALENDAR_ID,
  DASH_LOCATION_ID,
  DASH_PIPELINE_ID,
  OPPORTUNITY_FIELD_NAMES,
  type ContactFieldKey,
  type OpportunityFieldKey,
} from './config';
import type { RawAppointment, RawContact, RawOpportunity, RawStage } from './types';

/**
 * Read-only HighLevel access for the dashboard. Every call is a GET, or the
 * documented contacts search POST — nothing in this file creates, updates,
 * tags or deletes anything. The token is the same PIT the lead pipeline
 * already uses (lib/ghl/pit); it never reaches the client.
 */

export async function dashboardGhlReady(): Promise<boolean> {
  return Boolean((await ghlPit()) && DASH_LOCATION_ID);
}

const str = (value: unknown): string => (typeof value === 'string' ? value : '');
const iso = (value: unknown): string => {
  if (typeof value === 'number' && Number.isFinite(value)) return new Date(value).toISOString();
  const text = str(value);
  const at = Date.parse(text);
  return Number.isFinite(at) ? new Date(at).toISOString() : '';
};

function parseMoney(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const cleaned = Number(value.replace(/[^0-9.-]/g, ''));
    return Number.isFinite(cleaned) && value.trim() !== '' ? cleaned : null;
  }
  return null;
}

/** HighLevel custom field entries appear as {id, value} or {id, fieldValue}. */
function fieldValue(entry: Record<string, unknown>): string {
  const raw = entry.fieldValue ?? entry.field_value ?? entry.value;
  if (typeof raw === 'number') return String(raw);
  return str(raw);
}

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '');

type FieldDef = { id: string; name: string; fieldKey: string };

let fieldDefCache: { at: number; defs: FieldDef[] } | null = null;

async function customFieldDefs(): Promise<FieldDef[]> {
  if (fieldDefCache && Date.now() - fieldDefCache.at < 10 * 60 * 1000) return fieldDefCache.defs;
  const payload = await ghlFetch<{ customFields?: Array<Record<string, unknown>> }>(
    `/locations/${DASH_LOCATION_ID}/customFields`,
    { method: 'GET' },
    'dash-custom-fields',
  );
  const defs = (payload.customFields ?? []).map((field) => ({
    id: str(field.id),
    name: str(field.name),
    fieldKey: str(field.fieldKey),
  }));
  fieldDefCache = { at: Date.now(), defs };
  return defs;
}

function resolveIds<K extends string>(defs: FieldDef[], wanted: Record<K, readonly string[]>): Map<string, K> {
  const byId = new Map<string, K>();
  for (const key of Object.keys(wanted) as K[]) {
    const aliases = wanted[key].map(normalize);
    const match = defs.find((def) =>
      [def.name, def.fieldKey.replace(/^(contact|opportunity)\./, '')].some((candidate) =>
        aliases.includes(normalize(candidate)),
      ),
    );
    if (match?.id) byId.set(match.id, key);
  }
  return byId;
}

export async function fetchStages(): Promise<RawStage[]> {
  const payload = await ghlFetch<{ pipelines?: Array<Record<string, unknown>> }>(
    `/opportunities/pipelines?locationId=${encodeURIComponent(DASH_LOCATION_ID)}`,
    { method: 'GET' },
    'dash-pipelines',
  );
  const pipeline = (payload.pipelines ?? []).find((row) => str(row.id) === DASH_PIPELINE_ID);
  const stages = Array.isArray(pipeline?.stages) ? (pipeline.stages as Array<Record<string, unknown>>) : [];
  return stages.map((stage, index) => ({
    id: str(stage.id),
    name: str(stage.name),
    position: typeof stage.position === 'number' ? stage.position : index,
  }));
}

export async function fetchOpportunities(): Promise<RawOpportunity[]> {
  const defs = await customFieldDefs();
  const fieldKeyById = resolveIds<OpportunityFieldKey>(defs, OPPORTUNITY_FIELD_NAMES);
  const out: RawOpportunity[] = [];
  for (let page = 1; page <= 20; page += 1) {
    const payload = await ghlFetch<{ opportunities?: Array<Record<string, unknown>>; meta?: { nextPage?: unknown } }>(
      `/opportunities/search?location_id=${encodeURIComponent(DASH_LOCATION_ID)}&pipeline_id=${encodeURIComponent(DASH_PIPELINE_ID)}&limit=100&page=${page}`,
      { method: 'GET' },
      'dash-opportunities',
    );
    const rows = payload.opportunities ?? [];
    for (const row of rows) {
      const contact = (row.contact ?? {}) as Record<string, unknown>;
      const values: Partial<Record<OpportunityFieldKey, string>> = {};
      const entries = Array.isArray(row.customFields) ? (row.customFields as Array<Record<string, unknown>>) : [];
      for (const entry of entries) {
        const key = fieldKeyById.get(str(entry.id));
        if (key) values[key] = fieldValue(entry);
      }
      out.push({
        id: str(row.id),
        name: str(row.name),
        contactId: str(row.contactId) || str(contact.id),
        status: str(row.status).toLowerCase() || 'open',
        pipelineStageId: str(row.pipelineStageId),
        createdAt: iso(row.createdAt),
        movedAt:
          iso(row.lastStatusChangeAt) || iso(row.lastStageChangeAt) || iso(row.updatedAt) || iso(row.createdAt),
        proposalValue: parseMoney(values.proposalValue ?? null),
        signedValue: parseMoney(values.signedValue ?? null),
        collectedCash: parseMoney(values.collectedCash ?? null),
        lossReason: values.lossReason ?? '',
        acquisitionProblem: values.acquisitionProblem ?? '',
      });
    }
    if (rows.length < 100) break;
  }
  return out;
}

async function fetchCalendarEvents(calendarId: string, fromMs: number, toMs: number): Promise<RawAppointment[]> {
  const payload = await ghlFetch<{ events?: Array<Record<string, unknown>> }>(
    `/calendars/events?locationId=${encodeURIComponent(DASH_LOCATION_ID)}&calendarId=${encodeURIComponent(calendarId)}&startTime=${fromMs}&endTime=${toMs}`,
    { method: 'GET' },
    'dash-calendar-events',
  );
  return (payload.events ?? []).map((event) => ({
    id: str(event.id),
    calendarId,
    contactId: str(event.contactId),
    title: str(event.title),
    status: str(event.appointmentStatus) || str(event.status) || 'new',
    startTime: iso(event.startTime),
    bookedAt: iso(event.dateAdded) || iso(event.createdAt) || iso(event.startTime),
  }));
}

export async function fetchAppointments(fromMs: number): Promise<{
  assessment: RawAppointment[];
  demo: RawAppointment[];
}> {
  // Window: the range start through 90 days out, so upcoming calls are included.
  const toMs = Date.now() + 90 * 24 * 60 * 60 * 1000;
  const [assessment, demo] = await Promise.all([
    fetchCalendarEvents(DASH_ASSESSMENT_CALENDAR_ID, fromMs, toMs),
    fetchCalendarEvents(DASH_DEMO_CALENDAR_ID, fromMs, toMs),
  ]);
  return { assessment, demo };
}

/** "YouTube videos (in order): a > b > c" from a da_attr journey note. */
export function journeyVideosFromNotes(notes: string[]): string[] {
  const videoId = /^[A-Za-z0-9_-]{11}$/;
  for (const note of notes) {
    for (const line of note.split('\n')) {
      const match = line.match(/YouTube videos \(in order\)\s*:?\s*(.+)$/i);
      if (!match) continue;
      const ids = match[1]
        .split('>')
        .map((part) => part.trim())
        .filter((part) => videoId.test(part));
      if (ids.length) return ids;
    }
  }
  return [];
}

function contactFromRecord(record: Record<string, unknown>, fieldKeyById: Map<string, ContactFieldKey>): RawContact {
  const fields: Partial<Record<ContactFieldKey, string>> = {};
  const entries = Array.isArray(record.customFields) ? (record.customFields as Array<Record<string, unknown>>) : [];
  for (const entry of entries) {
    const key = fieldKeyById.get(str(entry.id));
    const value = fieldValue(entry);
    if (key && value) fields[key] = value;
  }
  const attributions = Array.isArray(record.attributions)
    ? (record.attributions as Array<Record<string, unknown>>)
    : [];
  const lastAttribution = attributions[attributions.length - 1] ?? {};
  const attributionSource = (record.lastAttributionSource ?? record.attributionSource ?? {}) as Record<
    string,
    unknown
  >;
  const name =
    str(record.contactName) ||
    [str(record.firstName), str(record.lastName)].filter(Boolean).join(' ') ||
    str(record.fullNameLowerCase);
  return {
    id: str(record.id),
    name,
    email: str(record.email),
    createdAt: iso(record.dateAdded) || iso(record.createdAt),
    tags: Array.isArray(record.tags) ? (record.tags as unknown[]).map(str).filter(Boolean) : [],
    utmSource: str(lastAttribution.utmSource) || str(attributionSource.utmSource),
    utmMedium: str(lastAttribution.utmMedium) || str(attributionSource.utmMedium),
    fields,
    journeyVideos: [],
  };
}

/**
 * Contacts created in the window, by search; plus any specific contacts the
 * appointments and opportunities reference that the window missed.
 */
export async function fetchContacts(
  fromIso: string,
  extraIds: string[],
): Promise<{ contacts: RawContact[]; warnings: string[] }> {
  const warnings: string[] = [];
  const defs = await customFieldDefs().catch(() => [] as FieldDef[]);
  const fieldKeyById = resolveIds<ContactFieldKey>(defs, CONTACT_FIELD_NAMES);

  const contacts = new Map<string, RawContact>();
  try {
    let searchAfter: unknown[] | undefined;
    for (let page = 0; page < 10; page += 1) {
      const payload = await ghlFetch<{
        contacts?: Array<Record<string, unknown>>;
        total?: number;
      }>(`/contacts/search`, {
        method: 'POST',
        body: JSON.stringify({
          locationId: DASH_LOCATION_ID,
          pageLimit: 100,
          ...(searchAfter ? { searchAfter } : {}),
          filters: [{ field: 'dateAdded', operator: 'range', value: { gte: fromIso } }],
          sort: [{ field: 'dateAdded', direction: 'desc' }],
        }),
      }, 'dash-contacts-search');
      const rows = payload.contacts ?? [];
      for (const row of rows) {
        const contact = contactFromRecord(row, fieldKeyById);
        if (contact.id) contacts.set(contact.id, contact);
      }
      if (rows.length < 100) break;
      const last = rows[rows.length - 1] as Record<string, unknown>;
      searchAfter = Array.isArray(last.searchAfter) ? (last.searchAfter as unknown[]) : undefined;
      if (!searchAfter) break;
    }
  } catch (error) {
    warnings.push(
      `Contact search failed, so lead counts and attribution may be incomplete: ${error instanceof Error ? error.message : 'unknown error'}`,
    );
  }

  const missing = [...new Set(extraIds)].filter((id) => id && !contacts.has(id)).slice(0, 80);
  for (let start = 0; start < missing.length; start += 10) {
    const batch = missing.slice(start, start + 10);
    const loaded = await Promise.all(
      batch.map(async (id) => {
        try {
          const payload = await ghlFetch<{ contact?: Record<string, unknown> }>(
            `/contacts/${encodeURIComponent(id)}`,
            { method: 'GET' },
            'dash-contact',
          );
          return payload.contact ? contactFromRecord(payload.contact, fieldKeyById) : null;
        } catch {
          return null;
        }
      }),
    );
    for (const contact of loaded) {
      if (contact?.id) contacts.set(contact.id, contact);
    }
  }

  return { contacts: [...contacts.values()], warnings };
}

/**
 * The da_attr video journey is appended to contact notes when a form is
 * submitted. Read notes only for contacts that can appear in the journey view.
 */
export async function attachJourneys(contacts: RawContact[], convertingIds: Set<string>): Promise<void> {
  const wanted = contacts.filter((contact) => convertingIds.has(contact.id)).slice(0, 50);
  for (let start = 0; start < wanted.length; start += 10) {
    const batch = wanted.slice(start, start + 10);
    await Promise.all(
      batch.map(async (contact) => {
        try {
          const payload = await ghlFetch<{ notes?: Array<Record<string, unknown>> }>(
            `/contacts/${encodeURIComponent(contact.id)}/notes`,
            { method: 'GET' },
            'dash-contact-notes',
          );
          contact.journeyVideos = journeyVideosFromNotes((payload.notes ?? []).map((note) => str(note.body)));
        } catch {
          // A missing note only loses the ordered journey; the video field remains.
        }
      }),
    );
  }
}

export async function fetchFormSubmissions(fromIso: string, toIso: string): Promise<string[]> {
  const startAt = fromIso.slice(0, 10);
  const endAt = toIso.slice(0, 10);
  const out: string[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const payload = await ghlFetch<{ submissions?: Array<Record<string, unknown>>; meta?: Record<string, unknown> }>(
      `/forms/submissions?locationId=${encodeURIComponent(DASH_LOCATION_ID)}&formId=${encodeURIComponent(DASH_ASSESSMENT_FORM_ID)}&startAt=${startAt}&endAt=${endAt}&limit=100&page=${page}`,
      { method: 'GET' },
      'dash-form-submissions',
    );
    const rows = payload.submissions ?? [];
    for (const row of rows) {
      const at = iso(row.createdAt);
      if (at) out.push(at);
    }
    if (rows.length < 100) break;
  }
  return out;
}
