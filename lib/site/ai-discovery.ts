/**
 * AI Solution Discovery application (divineacquisition.io/AI-Engineer).
 *
 * Questions, option strings, required flags and helper text match the custom
 * fields already created in GoHighLevel. Option strings are exact, including
 * the en dash in timeline and budget, so SINGLE_OPTIONS values match the CRM.
 *
 * Nothing in this file touches the network.
 */

import { HONEYPOT_FIELD, normalizeWebsite, type FormError } from './forms';

export const AI_ENGINEER_PATH = '/AI-Engineer';
export const AI_ENGINEER_BOOK_PATH = '/AI-Engineer/book';
export const AI_DISCOVERY_SOURCE = 'AI-Engineer application';
export const AI_DISCOVERY_APPLICANT_TAG = 'ai-discovery-applicant';
export const AI_DISCOVERY_CALENDAR_URL =
  'https://link.msgsndr.divineacquisition.io/widget/bookings/divineacq-ai-discovery';

/** Spreadsheet Malik already created. Override with GOOGLE_SHEETS_LEAD_TRACKER_ID. */
export const AI_DISCOVERY_SHEET_ID = '1yf9agKZF7QeszKU7lx1HTK2Gibj0pfNfrXSIQrost6E';
export const AI_DISCOVERY_SHEET_TAB = 'Leads';

/** Contact custom field ids in location pNbNaLXpftikGN2jOFKG. */
export const AI_DISCOVERY_FIELD_IDS = {
  role: 'HANA5fuvqRcDik3uFZfx',
  problem: 'oZLsdl0hqGbZM1bCvIp5',
  challenge: 'Ncq5poc4bWKGCQb2gRt7',
  awareness: 'ARn77DDi3jGPr1WHqLzM',
  timeline: 'TFwDzUatNyTmMa4dMNft',
  budget: 'Wiy8ZBYEACx4d0oIidZQ',
  decision: 'K5BqfFWCyiKcQrAyPZlL',
} as const;

export const AI_ROLES = ['Owner/Founder', 'Executive', 'Manager', 'Other'] as const;
export const AI_PROBLEMS = [
  "Leads or customers aren't followed up with fast enough",
  'Repetitive admin or data entry',
  "Tools don't talk to each other",
  'Customer questions and support take too much time',
  'Need a custom app or internal tool',
  "Too many documents, reports or data we can't use",
  'Not sure where to start with AI',
  'Other',
] as const;
/** Kept in this order. Later stages score higher. */
export const AI_AWARENESS = [
  'Something feels off',
  'Problem, unclear cause',
  'Cause known, no fix',
  'Exploring AI solutions',
  'Clear build idea',
  'Project fully defined',
] as const;
export const AI_TIMELINES = ['ASAP', '1\u20133 months', '3+ months', 'Just researching'] as const;
export const AI_BUDGETS = ['Under $3k', '$3k\u2013$5k', '$5k\u2013$10k', '$10k+', 'Not sure yet'] as const;
export const AI_DECISIONS = ['Just me', 'Me plus a partner or team', 'Someone else decides'] as const;

export const AI_CHALLENGE_HINT = "A sentence or two is plenty. What's happening today, and what would you like to change?";
export const AI_BUDGET_HINT = 'A rough range is fine. Final scope and pricing are confirmed after discovery.';
export const AI_CONSENT = 'By submitting, you agree to be contacted about your application.';
export const AI_SMALL_PRINT =
  'Takes about 2 minutes. No obligation. Scope, timelines and pricing are confirmed after the discovery call.';

export const SHEET_HEADERS = [
  'Submitted At (ET)',
  'First Name',
  'Last Name',
  'Email',
  'Phone',
  'Company',
  'Website',
  'Role',
  'Problem to Solve',
  'Details',
  'Problem Awareness',
  'Timeline',
  'Budget',
  'Decision Involvement',
  'Lead Score',
  'Tier',
  'GHL Contact ID',
  'GHL Opportunity ID',
  'Booked Call',
  'Source',
] as const;

/**
 * Lead score, 0–100. The five factors sum to 100 at their maximums.
 *
 * Budget (40), the strongest signal:
 *   $10k+ 40 · $5k–$10k 30 · $3k–$5k 18 · Not sure yet 12 · Under $3k 6
 * Timeline (25):
 *   ASAP 25 · 1–3 months 20 · 3+ months 8 · Just researching 4
 * Role (15):
 *   Owner/Founder 15 · Executive 10 · Manager 6 · Other 3
 * Decision involvement (10):
 *   Just me 10 · Me plus a partner or team 6 · Someone else decides 2
 * Problem awareness (10), higher once the build is defined:
 *   Something feels off 1 · Problem, unclear cause 3 · Cause known, no fix 5 ·
 *   Exploring AI solutions 6 · Clear build idea 9 · Project fully defined 10
 *
 * Tier: Hot 75–100, Warm 45–74, Cold 0–44.
 * Under $3k cannot reach Hot (max 66). Not sure yet tops out at Warm (72).
 */
export const SCORE_WEIGHTS = {
  budget: {
    '$10k+': 40,
    '$5k\u2013$10k': 30,
    '$3k\u2013$5k': 18,
    'Not sure yet': 12,
    'Under $3k': 6,
  },
  timeline: {
    ASAP: 25,
    '1\u20133 months': 20,
    '3+ months': 8,
    'Just researching': 4,
  },
  role: {
    'Owner/Founder': 15,
    Executive: 10,
    Manager: 6,
    Other: 3,
  },
  decision: {
    'Just me': 10,
    'Me plus a partner or team': 6,
    'Someone else decides': 2,
  },
  awareness: {
    'Something feels off': 1,
    'Problem, unclear cause': 3,
    'Cause known, no fix': 5,
    'Exploring AI solutions': 6,
    'Clear build idea': 9,
    'Project fully defined': 10,
  },
} as const satisfies {
  budget: Record<(typeof AI_BUDGETS)[number], number>;
  timeline: Record<(typeof AI_TIMELINES)[number], number>;
  role: Record<(typeof AI_ROLES)[number], number>;
  decision: Record<(typeof AI_DECISIONS)[number], number>;
  awareness: Record<(typeof AI_AWARENESS)[number], number>;
};

export const TIER_THRESHOLDS = { hot: 75, warm: 45 } as const;

export type LeadTier = 'Hot' | 'Warm' | 'Cold';

export type AiDiscoveryApplication = {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  website: string | null;
  role: (typeof AI_ROLES)[number];
  problem: (typeof AI_PROBLEMS)[number];
  challenge: string;
  awareness: (typeof AI_AWARENESS)[number];
  timeline: (typeof AI_TIMELINES)[number];
  budget: (typeof AI_BUDGETS)[number];
  decision: (typeof AI_DECISIONS)[number];
};

export type LeadScore = { score: number; tier: LeadTier };

export function scoreAiDiscovery(
  input: Pick<AiDiscoveryApplication, 'budget' | 'timeline' | 'role' | 'decision' | 'awareness'>,
): LeadScore {
  const score =
    SCORE_WEIGHTS.budget[input.budget] +
    SCORE_WEIGHTS.timeline[input.timeline] +
    SCORE_WEIGHTS.role[input.role] +
    SCORE_WEIGHTS.decision[input.decision] +
    SCORE_WEIGHTS.awareness[input.awareness];
  const tier: LeadTier = score >= TIER_THRESHOLDS.hot ? 'Hot' : score >= TIER_THRESHOLDS.warm ? 'Warm' : 'Cold';
  return { score, tier };
}

export function tierTag(tier: LeadTier): 'ai-lead-hot' | 'ai-lead-warm' | 'ai-lead-cold' {
  if (tier === 'Hot') return 'ai-lead-hot';
  if (tier === 'Warm') return 'ai-lead-warm';
  return 'ai-lead-cold';
}

export const TIER_TAGS = ['ai-lead-hot', 'ai-lead-warm', 'ai-lead-cold'] as const;

/** 10-digit US numbers become +1. Longer numbers keep their country code. */
export function normalizeDiscoveryPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return null;
  if (/^(\d)\1+$/.test(digits)) return null;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return `+${digits}`;
}

export function discoveryBookPath(application: Pick<AiDiscoveryApplication, 'firstName' | 'lastName' | 'email' | 'phone'>): string {
  const params = new URLSearchParams({
    first_name: application.firstName,
    last_name: application.lastName,
    email: application.email,
    phone: application.phone,
  });
  return `${AI_ENGINEER_BOOK_PATH}?${params.toString()}`;
}

/** Query params the GoHighLevel booking widget reads to prefill the visitor. */
export function discoveryCalendarSrc(input: {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}): string {
  const url = new URL(AI_DISCOVERY_CALENDAR_URL);
  if (input.firstName) url.searchParams.set('first_name', input.firstName);
  if (input.lastName) url.searchParams.set('last_name', input.lastName);
  if (input.email) url.searchParams.set('email', input.email);
  if (input.phone) url.searchParams.set('phone', input.phone);
  const full = [input.firstName, input.lastName].filter(Boolean).join(' ');
  if (full) url.searchParams.set('full_name', full);
  return url.toString();
}

export function ghlCustomFields(application: AiDiscoveryApplication): Array<{ id: string; field_value: string }> {
  const entries: Array<{ id: string; field_value: string }> = [
    { id: AI_DISCOVERY_FIELD_IDS.role, field_value: application.role },
    { id: AI_DISCOVERY_FIELD_IDS.problem, field_value: application.problem },
    { id: AI_DISCOVERY_FIELD_IDS.awareness, field_value: application.awareness },
    { id: AI_DISCOVERY_FIELD_IDS.timeline, field_value: application.timeline },
    { id: AI_DISCOVERY_FIELD_IDS.budget, field_value: application.budget },
    { id: AI_DISCOVERY_FIELD_IDS.decision, field_value: application.decision },
  ];
  if (application.challenge) {
    entries.push({ id: AI_DISCOVERY_FIELD_IDS.challenge, field_value: application.challenge });
  }
  return entries;
}

export function opportunityName(application: Pick<AiDiscoveryApplication, 'fullName'>): string {
  return `${application.fullName} | AI Discovery`.slice(0, 200);
}

/** America/New_York wall clock, labeled so the sheet column stays unambiguous. */
export function formatSubmittedAtEt(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  const hour = pick('hour') === '24' ? '00' : pick('hour');
  return `${pick('year')}-${pick('month')}-${pick('day')} ${hour}:${pick('minute')}:${pick('second')} ET`;
}

/** Stops a cell that starts with = + - @ from being read as a formula. */
function sheetText(value: string): string {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

export function leadSheetRow(input: {
  application: AiDiscoveryApplication;
  score: LeadScore;
  contactId?: string | null;
  opportunityId?: string | null;
  submittedAt: Date;
}): Array<string | number> {
  const { application, score } = input;
  const row: Array<string | number> = [
    formatSubmittedAtEt(input.submittedAt),
    sheetText(application.firstName),
    sheetText(application.lastName),
    sheetText(application.email),
    sheetText(application.phone),
    sheetText(application.company),
    sheetText(application.website ?? ''),
    sheetText(application.role),
    sheetText(application.problem),
    sheetText(application.challenge),
    sheetText(application.awareness),
    sheetText(application.timeline),
    sheetText(application.budget),
    sheetText(application.decision),
    score.score,
    score.tier,
    input.contactId ?? '',
    input.opportunityId ?? '',
    '',
    AI_DISCOVERY_SOURCE,
  ];
  return row;
}

class FieldError extends Error {
  constructor(
    public field: string,
    message: string,
  ) {
    super(message);
  }
}

function text(body: Record<string, unknown>, field: string, label: string, opts: { max: number; required?: boolean; min?: number }): string {
  const raw = body[field];
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value) {
    if (opts.required) throw new FieldError(field, `Enter ${label}.`);
    return '';
  }
  if (opts.min && value.length < opts.min) throw new FieldError(field, `Enter ${label}.`);
  if (value.length > opts.max) throw new FieldError(field, `Keep ${label} under ${opts.max} characters.`);
  return value;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function choice<T extends readonly string[]>(body: Record<string, unknown>, field: string, options: T, label: string): T[number] {
  const raw = body[field];
  if (typeof raw !== 'string' || !(options as readonly string[]).includes(raw)) {
    throw new FieldError(field, `Choose ${label}.`);
  }
  return raw as T[number];
}

export function parseAiDiscovery(body: unknown): { ok: true; value: AiDiscoveryApplication } | FormError {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Invalid request.' };
  const record = body as Record<string, unknown>;
  if (typeof record[HONEYPOT_FIELD] === 'string' && record[HONEYPOT_FIELD].trim()) {
    return { ok: false, error: 'honeypot' };
  }

  const fields: Record<string, string> = {};
  const take = <T,>(read: () => T): T => {
    try {
      return read();
    } catch (error) {
      if (!(error instanceof FieldError)) throw error;
      if (!fields[error.field]) fields[error.field] = error.message;
      return undefined as T;
    }
  };

  const fullName = take(() => text(record, 'fullName', 'your first and last name', { max: 120, required: true }));
  const email = take(() => {
    const value = text(record, 'email', 'your email', { max: 200, required: true }).toLowerCase();
    if (!EMAIL.test(value)) throw new FieldError('email', 'Enter a valid email address.');
    return value;
  });
  const phone = take(() => {
    const raw = text(record, 'phone', 'your phone number', { max: 40, required: true });
    const normalized = normalizeDiscoveryPhone(raw);
    if (!normalized) throw new FieldError('phone', 'Enter a valid phone number.');
    return normalized;
  });
  const company = take(() => text(record, 'company', 'your company name', { max: 200, required: true, min: 2 }));
  const website = take(() => {
    const raw = text(record, 'website', 'your company website', { max: 300 });
    if (!raw) return null;
    const normalized = normalizeWebsite(raw);
    if (!normalized) throw new FieldError('website', 'Enter a valid website, or leave it blank.');
    return normalized;
  });
  const role = take(() => choice(record, 'role', AI_ROLES, 'your role'));
  const problem = take(() => choice(record, 'problem', AI_PROBLEMS, 'the problem you want AI to solve'));
  const challenge = take(() => text(record, 'challenge', 'a bit more detail', { max: 4000 }));
  const awareness = take(() => choice(record, 'awareness', AI_AWARENESS, 'where you are with this'));
  const timeline = take(() => choice(record, 'timeline', AI_TIMELINES, 'when you want to get started'));
  const budget = take(() => choice(record, 'budget', AI_BUDGETS, 'a budget range'));
  const decision = take(() => choice(record, 'decision', AI_DECISIONS, 'who else is involved'));

  if (fullName) {
    take(() => {
      const parts = fullName.trim().split(/\s+/).filter(Boolean);
      if (parts.length < 2 || !/\p{L}/u.test(fullName)) {
        throw new FieldError('fullName', 'Enter your first and last name.');
      }
    });
  }

  const [first] = Object.entries(fields);
  if (first) return { ok: false, error: first[1], field: first[0], fields };

  const parts = fullName.trim().split(/\s+/);
  return {
    ok: true,
    value: {
      firstName: parts[0] ?? '',
      lastName: parts.slice(1).join(' '),
      fullName: parts.join(' '),
      email,
      phone,
      company,
      website,
      role,
      problem,
      challenge,
      awareness,
      timeline,
      budget,
      decision,
    },
  };
}
