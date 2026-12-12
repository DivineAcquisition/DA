/**
 * Intake: every public form, where its submissions are stored, and the desk
 * that works them. The Intake page reads these stores directly; nothing is
 * copied, so each submission keeps one home and the desks that already work
 * them are unchanged.
 */

export const INTAKE_SOURCES = ['careers', 'sdr', 'site', 'acquisition', 'strategy', 'assessment'] as const;
export type IntakeSource = (typeof INTAKE_SOURCES)[number];

export type IntakeSourceMeta = {
  label: string;
  /** The public form or forms that write here. */
  forms: string;
  /** The table each submission is stored in. */
  table: string;
  /** Where the submission is worked, if a desk exists for it. */
  desk: { label: string; href: string } | null;
};

export const SOURCE_META: Record<IntakeSource, IntakeSourceMeta> = {
  careers: {
    label: 'Careers applications',
    forms: 'The three positions on hiring.divineacquisition.io, and roles the site used to advertise',
    table: 'role_application (talent track)',
    desk: { label: 'Talent', href: '/workspace/talent' },
  },
  sdr: {
    label: 'SDR placement applications',
    forms: 'The SDR Placement application on hiring.divineacquisition.io/hiring/sdr-placement',
    table: 'role_application (Sales Operator track)',
    desk: { label: 'Applicants', href: '/workspace/operators/applicants' },
  },
  site: {
    label: 'Site inquiries',
    forms: 'Project application, AI project inquiry, diagnostic, discovery, podcast, sales review and cleaning audit forms',
    table: 'site_inquiry (each also opens a lead in da_leads)',
    desk: { label: 'Pipeline', href: '/workspace/pipeline' },
  },
  acquisition: {
    label: 'Acquisition leads',
    forms: 'Acquisition funnel applications and lead forms that reach the pipeline directly',
    table: 'da_leads',
    desk: { label: 'Pipeline', href: '/workspace/pipeline' },
  },
  strategy: {
    label: 'Strategy session bookings',
    forms: 'The strategy session booking form (/go)',
    table: 'go_strategy_bookings',
    desk: null,
  },
  assessment: {
    label: 'Assessment bookings',
    forms: 'Assessment times booked from an invite link',
    table: 'assessment_booking',
    desk: null,
  },
};

export function isIntakeSource(value: string | undefined): value is IntakeSource {
  return (INTAKE_SOURCES as readonly string[]).includes(value ?? '');
}

export const SITE_INQUIRY_LABEL: Record<string, string> = {
  ai_application: 'Project application',
  ai_project: 'AI project inquiry',
  diagnostic: 'Diagnostic request',
  discovery: 'Pre-discovery answers',
  podcast: 'Podcast 1-on-1 request',
  sales_review: 'Sales operations review',
  cleaning_audit: 'Cleaning audit',
};

export type IntakeDetail = { label: string; value: string };

export type IntakeRow = {
  key: string;
  source: IntakeSource;
  /** The form, as a person would name it. */
  form: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  receivedAt: string;
  status: string | null;
  storedIn: string;
  /** The record on its desk, when there is one. */
  href: string | null;
  details: IntakeDetail[];
};

const MAX_VALUE = 600;
const ISO_TIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/;

/** A stored timestamp in Eastern time, the team's core hours. */
export function easternTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })} ET`;
}
const humanKey = (key: string) => key.replace(/[_-]+/g, ' ').replace(/\b\w/, (first) => first.toUpperCase());

/** A short readable value for a stored answer: text as is, lists joined, objects summarised. Long text is cut. */
export function readableValue(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  let text: string;
  if (Array.isArray(value)) text = value.map((item) => readableValue(item)).filter(Boolean).join(', ');
  else if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    // The careers form stores {prompt, answer}.
    if (typeof record.answer === 'string') text = record.answer;
    else text = Object.entries(record).map(([key, inner]) => `${humanKey(key)}: ${readableValue(inner) ?? '—'}`).join('; ');
  } else if (typeof value === 'boolean') text = value ? 'Yes' : 'No';
  else if (typeof value === 'string' && ISO_TIME.test(value)) text = easternTime(value);
  else text = String(value);
  text = text.trim();
  if (!text) return null;
  return text.length > MAX_VALUE ? `${text.slice(0, MAX_VALUE - 1)}…` : text;
}

/** Answers stored as a JSON object, one detail per key. Careers answers use their prompt as the label. */
export function answerDetails(answers: unknown): IntakeDetail[] {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return [];
  return Object.entries(answers as Record<string, unknown>).flatMap(([key, value]) => {
    const prompt = value && typeof value === 'object' && typeof (value as Record<string, unknown>).prompt === 'string' ? ((value as Record<string, unknown>).prompt as string) : null;
    const text = readableValue(value);
    return text ? [{ label: prompt || humanKey(key), value: text }] : [];
  });
}

export function details(pairs: Array<[string, unknown]>): IntakeDetail[] {
  return pairs.flatMap(([label, value]) => {
    const text = readableValue(value);
    return text ? [{ label, value: text }] : [];
  });
}

/** Newest first, across every store. */
export function byNewest(rows: IntakeRow[]): IntakeRow[] {
  return [...rows].sort((a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt));
}

export function countBySource(rows: IntakeRow[]): Record<IntakeSource, number> {
  const counts = Object.fromEntries(INTAKE_SOURCES.map((source) => [source, 0])) as Record<IntakeSource, number>;
  for (const row of rows) counts[row.source] += 1;
  return counts;
}
