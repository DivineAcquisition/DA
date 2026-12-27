import 'server-only';

import { createHash, randomUUID } from 'node:crypto';

import { applicationNotifyTo } from '@/lib/acq/application-email';
import { attributionJourneyRowsFromRequest } from '@/lib/attribution/server';
import { acqCalendarEmbedSrc } from '@/lib/acq/config';
import { logPipelineFailure } from '@/lib/acq/pipeline';
import { renderEmailHtml, textFooter } from '@/lib/email/layout';
import { idempotencyKey } from '@/lib/email/policy';
import { sendAppEmail } from '@/lib/email/service';
import { recordSiteContact } from '@/lib/go/contact';
import { captureInquiry, type InquiryCapture } from '@/lib/pipeline/capture';
import { industryTag, SOURCE_TAGS, TAGS } from '@/lib/ghl/tags';
import { buildPlan, planDollars, planSummary, type PlanRequest } from '@/lib/acq/plan';
import { planEmail } from '@/lib/acq/plan-email';

import {
  aiProjectBookable,
  aiProjectSummary,
  diagnosticSummary,
  discoverySummary,
  podcastSummary,
  summaryText,
  type AiProjectRequest,
  type DiagnosticRequest,
  type DiscoveryAnswers,
  type PodcastRequest,
} from './forms';

/**
 * Where a site submission goes. Each submission is written to three places:
 * the workspace Pipeline, the GoHighLevel contact (the CRM), and an alert
 * email to the team, which the email service also logs. It counts as received
 * when at least one of them took it. If neither did, the visitor sees an error and can try again; a
 * submission is never dropped while the page says it went through.
 */
export type Destinations = {
  store: (input: InquiryCapture) => Promise<string>;
  crm: (input: Parameters<typeof recordSiteContact>[0]) => Promise<string>;
  alert: (input: {
    subject: string;
    title: string;
    intro: string;
    rows: Array<[string, string]>;
    replyTo: string;
    key: string;
    event: string;
    eyebrow?: string;
  }) => Promise<boolean>;
  logFailure: (step: string, email: string, error: unknown) => Promise<void>;
};

async function sendAlert(input: Parameters<Destinations['alert']>[0]): Promise<boolean> {
  const reason = 'You received this because someone submitted a form on divineacquisition.io.';
  const text = [input.intro, '', ...input.rows.map(([label, value]) => `${label}: ${value}`), '', ...textFooter({ reason })].join('\n');
  const html = renderEmailHtml({
    subject: input.subject,
    preheader: input.intro,
    eyebrow: input.eyebrow ?? 'Sales Operations Diagnostic',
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
    template: input.event,
    idempotencyKey: idempotencyKey([input.event, createHash('sha256').update(input.key).digest('hex')]),
    event: input.event,
    payload: { submitter: input.replyTo },
  });
  if (!result.ok) throw new Error(result.error ?? `email ${result.status}`);
  return true;
}

export const LIVE_DESTINATIONS: Destinations = {
  store: captureInquiry,
  crm: recordSiteContact,
  alert: sendAlert,
  logFailure: logPipelineFailure,
};

export type Recorded = { ok: true; stored: boolean; crm: boolean; email: boolean } | { ok: false };

async function deliver(
  destinations: Destinations,
  email: string,
  storeInput: Parameters<Destinations['store']>[0],
  crmInput: Parameters<Destinations['crm']>[0],
  alertInput: Parameters<Destinations['alert']>[0],
): Promise<Recorded> {
  const [store, crm, alert] = await Promise.allSettled([
    destinations.store(storeInput),
    destinations.crm(crmInput),
    destinations.alert(alertInput),
  ]);
  if (store.status === 'rejected') await destinations.logFailure('site-pipeline', email, store.reason);
  if (crm.status === 'rejected') await destinations.logFailure('site-crm', email, crm.reason);
  if (alert.status === 'rejected') await destinations.logFailure('site-alert', email, alert.reason);
  const stored = store.status === 'fulfilled';
  const crmOk = crm.status === 'fulfilled';
  const emailOk = alert.status === 'fulfilled';
  return stored || crmOk || emailOk ? { ok: true, stored, crm: crmOk, email: emailOk } : { ok: false };
}

/**
 * The calendar the diagnostic is booked on. SITE_DIAGNOSTIC_CALENDAR_URL points
 * the site at its own GoHighLevel calendar; without it, the site uses the
 * existing Sales Ops calendar the acq funnels book on. Null means no calendar.
 */
export function diagnosticCalendarUrl(): string | null {
  const own = process.env.SITE_DIAGNOSTIC_CALENDAR_URL?.trim();
  if (own) return own;
  try {
    return acqCalendarEmbedSrc();
  } catch {
    return null;
  }
}

export function diagnosticBookingConfigured(): boolean {
  return Boolean(diagnosticCalendarUrl());
}

/** The podcast 1-on-1 calendar: SITE_PODCAST_CALENDAR_URL, else the diagnostic calendar. */
export function podcastCalendarUrl(): string | null {
  return process.env.SITE_PODCAST_CALENDAR_URL?.trim() || diagnosticCalendarUrl();
}

/**
 * The AI project consultation calendar: SITE_AI_PROJECT_CALENDAR_URL, else
 * the diagnostic calendar.
 */
export function aiProjectCalendarUrl(): string | null {
  return process.env.SITE_AI_PROJECT_CALENDAR_URL?.trim() || diagnosticCalendarUrl();
}

/**
 * A project application from the AI engineering page (acq.divineacquisition.io
 * and divineacquisition.io/ai-engineering). Under $3,000 is recorded and
 * tagged, but not offered the calendar.
 */
export async function recordAiProjectRequest(
  request: AiProjectRequest,
  destinations: Destinations = LIVE_DESTINATIONS,
): Promise<Recorded & { inquiryId: string; bookable: boolean }> {
  const inquiryId = randomUUID();
  const rows = [...aiProjectSummary(request, inquiryId), ...(await attributionJourneyRowsFromRequest())];
  const bookable = aiProjectBookable(request);
  const tags = [
    SOURCE_TAGS.aiProject,
    TAGS.aiProjectInquiry,
    ...(bookable ? [] : [TAGS.aiProjectBelowMinimum]),
    ...(request.marketingConsent ? [TAGS.marketingOptIn] : []),
  ];
  const result = await deliver(
    destinations,
    request.email,
    {
      kind: 'ai_project',
      email: request.email,
      fullName: request.fullName,
      company: request.company,
      phone: request.phone || null,
      answers: rows,
      inquiryId,
    },
    {
      email: request.email,
      fullName: request.fullName,
      phone: request.phone || undefined,
      company: request.company,
      source: 'ai project consultation',
      note: summaryText('AI project consultation application', rows),
      tags,
    },
    {
      subject: `AI project application: ${request.company} (${request.budget})`,
      title: request.fullName,
      intro: `${request.fullName} at ${request.company} applied for an AI project consultation (${request.area}, ${request.budget}).`,
      rows,
      replyTo: request.email,
      key: inquiryId,
      event: 'site.ai-project-request',
      eyebrow: 'AI Project Consultation',
    },
  );
  return { ...result, inquiryId, bookable };
}

/** Emails someone the plan they asked for. The same plan asked for twice in a day is sent once. */
async function sendPlan(request: PlanRequest): Promise<boolean> {
  const mail = planEmail(request);
  const day = new Date().toISOString().slice(0, 10);
  const result = await sendAppEmail({
    purpose: 'client',
    to: request.email,
    ...mail,
    template: 'acq.build-plan',
    idempotencyKey: idempotencyKey(['acq.build-plan', day, createHash('sha256').update(`${request.email}|${mail.text}`).digest('hex')]),
    event: 'acq.build-plan',
    payload: { industry: request.answers.industry },
  });
  if (!result.ok) throw new Error(result.error ?? `email ${result.status}`);
  return true;
}

/**
 * The Build, Buy or Skip plan (acq.divineacquisition.io/plan). It is stored as a
 * `sales_review` inquiry because that kind lands in Manual Review: a plan request is
 * not yet a qualified lead. The first answer names the form.
 */
export async function recordPlanRequest(
  request: PlanRequest,
  destinations: Destinations = LIVE_DESTINATIONS,
  send: (request: PlanRequest) => Promise<boolean> = sendPlan,
): Promise<{ ok: boolean; emailed: boolean }> {
  const inquiryId = randomUUID();
  const plan = buildPlan(request.answers);
  const industry = request.otherIndustry || plan.industry.label;
  const rows = [...planSummary(request), ...(await attributionJourneyRowsFromRequest())];
  const potential = plan.estimate ? `, ${planDollars(plan.estimate.annual)} a year potential` : '';
  const [result, emailed] = await Promise.all([
    deliver(
      destinations,
      request.email,
      { kind: 'sales_review', email: request.email, fullName: request.fullName, company: request.company, phone: request.phone || null, answers: rows, inquiryId },
      {
        email: request.email,
        fullName: request.fullName,
        phone: request.phone || undefined,
        company: request.company,
        source: 'build buy skip plan',
        note: summaryText('Build, Buy or Skip plan', rows),
        tags: [SOURCE_TAGS.buildPlan, industryTag(request.answers.industry)],
      },
      {
        subject: `New plan request: ${request.company} (${industry}${potential})`,
        title: request.fullName,
        intro: `${request.fullName} at ${request.company} filled out the Build, Buy or Skip plan.`,
        rows,
        replyTo: request.email,
        key: inquiryId,
        event: 'acq.build-plan-request',
        eyebrow: 'Build, Buy or Skip plan',
      },
    ),
    send(request).catch(async (error: unknown) => {
      await destinations.logFailure('plan-email', request.email, error);
      return false;
    }),
  ]);
  return { ok: result.ok, emailed };
}

/** A listener's 1-on-1 request from divineacquisition.io/biv/pod. */
export async function recordPodcastRequest(
  request: PodcastRequest,
  destinations: Destinations = LIVE_DESTINATIONS,
): Promise<Recorded & { inquiryId: string }> {
  const inquiryId = randomUUID();
  const rows = [...podcastSummary(request, inquiryId), ...(await attributionJourneyRowsFromRequest())];
  const tags = [SOURCE_TAGS.podcast, TAGS.podcastCallRequest, ...(request.marketingConsent ? [TAGS.marketingOptIn] : [])];
  const result = await deliver(
    destinations,
    request.email,
    {
      kind: 'podcast',
      email: request.email,
      fullName: request.fullName,
      company: request.company,
      phone: request.phone,
      answers: rows,
      inquiryId,
    },
    {
      email: request.email,
      fullName: request.fullName,
      phone: request.phone,
      company: request.company,
      website: request.website,
      source: 'podcast',
      note: summaryText('Podcast 1-on-1 request (divineacquisition.io/biv/pod)', rows),
      tags,
    },
    {
      subject: `Podcast 1-on-1 request: ${request.fullName}, ${request.company}`,
      title: request.fullName,
      intro: `${request.fullName} at ${request.company} heard the podcast and asked for a 1-on-1 call.`,
      rows,
      replyTo: request.email,
      key: inquiryId,
      event: 'site.podcast-request',
      eyebrow: 'Podcast 1-on-1',
    },
  );
  return { ...result, inquiryId };
}

export async function recordDiagnosticRequest(
  request: DiagnosticRequest,
  destinations: Destinations = LIVE_DESTINATIONS,
): Promise<Recorded & { inquiryId: string }> {
  const inquiryId = randomUUID();
  const rows = [...diagnosticSummary(request, inquiryId), ...(await attributionJourneyRowsFromRequest())];
  const tags = [
    SOURCE_TAGS.salesOperationsDiagnostic,
    TAGS.diagnosticInquiry,
    ...(request.marketingConsent ? [TAGS.marketingOptIn] : []),
  ];
  const result = await deliver(
    destinations,
    request.email,
    {
      kind: 'diagnostic',
      email: request.email,
      fullName: request.fullName,
      company: request.company,
      phone: request.phone || null,
      answers: rows,
      inquiryId,
    },
    {
      email: request.email,
      fullName: request.fullName,
      phone: request.phone || undefined,
      company: request.company,
      website: request.website,
      source: 'sales operations diagnostic',
      note: summaryText('New Sales Operations Diagnostic inquiry (divineacquisition.io)', rows),
      tags,
    },
    {
      subject: `New Sales Operations Diagnostic inquiry: ${request.company}`,
      title: request.fullName,
      intro: `${request.fullName} at ${request.company} requested a Sales Operations Diagnostic.`,
      rows,
      replyTo: request.email,
      key: inquiryId,
      event: 'site.diagnostic-request',
    },
  );
  return { ...result, inquiryId };
}

export async function recordDiscovery(
  answers: DiscoveryAnswers,
  destinations: Destinations = LIVE_DESTINATIONS,
): Promise<Recorded> {
  const rows = [...discoverySummary(answers), ...(await attributionJourneyRowsFromRequest())];
  return deliver(
    destinations,
    answers.email,
    {
      kind: 'discovery',
      email: answers.email,
      company: answers.company,
      answers: rows,
    },
    {
      email: answers.email,
      company: answers.company,
      source: 'sales operations diagnostic',
      note: summaryText('Pre-discovery questionnaire (divineacquisition.io)', rows),
      tags: [SOURCE_TAGS.salesOperationsDiagnostic, TAGS.diagnosticContext],
    },
    {
      subject: `Pre-discovery context received: ${answers.company}`,
      title: answers.company,
      intro: `${answers.company} (${answers.email}) completed the pre-discovery questionnaire.`,
      rows,
      replyTo: answers.email,
      key: `${answers.email}|${answers.inquiryId ?? ''}|${JSON.stringify(rows)}`,
      event: 'site.discovery-context',
    },
  );
}
