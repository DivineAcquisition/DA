import 'server-only';

import { getSessionContext } from '@/lib/supabase/server';
import { isSalesOperatorRole } from '@/lib/careers/roles';
import { serviceRoleClient, type UntypedClient, type UntypedRow } from '@/lib/workspace/db';
import { SITE_INQUIRY_LABEL, SOURCE_META, answerDetails, byNewest, details, type IntakeRow } from './sources';

/**
 * Reads for the Intake page: the latest submissions from every form store,
 * side by side. DA Admin only: the session is checked first, then the stores
 * are read with the service role, because some of them (go_strategy_bookings)
 * grant no read to a signed-in session at all. Read-only; each submission is
 * still worked on its own desk.
 */

const PER_SOURCE = 200;

type Loaded = { data: IntakeRow[]; partial: string[]; error: null } | { data: null; partial: string[]; error: string };

const UUID = /^[0-9a-f-]{36}$/i;

async function read(db: UntypedClient, table: string, columns: string, order: string): Promise<UntypedRow[] | null> {
  const { data, error } = await db.from(table).select(columns).order(order, { ascending: false }).limit(PER_SOURCE);
  return error || !Array.isArray(data) ? null : (data as UntypedRow[]);
}

function fromApplications(rows: UntypedRow[]): IntakeRow[] {
  return rows.map((row) => {
    const sdr = isSalesOperatorRole(row.role_slug);
    const source = sdr ? 'sdr' : 'careers';
    const legacy: Array<[string, unknown]> = [
      ['Experience', row.experience],
      ['Why them', row.why_you],
      ['Availability', row.availability],
    ];
    return {
      key: `role_application:${row.id}`,
      source,
      form: sdr ? 'SDR placement application' : `${row.submission_kind === 'expression_of_interest' ? 'Interest' : 'Application'}: ${row.role_title ?? row.role_slug}`,
      name: row.full_name,
      email: row.email ?? null,
      phone: row.phone ?? null,
      company: null,
      receivedAt: row.received_at,
      status: row.stage ?? row.status ?? null,
      storedIn: SOURCE_META[source].table,
      href: sdr ? `/workspace/operators/applicants/${row.id}` : `/workspace/talent/${row.id}`,
      details: [
        ...details([
          ['Location', row.location],
          ['Time zone', row.time_zone],
          ['Profile', row.linkedin_url],
          ['Work', row.github_url ?? row.portfolio_url],
          ['Video', row.loom_url],
        ]),
        ...answerDetails(row.answers),
        ...details(legacy),
      ],
    };
  });
}

function fromSiteInquiries(rows: UntypedRow[]): IntakeRow[] {
  return rows.map((row) => ({
    key: `site_inquiry:${row.id}`,
    source: 'site',
    form: SITE_INQUIRY_LABEL[row.kind] ?? row.kind,
    name: row.full_name || row.email || 'No name given',
    email: row.email || null,
    phone: row.phone || null,
    company: row.company || null,
    receivedAt: row.submitted_at ?? row.created_at,
    status: null,
    storedIn: SOURCE_META.site.table,
    href: row.lead_id && UUID.test(row.lead_id) ? `/workspace/pipeline/${row.lead_id}` : null,
    details: answerDetails(row.answers),
  }));
}

function fromLeads(rows: UntypedRow[], fromInquiry: Set<string>): IntakeRow[] {
  return rows
    .filter((row) => !fromInquiry.has(row.id))
    .map((row) => ({
      key: `da_leads:${row.id}`,
      source: 'acquisition',
      form: row.facebook_leadgen_id ? 'Facebook lead form' : 'Acquisition application',
      name: row.full_name || row.email || 'No name given',
      email: row.email || null,
      phone: row.phone || null,
      company: row.company_name || null,
      receivedAt: row.created_at,
      status: row.stage ?? null,
      storedIn: SOURCE_META.acquisition.table,
      href: `/workspace/pipeline/${row.id}`,
      details: details([
        ['Niche', row.coaching_niche],
        ['Monthly ad spend', row.monthly_ad_spend],
        ['Qualification', row.qualification_result],
        ['Readiness score', row.readiness_score],
        ['Audit booked', row.scheduled_for ?? row.audit_booked_date],
        ['Next action', row.next_action],
      ]),
    }));
}

function fromStrategy(rows: UntypedRow[]): IntakeRow[] {
  return rows.map((row) => ({
    key: `go_strategy_bookings:${row.id}`,
    source: 'strategy',
    form: 'Strategy session booking',
    name: row.full_name || row.email || 'No name given',
    email: row.email || null,
    phone: row.phone || null,
    company: null,
    receivedAt: row.created_at,
    status: row.scheduled_for ? 'booked' : null,
    storedIn: SOURCE_META.strategy.table,
    href: null,
    details: details([
      ['Session', row.scheduled_for],
      ['Time zone', row.time_zone],
      ['Committed to show up', row.show_up_commitment],
      ['Texts allowed', Boolean(row.sms_consent_at)],
      ['Emails allowed', Boolean(row.email_consent_at)],
    ]),
  }));
}

function fromAssessments(rows: UntypedRow[]): IntakeRow[] {
  return rows.map((row) => ({
    key: `assessment_booking:${row.id}`,
    source: 'assessment',
    form: 'Assessment booking',
    name: row.full_name || row.email || 'No name given',
    email: row.email || null,
    phone: null,
    company: row.company_name || null,
    receivedAt: row.created_at,
    status: row.cancelled_at ? 'cancelled' : 'booked',
    storedIn: SOURCE_META.assessment.table,
    href: null,
    details: details([
      ['Starts', row.starts_at],
      ['Time zone', row.time_zone],
      ['Length (minutes)', row.duration_minutes],
      ['Note', row.note],
    ]),
  }));
}

export async function loadIntake(): Promise<Loaded> {
  const session = await getSessionContext();
  if (!session?.isAdmin) return { data: null, partial: [], error: 'Intake is for DA Admin.' };
  const db = serviceRoleClient();
  if (!db) return { data: null, partial: [], error: 'The database is not configured on this deployment.' };

  const [applications, inquiries, leads, strategy, assessments] = await Promise.all([
    read(
      db,
      'role_application',
      'id, role_slug, role_title, full_name, email, phone, linkedin_url, portfolio_url, github_url, loom_url, experience, why_you, availability, location, time_zone, answers, submission_kind, stage, status, received_at',
      'received_at',
    ),
    read(db, 'site_inquiry', 'id, kind, lead_id, email, full_name, company, phone, answers, created_at, submitted_at', 'created_at'),
    read(
      db,
      'da_leads',
      'id, created_at, full_name, email, phone, company_name, coaching_niche, stage, qualification_result, readiness_score, monthly_ad_spend, next_action, audit_booked_date, scheduled_for, facebook_leadgen_id',
      'created_at',
    ),
    read(db, 'go_strategy_bookings', 'id, full_name, email, phone, show_up_commitment, sms_consent_at, email_consent_at, scheduled_for, time_zone, created_at', 'created_at'),
    read(db, 'assessment_booking', 'id, email, full_name, company_name, note, starts_at, time_zone, duration_minutes, cancelled_at, created_at', 'created_at'),
  ]);

  const partial: string[] = [];
  const note = (rows: UntypedRow[] | null, table: string) => {
    if (!rows) partial.push(table);
    return rows ?? [];
  };
  const inquiryRows = note(inquiries, 'site_inquiry');
  const fromInquiry = new Set(inquiryRows.map((row) => row.lead_id).filter(Boolean) as string[]);

  const rows = [
    ...fromApplications(note(applications, 'role_application')),
    ...fromSiteInquiries(inquiryRows),
    ...fromLeads(note(leads, 'da_leads'), fromInquiry),
    ...fromStrategy(note(strategy, 'go_strategy_bookings')),
    ...fromAssessments(note(assessments, 'assessment_booking')),
  ];
  return { data: byNewest(rows), partial, error: null };
}
