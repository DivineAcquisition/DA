import 'server-only';

import { createHash, randomUUID } from 'node:crypto';

import { applicationNotifyTo } from '@/lib/acq/application-email';
import { attributionJourneyRowsFromRequest } from '@/lib/attribution/server';
import { logPipelineFailure } from '@/lib/acq/pipeline';
import { greetingName, renderEmailHtml, textFooter } from '@/lib/email/layout';
import { idempotencyKey } from '@/lib/email/policy';
import { sendAppEmail } from '@/lib/email/service';
import { PROJECT_CLASSIFICATION_TAGS, SOURCE_TAGS, TAGS } from '@/lib/ghl/tags';
import { recordSiteContact } from '@/lib/go/contact';
import { serviceRoleClient } from '@/lib/workspace/db';

import { CONTACT_EMAIL } from './content';
import { summaryText } from './forms';
import {
  CLASSIFICATION_LABELS,
  assessProjectApplication,
  attributionRows,
  isClassification,
  normalizeChallenge,
  projectCalendarUrl,
  projectNext,
  projectSummary,
  sanitizeAttribution,
  type AttributionSummary,
  type Classification,
  type ProjectApplication,
  type ProjectAssessment,
  type ProjectNext,
} from './project-application';

/**
 * Records a project application from divineacquisition.io/discuss.
 *
 * Unlike the other site forms, the application counts as received only once
 * it is stored in the Pipeline. The CRM, the team alert and the applicant's
 * confirmation follow, best effort: a failure there is logged and never turns
 * a stored application into an error, and never sends twice on a retry.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ProjectContext = {
  submissionId: string;
  attribution: unknown;
  page: string;
  userAgent: string;
  ipHash: string;
};

export type StoredAssessment = ProjectAssessment & { label: string; version: number };

export type PersistInput = {
  inquiryId: string;
  email: string;
  fullName: string;
  company: string;
  answers: Array<[string, string]>;
  attribution: AttributionSummary & { ip_hash: string; page: string; user_agent: string };
  assessment: StoredAssessment;
  dedupeKey: string;
  submittedAt: string;
};

export type PersistResult = {
  leadId: string | null;
  inquiryId: string;
  duplicate: boolean;
  /** The classification stored with the application, for a duplicate. */
  classification: Classification | null;
};

export type AlertInput = {
  subject: string;
  title: string;
  intro: string;
  rows: Array<[string, string]>;
  replyTo: string;
  key: string;
};

export type ConfirmInput = {
  to: string;
  firstName: string;
  company: string;
  next: ProjectNext;
  calendarUrl: string | null;
  key: string;
};

export type ProjectDestinations = {
  persist: (input: PersistInput) => Promise<PersistResult>;
  crm: (input: Parameters<typeof recordSiteContact>[0]) => Promise<string>;
  alert: (input: AlertInput) => Promise<boolean>;
  confirm: (input: ConfirmInput) => Promise<boolean>;
  logFailure: (step: string, email: string, error: unknown) => Promise<void>;
};

export type ProjectRecorded =
  | { ok: true; applicationId: string; duplicate: boolean; next: ProjectNext; classification: Classification }
  | { ok: false };

/** Stable per application, so a retry of the same application never mails twice. */
export function projectIdempotencyKeys(applicationId: string): { alert: string; confirm: string } {
  return {
    alert: idempotencyKey(['site.project-application.alert', applicationId]),
    confirm: idempotencyKey(['site.project-application.confirm', applicationId]),
  };
}

/** Same email and the same challenge text (ignoring case, spacing and punctuation). */
export function projectDedupeKey(email: string, challenge: string): string {
  return createHash('sha256').update(`${email.trim().toLowerCase()}|${normalizeChallenge(challenge)}`).digest('hex');
}

function crmNote(title: string, rows: Array<[string, string]>, assessment: ProjectAssessment): string {
  return [
    summaryText(title, rows),
    '',
    `Internal assessment: ${CLASSIFICATION_LABELS[assessment.classification]}`,
    ...assessment.rationale.map((line) => `- ${line}`),
  ].join('\n');
}

export async function recordProjectApplication(
  app: ProjectApplication,
  context: ProjectContext,
  destinations: ProjectDestinations = LIVE_PROJECT_DESTINATIONS,
): Promise<ProjectRecorded> {
  const assessment = assessProjectApplication(app);
  const label = CLASSIFICATION_LABELS[assessment.classification];
  const submissionId = UUID.test(context.submissionId) ? context.submissionId.toLowerCase() : randomUUID();
  const attribution = sanitizeAttribution(context.attribution);
  const page = context.page.slice(0, 200);

  let persisted: PersistResult;
  try {
    persisted = await destinations.persist({
      inquiryId: submissionId,
      email: app.email,
      fullName: app.fullName,
      company: app.company,
      answers: projectSummary(app, assessment, submissionId),
      attribution: { ...attribution, ip_hash: context.ipHash, page, user_agent: context.userAgent.slice(0, 200) },
      assessment: { ...assessment, label, version: 1 },
      dedupeKey: projectDedupeKey(app.email, app.challenge),
      submittedAt: new Date().toISOString(),
    });
  } catch (error) {
    await destinations.logFailure('site-project-pipeline', app.email, error);
    return { ok: false };
  }

  const applicationId = persisted.inquiryId;
  if (persisted.duplicate) {
    // Already received: answer as before and send nothing again.
    const classification = persisted.classification ?? assessment.classification;
    return { ok: true, applicationId, duplicate: true, next: projectNext(classification), classification };
  }

  const calendarUrl = projectCalendarUrl();
  const next = projectNext(assessment.classification, calendarUrl);
  const keys = projectIdempotencyKeys(applicationId);
  const rows: Array<[string, string]> = [
    ...projectSummary(app, assessment, applicationId),
    ...attributionRows(attribution, page),
    ...(await attributionJourneyRowsFromRequest()),
    ['Next step offered', next === 'book' ? 'Calendar (consultation)' : 'Personal review'],
  ];

  const [crm, alert, confirm] = await Promise.allSettled([
    destinations.crm({
      email: app.email,
      fullName: app.fullName,
      company: app.company,
      website: app.website,
      source: 'divine acquisition website',
      note: crmNote('Project application (divineacquisition.io/discuss)', rows, assessment),
      tags: [SOURCE_TAGS.corporateWebsite, TAGS.projectApplication, PROJECT_CLASSIFICATION_TAGS[assessment.classification]],
    }),
    destinations.alert({
      subject: `Project application: ${app.company} — ${label}`,
      title: `${app.fullName}, ${app.company}`,
      intro: `${app.fullName} (${app.role}) at ${app.company} submitted a project application. Internal assessment: ${label}.`,
      rows,
      replyTo: app.email,
      key: keys.alert,
    }),
    destinations.confirm({
      to: app.email,
      firstName: app.firstName,
      company: app.company,
      next,
      calendarUrl: next === 'book' ? calendarUrl : null,
      key: keys.confirm,
    }),
  ]);
  if (crm.status === 'rejected') await destinations.logFailure('site-project-crm', app.email, crm.reason);
  if (alert.status === 'rejected') await destinations.logFailure('site-project-alert', app.email, alert.reason);
  if (confirm.status === 'rejected') await destinations.logFailure('site-project-confirm', app.email, confirm.reason);

  return { ok: true, applicationId, duplicate: false, next, classification: assessment.classification };
}

/* ------------------------------------------------------------------------ */
/* Live destinations                                                         */
/* ------------------------------------------------------------------------ */

async function persistApplication(input: PersistInput): Promise<PersistResult> {
  const db = serviceRoleClient();
  if (!db) throw new Error('pipeline_unavailable: SUPABASE_SERVICE_ROLE_KEY is required');
  const { data, error } = await db.rpc('site_record_project_application', {
    p: {
      inquiry_id: input.inquiryId,
      email: input.email,
      full_name: input.fullName,
      company: input.company,
      answers: input.answers.map(([label, value]) => [label.slice(0, 200), value.slice(0, 4000)]),
      attribution: input.attribution,
      assessment: input.assessment,
      dedupe_key: input.dedupeKey,
      submitted_at: input.submittedAt,
    },
  });
  if (error) throw new Error(`pipeline_capture_failed: ${error.message}`);
  const result = (data ?? {}) as Record<string, unknown>;
  const inquiryId = typeof result.inquiry_id === 'string' ? result.inquiry_id : null;
  if (!inquiryId) throw new Error('pipeline_capture_failed: no inquiry id');
  const stored = result.assessment as Record<string, unknown> | null | undefined;
  return {
    leadId: typeof result.lead_id === 'string' ? result.lead_id : null,
    inquiryId,
    duplicate: result.duplicate === true,
    classification: isClassification(stored?.classification) ? stored.classification : null,
  };
}

async function sendProjectAlert(input: AlertInput): Promise<boolean> {
  const reason = 'You received this because someone submitted a project application on divineacquisition.io.';
  const text = [input.intro, '', ...input.rows.map(([label, value]) => `${label}: ${value}`), '', ...textFooter({ reason })].join('\n');
  const html = renderEmailHtml({
    subject: input.subject,
    preheader: input.intro,
    eyebrow: 'Project Application',
    title: input.title,
    paragraphs: [input.intro],
    details: input.rows.map(([label, value]) => ({ label, value })),
    footer: { reason },
  });
  const result = await sendAppEmail({
    purpose: 'alerts',
    to: applicationNotifyTo(),
    replyTo: input.replyTo,
    subject: input.subject,
    html,
    text,
    template: 'site.project-application',
    idempotencyKey: input.key,
    event: 'site.project-application',
    payload: { submitter: input.replyTo },
  });
  if (!result.ok) throw new Error(result.error ?? `email ${result.status}`);
  return true;
}

async function sendProjectConfirmation(input: ConfirmInput): Promise<boolean> {
  const subject = 'We received your project application';
  const greeting = greetingName(input.firstName);
  const reason = 'You received this because you submitted a project application on divineacquisition.io.';
  const paragraphs = [
    `Thank you for sharing the details of your project${input.company ? ` at ${input.company}` : ''}. Your application has been received.`,
    input.next === 'book' && input.calendarUrl
      ? 'If you have not chosen a time for the conversation yet, you can pick one using the link below.'
      : 'We review every application personally and will follow up with you by email.',
    'If there is anything you would like to add in the meantime, simply reply to this email.',
  ];
  const cta = input.next === 'book' && input.calendarUrl ? { href: input.calendarUrl, label: 'Choose a time' } : null;
  const html = renderEmailHtml({
    subject,
    preheader: 'Your project application has been received.',
    eyebrow: 'Divine Acquisition',
    title: 'Application received',
    greeting,
    paragraphs,
    cta,
    footer: { reason, replyTo: CONTACT_EMAIL },
  });
  const text = [
    `Hi ${greeting},`,
    '',
    ...paragraphs.flatMap((line) => [line, '']),
    ...(cta ? [`Choose a time: ${cta.href}`, ''] : []),
    ...textFooter({ reason, replyTo: CONTACT_EMAIL }),
  ].join('\n');
  const result = await sendAppEmail({
    purpose: 'client',
    to: input.to,
    replyTo: CONTACT_EMAIL,
    subject,
    html,
    text,
    template: 'site.project-application-confirmation',
    idempotencyKey: input.key,
    event: 'site.project-application-confirmation',
    payload: { next: input.next },
  });
  if (!result.ok) throw new Error(result.error ?? `email ${result.status}`);
  return true;
}

export const LIVE_PROJECT_DESTINATIONS: ProjectDestinations = {
  persist: persistApplication,
  crm: recordSiteContact,
  alert: sendProjectAlert,
  confirm: sendProjectConfirmation,
  logFailure: logPipelineFailure,
};

/**
 * Applications stored from one hashed connection in the last `minutes`. Null
 * when the count cannot be read (the caller then relies on its in-memory limit).
 */
export async function recentApplicationCount(ipHash: string, minutes: number): Promise<number | null> {
  const db = serviceRoleClient();
  if (!db || !ipHash) return null;
  try {
    const { data, error } = await db.rpc('site_project_recent_count', { p_ip_hash: ipHash, p_minutes: minutes });
    if (error || typeof data !== 'number') return null;
    return data;
  } catch {
    return null;
  }
}
