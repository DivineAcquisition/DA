/**
 * Project application on the corporate site (divineacquisition.io/discuss).
 *
 * Two short steps: the organization, then four qualification questions. No
 * budget, revenue or pricing questions. The options, validation and the
 * internal assessment live here so the form and the API agree on all of them.
 *
 * The assessment is rule based and transparent: every point it gives comes
 * from something the applicant wrote or chose, and the rationale says which.
 * It is internal only and never shown to applicants.
 *
 * Nothing in this file touches the network; it runs in the browser and on the
 * server.
 */

import { AI_DISCOVERY_CALENDAR_URL } from './ai-discovery';
import { HONEYPOT_FIELD, normalizeWebsite, type FormError } from './forms';

export const DISCUSS_PATH = '/discuss';
export const DISCUSS_BOOK_PATH = '/discuss/book';
export const DISCUSS_RECEIVED_PATH = '/discuss/received';
/** sessionStorage key the booking page reads to prefill the calendar. */
export const DISCUSS_PREFILL_KEY = 'da_discuss_prefill';

export const INDUSTRIES = [
  'Professional Services',
  'Accounting & Advisory',
  'Insurance',
  'Recruitment & Staffing',
  'Distribution & Logistics',
  'Manufacturing',
  'Healthcare',
  'Real Estate',
  'Technology',
  'Financial Services',
  'Construction',
  'Other',
] as const;

export const ORG_SIZES = ['1–10', '11–50', '51–150', '151–500', '500+'] as const;

export const STAGES = [
  'Exploring potential opportunities',
  'Evaluating solutions for a defined problem',
  'Seeking a partner for an approved initiative',
  'Ready to begin implementation',
] as const;

export const TIMELINES = ['As soon as possible', 'Within 30 days', 'Within 1–3 months', 'No defined timeline'] as const;

export const QUESTIONS = {
  challenge: 'What business challenge or AI initiative would you like to address?',
  orgSize: 'How many people work within your organization?',
  stage: 'Where are you in the implementation process?',
  timeline: 'When are you looking to begin?',
} as const;

export const CHALLENGE_PLACEHOLDER = 'Briefly describe the process, challenge or opportunity you would like to improve.';
export const CHALLENGE_MIN = 20;
export const CHALLENGE_MAX = 1500;

export const STEP_ONE_FIELDS = ['fullName', 'email', 'company', 'website', 'role', 'industry', 'industryOther'] as const;
export const STEP_TWO_FIELDS = ['challenge', 'orgSize', 'stage', 'timeline'] as const;

/** Submissions completed faster than this are treated like the honeypot. */
export const MIN_FILL_MS = 3000;

export type ProjectApplication = {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  company: string;
  website: string | null;
  role: string;
  industry: (typeof INDUSTRIES)[number];
  /** Only when industry is Other, and only if they described it. */
  industryOther: string;
  challenge: string;
  orgSize: (typeof ORG_SIZES)[number];
  stage: (typeof STAGES)[number];
  timeline: (typeof TIMELINES)[number];
};

/* ------------------------------------------------------------------------ */
/* Parsing                                                                   */
/* ------------------------------------------------------------------------ */

class FieldError extends Error {
  constructor(
    public field: string,
    message: string,
  ) {
    super(message);
  }
}

type Body = Record<string, unknown>;

function text(body: Body, field: string, label: string, opts: { max: number; required?: boolean; min?: number; minMessage?: string }): string {
  const raw = body[field];
  const value = typeof raw === 'string' ? raw.replace(/\r\n?/g, '\n').trim() : '';
  if (!value) {
    if (opts.required) throw new FieldError(field, `Enter ${label}.`);
    return '';
  }
  if (opts.min && value.length < opts.min) throw new FieldError(field, opts.minMessage ?? `Enter ${label}.`);
  if (value.length > opts.max) throw new FieldError(field, `Keep ${label} under ${opts.max.toLocaleString('en-US')} characters.`);
  return value;
}

function choice<T extends readonly string[]>(body: Body, field: string, options: T, message: string): T[number] {
  const raw = body[field];
  if (typeof raw !== 'string' || !(options as readonly string[]).includes(raw)) throw new FieldError(field, message);
  return raw as T[number];
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function parseProjectApplication(body: unknown): { ok: true; value: ProjectApplication } | FormError {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'Invalid request.' };
  const record = body as Body;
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

  const fullName = take(() => {
    const value = text(record, 'fullName', 'your full name', { max: 120, required: true }).replace(/\s+/g, ' ');
    if (value.length < 2 || !/\p{L}/u.test(value)) throw new FieldError('fullName', 'Enter your full name.');
    return value;
  });
  const email = take(() => {
    const value = text(record, 'email', 'your work email', { max: 200, required: true }).toLowerCase();
    if (!EMAIL.test(value)) throw new FieldError('email', 'Enter a valid email address.');
    return value;
  });
  const company = take(() => text(record, 'company', 'your company name', { max: 200, required: true, min: 2 }));
  const website = take(() => {
    const raw = text(record, 'website', 'your company website', { max: 300 });
    if (!raw) return null;
    const normalized = normalizeWebsite(raw);
    if (!normalized) throw new FieldError('website', 'Enter a valid website, such as example.com, or leave it blank.');
    return normalized;
  });
  const role = take(() => text(record, 'role', 'your job title or role', { max: 120, required: true, min: 2 }));
  const industry = take(() => choice(record, 'industry', INDUSTRIES, 'Choose your industry.'));
  const industryOther = take(() => text(record, 'industryOther', 'your industry description', { max: 120 }));
  const challenge = take(() =>
    text(record, 'challenge', 'a short description of the challenge', {
      max: CHALLENGE_MAX,
      required: true,
      min: CHALLENGE_MIN,
      minMessage: `Add a little more detail (at least ${CHALLENGE_MIN} characters).`,
    }),
  );
  const orgSize = take(() => choice(record, 'orgSize', ORG_SIZES, 'Choose the size of your organization.'));
  const stage = take(() => choice(record, 'stage', STAGES, 'Choose where you are in the process.'));
  const timeline = take(() => choice(record, 'timeline', TIMELINES, 'Choose when you are looking to begin.'));

  const ordered = [...STEP_ONE_FIELDS, ...STEP_TWO_FIELDS].filter((field) => fields[field]);
  const first = ordered[0];
  if (first) return { ok: false, error: fields[first], field: first, fields };

  const parts = fullName.split(' ');
  return {
    ok: true,
    value: {
      firstName: parts[0] ?? '',
      lastName: parts.slice(1).join(' '),
      fullName,
      email,
      company,
      website,
      role,
      industry,
      industryOther: industry === 'Other' ? industryOther : '',
      challenge,
      orgSize,
      stage,
      timeline,
    },
  };
}

/**
 * Spam timing. The browser sends `elapsedMs` (measured on its own clock, so
 * clock skew does not matter) and `startedAt`. Missing timing means the form
 * was not used: a script posted directly.
 */
export function submissionTiming(body: unknown, now = Date.now()): 'ok' | 'too_fast' {
  if (!body || typeof body !== 'object') return 'too_fast';
  const record = body as Body;
  const elapsed = record.elapsedMs;
  if (typeof elapsed === 'number' && Number.isFinite(elapsed)) return elapsed < MIN_FILL_MS ? 'too_fast' : 'ok';
  const started = record.startedAt;
  if (typeof started === 'number' && Number.isFinite(started) && started > 0) {
    return now - started < MIN_FILL_MS ? 'too_fast' : 'ok';
  }
  return 'too_fast';
}

/* ------------------------------------------------------------------------ */
/* Assessment                                                                */
/* ------------------------------------------------------------------------ */

export const CLASSIFICATIONS = [
  'priority_consultation',
  'standard_consultation',
  'additional_review',
  'early_stage',
  'out_of_scope',
] as const;

export type Classification = (typeof CLASSIFICATIONS)[number];

export const CLASSIFICATION_LABELS: Record<Classification, string> = {
  priority_consultation: 'Priority consultation',
  standard_consultation: 'Standard consultation',
  additional_review: 'Requires additional review',
  early_stage: 'Early-stage exploration',
  out_of_scope: 'Out-of-scope request',
};

export type ProjectAssessment = {
  classification: Classification;
  rationale: string[];
  signals: Record<string, string | number>;
};

/** Words that name a concrete process, system or workflow. */
const CONCRETE_TERMS: Array<[string, RegExp]> = [
  ['process', /\bprocess(es|ing)?\b/i],
  ['workflow', /\bwork ?flows?\b/i],
  ['CRM', /\bcrm\b|\bsalesforce\b|\bhubspot\b|\bpipedrive\b|\bgohighlevel\b|\bzoho\b/i],
  ['ERP', /\berp\b|\bnetsuite\b|\bsap\b|\bdynamics\b|\bodoo\b/i],
  ['accounting system', /\bquickbooks\b|\bxero\b|\bsage\b|\bledger\b|\breconcil\w*/i],
  ['spreadsheets', /\bspreadsheets?\b|\bexcel\b|\bgoogle sheets\b/i],
  ['invoicing', /\binvoic\w*|\bbilling\b|\baccounts (payable|receivable)\b|\bpayments?\b/i],
  ['quoting', /\bquot(e|es|ing)\b|\bestimat(e|es|ing)\b|\bproposals?\b/i],
  ['onboarding', /\bonboard\w*|\bintake\b/i],
  ['scheduling', /\bschedul\w*|\bdispatch\w*|\bbooking\b|\bappointments?\b/i],
  ['inventory', /\binventory\b|\bstock levels?\b|\bwarehouse\b|\bshipments?\b|\bpurchase orders?\b|\border(s| entry| processing)\b/i],
  ['claims', /\bclaims?\b|\bunderwriting\b|\bpolic(y|ies) (admin|renewals?)\b/i],
  ['support tickets', /\btickets?\b|\bhelp ?desk\b|\bcustomer (support|service)\b|\bzendesk\b/i],
  ['reporting', /\breport(s|ing)?\b|\bdashboards?\b|\bkpis?\b|\bmetrics\b|\banalytics\b/i],
  ['data', /\bdata(base|set)?s?\b/i],
  ['documents', /\bdocuments?\b|\bcontracts?\b|\bpdfs?\b|\bforms?\b|\bpaperwork\b|\bfiles\b/i],
  ['email', /\bemails?\b|\binbox(es)?\b/i],
  ['leads', /\bleads?\b|\bpipeline\b|\bprospects?\b|\bfollow[- ]?ups?\b/i],
  ['approvals', /\bapprovals?\b|\bsign[- ]?offs?\b/i],
  ['compliance', /\bcompliance\b|\baudits?\b|\bregulat\w*/i],
  ['recruiting', /\bcandidates?\b|\brecruit\w*|\bplacements?\b|\btimesheets?\b|\bpayroll\b/i],
  ['portal', /\bportals?\b|\bintranet\b|\bsharepoint\b/i],
  ['integration', /\bapis?\b|\bintegrat\w*|\bsync\w*/i],
  ['manual work', /\bmanual(ly)?\b|\bcopy(ing)? and past\w*|\bre-?key\w*|\bdata entry\b|\bduplicate entry\b/i],
  ['team', /\bstaff\b|\bteam\b|\bemployees\b|\bdepartments?\b|\bcoordinators?\b|\banalysts?\b|\badmins?\b/i],
];

/** Groups that match what Divine Acquisition engineers. */
const CAPABILITIES: Array<[string, RegExp]> = [
  ['custom AI applications', /\b(custom|bespoke|internal)? ?(ai )?(app|application|software|platform|tool)s?\b.*\b(build|develop|create)\b|\b(build|develop|create)\b.*\b(app|application|software|platform|portal)\b|\bllm\b|\bgpt\b|\bchat ?bot\b|\bassistant\b|\bcopilot\b/i],
  ['AI agents', /\bagents?\b|\bagentic\b|\bautonomous\b/i],
  ['workflow automation', /\bautomat\w*|\bwork ?flows?\b|\bmanual(ly)?\b|\brepetitive\b|\bdata entry\b|\bcopy(ing)? and past\w*|\bstreamlin\w*/i],
  ['system integration', /\bintegrat\w*|\bapis?\b|\bsync\w*|\bconnect(ing|ed)? (our|the|systems|tools)\b|\bdon'?t talk to each other\b|\bsilo\w*/i],
  ['data, knowledge and reporting', /\breport(s|ing)?\b|\bdashboards?\b|\banalytics\b|\bknowledge( base)?\b|\bsearch\b|\binsights?\b|\bforecast\w*|\bdata\b/i],
  ['document processing', /\bdocuments?\b|\bcontracts?\b|\bpdfs?\b|\bextract\w*|\binvoic\w*|\bpaperwork\b|\bocr\b/i],
  ['CRM and sales operations', /\bcrm\b|\bleads?\b|\bpipeline\b|\bsales\b|\bfollow[- ]?ups?\b|\bquot(e|es|ing)\b|\bproposals?\b|\bsalesforce\b|\bhubspot\b/i],
  ['internal tools', /\binternal tools?\b|\bportals?\b|\bintranet\b|\badmin (panel|tool)\b|\bback[- ]office\b/i],
];

/** Clear non-fits only. Anything uncertain goes to review instead. */
const OUT_OF_SCOPE: Array<[string, RegExp]> = [
  [
    'job seeking',
    /\b(looking for|seeking|need|want) (a |an )?(job|work|employment|position|internship|role)\b|\bhire me\b|\bmy (resume|cv)\b|\bjob (opportunit\w*|application|openings?)\b|\bare you hiring\b|\bopen positions?\b/i,
  ],
  [
    'buying or selling leads or lists',
    /\b(buy|sell|selling|purchase|purchasing|offer(ing)?|provide)\b.{0,30}\b(leads|email lists?|contact lists?|data ?lists?|databases? of)\b|\b(we|i) (can )?(offer|provide|deliver|sell)\b.{0,40}\b(leads|appointments|backlinks|traffic|followers)\b/i,
  ],
  ['crypto promotion', /\b(crypto|token|coin|nft|memecoin|presale|airdrop)\b.{0,40}\b(pump|promot\w*|launch|shill|investors?)\b|\bpump\b.{0,20}\b(coin|token)\b/i],
  ['spam', /\b(viagra|casino|betting|escort|loan offer|guaranteed (ranking|returns)|forex signals?)\b/i],
];

/** Marketing-agency asks: out of scope only when nothing else we do is in the request. */
const AGENCY_ONLY = /\b(seo|backlinks?|guest posts?|social media (management|marketing|posts?)|marketing agency|ad campaigns?|logo design|website redesign|google ranking|rank (higher|on google))\b/i;

const VAGUE = /\b(not sure|no idea|anything|everything|ai stuff|learn (more )?about ai|curious|just (exploring|looking|browsing)|help me|use ai somehow|get into ai)\b/i;

const DECISION_MAKER =
  /\b(founder|co-?founder|owner|ceo|coo|cfo|cto|cio|cro|cmo|chief|president|partner|principal|managing director|director|vp|svp|evp|vice president|head)\b/i;
const MANAGER = /\b(manager|lead|supervisor|controller|administrator)\b/i;

function words(value: string): string[] {
  return value.split(/\s+/).filter(Boolean);
}

function matched(list: Array<[string, RegExp]>, value: string): string[] {
  return list.filter(([, pattern]) => pattern.test(value)).map(([name]) => name);
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

export function assessProjectApplication(app: ProjectApplication): ProjectAssessment {
  const challenge = app.challenge;
  const count = words(challenge).length;
  const concrete = matched(CONCRETE_TERMS, challenge);
  const capabilities = matched(CAPABILITIES, challenge);
  const links = (challenge.match(/https?:\/\//gi) ?? []).length;
  const vague = VAGUE.test(challenge);
  const quantified = /\d/.test(challenge);

  // Specificity, 0–3: length and concrete process, system or workflow nouns.
  let specificity = 0;
  if (count >= 10 || challenge.length >= 60) {
    if (concrete.length >= 3 && count >= 25) specificity = 3;
    else if (concrete.length >= 2) specificity = 2;
    else specificity = 1;
    if (quantified && specificity < 3) specificity += 1;
  }
  if (vague && concrete.length < 2) specificity = Math.min(specificity, 1);
  const specificityLabel = ['vague', 'general', 'clear', 'specific'][specificity];

  const alignment = capabilities.length === 0 ? 0 : capabilities.length === 1 ? 2 : 3;
  const sizeIndex = ORG_SIZES.indexOf(app.orgSize);
  // Size is one input and never disqualifies.
  const complexity = sizeIndex <= 0 ? 0 : sizeIndex === 1 ? 1 : 2;
  const roleLevel = DECISION_MAKER.test(app.role) ? 2 : MANAGER.test(app.role) ? 1 : 0;
  const roleLabel = ['not stated as a decision-maker', 'manager', 'decision-maker'][roleLevel];
  const readiness = STAGES.indexOf(app.stage);
  const timelineIndex = TIMELINES.indexOf(app.timeline);
  const urgency = timelineIndex <= 1 ? 2 : timelineIndex === 2 ? 1 : 0;
  const score = specificity * 2 + alignment + complexity + roleLevel + readiness + urgency;

  const outReasons = [
    ...matched(OUT_OF_SCOPE, `${challenge}\n${app.role}`),
    ...(AGENCY_ONLY.test(challenge) && capabilities.length === 0 ? ['marketing agency services only'] : []),
    ...(links >= 2 ? ['several links in the description'] : []),
  ];

  let classification: Classification;
  if (outReasons.length > 0) classification = 'out_of_scope';
  else if (specificity >= 2 && alignment > 0 && readiness >= 2 && timelineIndex <= 2 && score >= 13) classification = 'priority_consultation';
  else if (specificity >= 1 && alignment > 0 && readiness >= 1 && score >= 8) classification = 'standard_consultation';
  else if (readiness === 0 && (timelineIndex === 3 || specificity <= 1)) classification = 'early_stage';
  else if (readiness === 0 && score < 8) classification = 'early_stage';
  else classification = 'additional_review';

  const rationale: string[] = [];
  if (classification === 'out_of_scope') {
    rationale.push(`The request matches an out-of-scope pattern: ${joinList(outReasons)}.`);
  }
  rationale.push(
    specificity >= 2
      ? `The challenge is described ${specificityLabel === 'specific' ? 'specifically' : 'clearly'} (${count} words${concrete.length ? `, mentions ${joinList(concrete.slice(0, 4))}` : ''}).`
      : `The challenge description is ${specificityLabel} (${count} words), so the opportunity is not yet well defined.`,
  );
  rationale.push(
    capabilities.length
      ? `It aligns with ${joinList(capabilities.slice(0, 3))}.`
      : 'No clear match to our core capabilities was found in the description.',
  );
  rationale.push(
    `Readiness: ${app.stage.toLowerCase()}; timeline: ${app.timeline.toLowerCase()}; organization size: ${app.orgSize}.`,
  );
  rationale.push(
    roleLevel === 2
      ? `The stated role (${app.role}) reads as a decision-maker.`
      : roleLevel === 1
        ? `The stated role (${app.role}) reads as a manager rather than a final decision-maker.`
        : `The stated role (${app.role}) does not indicate decision-making authority on its own.`,
  );

  return {
    classification,
    rationale: rationale.slice(0, 5),
    signals: {
      score,
      specificity: specificityLabel,
      words: count,
      concreteTerms: concrete.join(', ') || 'none',
      capabilities: capabilities.join(', ') || 'none',
      alignment,
      orgSize: app.orgSize,
      complexity,
      role: roleLabel,
      stage: app.stage,
      readiness,
      timeline: app.timeline,
      urgency,
      outOfScope: outReasons.join(', ') || 'none',
    },
  };
}

/* ------------------------------------------------------------------------ */
/* Routing                                                                   */
/* ------------------------------------------------------------------------ */

/** The dedicated AI consultation calendar. Never the Sales Operations diagnostic calendar. */
export function projectCalendarUrl(): string {
  return process.env.SITE_AI_PROJECT_CALENDAR_URL?.trim() || AI_DISCOVERY_CALENDAR_URL;
}

export type ProjectNext = 'book' | 'received';

export function isBookable(classification: Classification): boolean {
  return classification === 'priority_consultation' || classification === 'standard_consultation';
}

/** Consultations are offered the calendar; everything else is reviewed personally. */
export function projectNext(classification: Classification, calendarUrl: string | null = projectCalendarUrl()): ProjectNext {
  return isBookable(classification) && Boolean(calendarUrl) ? 'book' : 'received';
}

/* ------------------------------------------------------------------------ */
/* Summary and attribution                                                   */
/* ------------------------------------------------------------------------ */

export function industryLabel(app: Pick<ProjectApplication, 'industry' | 'industryOther'>): string {
  return app.industry === 'Other' && app.industryOther ? `Other: ${app.industryOther}` : app.industry;
}

/** Label and value rows for the team alert and the CRM note. */
export function projectSummary(app: ProjectApplication, assessment: ProjectAssessment, applicationId: string): Array<[string, string]> {
  return [
    ['Application ID', applicationId],
    ['Classification', CLASSIFICATION_LABELS[assessment.classification]],
    ['Assessment', assessment.rationale.join(' ')],
    ['Full name', app.fullName],
    ['Work email', app.email],
    ['Company', app.company],
    ['Website', app.website ?? 'Not provided'],
    ['Role', app.role],
    ['Industry', industryLabel(app)],
    [QUESTIONS.challenge, app.challenge],
    [QUESTIONS.orgSize, app.orgSize],
    [QUESTIONS.stage, app.stage],
    [QUESTIONS.timeline, app.timeline],
  ];
}

export type TouchSummary = {
  channel: string;
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
  referrer: string;
  landing: string;
  clickIds: string[];
  at: string;
};

export type AttributionSummary = { first: TouchSummary | null; last: TouchSummary | null };

const EMAIL_LIKE = /[^\s@]+@[^\s@]+\.[^\s@]+/;

function clip(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  const clean = value.replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);
  return EMAIL_LIKE.test(clean) ? '' : clean;
}

function touch(raw: unknown): TouchSummary | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const record = raw as Body;
  const channel = clip(record.channel, 32).toLowerCase();
  if (!/^[a-z_]{1,32}$/.test(channel)) return null;
  return {
    channel,
    source: clip(record.source, 120),
    medium: clip(record.medium, 120),
    campaign: clip(record.campaign, 120),
    content: clip(record.content, 120),
    term: clip(record.term, 120),
    referrer: clip(record.referrer, 120),
    landing: clip(record.landing, 200),
    clickIds: Array.isArray(record.clickIds)
      ? record.clickIds.filter((id): id is string => typeof id === 'string' && /^[a-z_]{2,16}$/.test(id)).slice(0, 8)
      : [],
    at: clip(record.at, 40),
  };
}

/** Keeps only the known, non-identifying attribution fields the browser sends. */
export function sanitizeAttribution(raw: unknown): AttributionSummary {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { first: null, last: null };
  const record = raw as Body;
  return { first: touch(record.first), last: touch(record.last) };
}

function describeTouch(value: TouchSummary | null): string {
  if (!value) return 'Unknown';
  const parts = [value.channel];
  if (value.source) parts.push(`source ${value.source}`);
  if (value.medium) parts.push(`medium ${value.medium}`);
  if (value.campaign) parts.push(`campaign ${value.campaign}`);
  if (value.referrer) parts.push(`via ${value.referrer}`);
  if (value.landing) parts.push(`landed on ${value.landing}`);
  return parts.join(', ');
}

export function attributionRows(attribution: AttributionSummary, page?: string): Array<[string, string]> {
  const rows: Array<[string, string]> = [
    ['First touch', describeTouch(attribution.first)],
    ['Last touch', describeTouch(attribution.last)],
  ];
  if (page) rows.push(['Submitted from', page]);
  return rows;
}

/** Lower case, punctuation and spacing removed: two copies of one challenge compare equal. */
export function normalizeChallenge(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function isClassification(value: unknown): value is Classification {
  return typeof value === 'string' && (CLASSIFICATIONS as readonly string[]).includes(value);
}
