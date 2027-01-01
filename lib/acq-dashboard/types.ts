/**
 * The dashboard's data model. Raw rows come out of lib/acq-dashboard/ghl-read
 * (or the illustrative fallback), pure assembly lives in assemble.ts, and the
 * page renders DashboardData only — it never touches HighLevel itself.
 */

import type { ContactFieldKey } from './config';

/** What an appointment did, folded from HighLevel's appointmentStatus values. */
export type AppointmentOutcome = 'booked' | 'confirmed' | 'showed' | 'noshow' | 'cancelled' | 'invalid';

export type RawAppointment = {
  id: string;
  calendarId: string;
  contactId: string;
  title: string;
  /** HighLevel appointmentStatus, lowercased: new|confirmed|showed|noshow|cancelled|invalid. */
  status: string;
  /** When the call happens (ISO). */
  startTime: string;
  /** When it was booked (ISO). Falls back to startTime when HighLevel omits it. */
  bookedAt: string;
};

export type RawOpportunity = {
  id: string;
  name: string;
  contactId: string;
  /** open | won | lost | abandoned. */
  status: string;
  pipelineStageId: string;
  createdAt: string;
  /** Last stage/status movement when HighLevel provides it; else updatedAt. */
  movedAt: string;
  /** Confirmed figures only, read from the DA custom fields. */
  proposalValue: number | null;
  signedValue: number | null;
  collectedCash: number | null;
  lossReason: string;
  acquisitionProblem: string;
};

export type RawContact = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  tags: string[];
  /** HighLevel's own first/latest attribution when the search returns it. */
  utmSource: string;
  utmMedium: string;
  /** Attribution custom fields by key; missing fields are absent. */
  fields: Partial<Record<ContactFieldKey, string>>;
  /** Ordered YouTube video ids from the da_attr journey note, oldest first. */
  journeyVideos: string[];
};

export type RawStage = { id: string; name: string; position: number };

export type VideoStats = {
  videoId: string;
  title: string;
  publishedAt: string;
  views: number | null;
  likes: number | null;
  comments: number | null;
};

export type RawInputs = {
  stages: RawStage[];
  opportunities: RawOpportunity[];
  assessmentAppointments: RawAppointment[];
  demoAppointments: RawAppointment[];
  contacts: RawContact[];
  /** Submission timestamps (ISO) of the DA | Assessment Form in the range. */
  formSubmissions: string[];
  videos: VideoStats[];
  /** ISO instant the assembly treats as "now" (injectable for tests). */
  now: string;
};

export type DateRange = {
  /** Inclusive ISO instants. */
  from: string;
  to: string;
  /** 7d | 30d | 90d | custom. */
  preset: string;
  label: string;
};

export type Kpis = {
  newLeads: number;
  assessmentsBooked: number;
  /** showed / (showed + noshow) over past assessment slots in range. Null until data exists. */
  showRate: number | null;
  demosBooked: number;
  proposalsSent: number;
  wonDeals: number;
  /** Sum of DA Signed Value over deals won in range. */
  wonRevenue: number;
  /** Sum of DA Net Collected Cash over deals won in range. */
  cashCollected: number;
  formSubmissions: number;
};

export type FunnelStep = {
  label: string;
  count: number;
  /** Conversion from the previous step, 0..1. Null on the first step. */
  fromPrevious: number | null;
};

export type ChannelRow = {
  channel: string;
  leads: number;
  assessments: number;
  showed: number;
  won: number;
  revenue: number;
};

export type VideoRow = {
  videoId: string;
  title: string;
  views: number | null;
  leads: number;
  assessments: number;
  showed: number;
  won: number;
  revenue: number;
};

export type JourneyRow = {
  contactName: string;
  /** What they did: the furthest point reached. */
  outcome: string;
  videos: Array<{ videoId: string; title: string }>;
};

export type StageValueRow = {
  stage: string;
  open: number;
  /** Sum of DA Proposal Value on open opportunities in the stage. */
  proposalValue: number;
};

export type LossReasonRow = { reason: string; count: number };

export type UpcomingRow = {
  contactName: string;
  calendar: 'assessment' | 'demo';
  startTime: string;
  status: string;
};

export type StatusBreakdown = Record<AppointmentOutcome, number>;

export type DashboardData = {
  range: DateRange;
  kpis: Kpis;
  funnel: FunnelStep[];
  channels: ChannelRow[];
  videos: VideoRow[];
  journeys: JourneyRow[];
  stageValues: StageValueRow[];
  lossReasons: LossReasonRow[];
  upcoming: UpcomingRow[];
  /** Booked/confirmed/showed/no-show/cancelled for bookings made in the range. */
  assessmentStatuses: StatusBreakdown;
  demoStatuses: StatusBreakdown;
};

export type DashboardResult = {
  data: DashboardData;
  /** live: HighLevel answered. illustrative: no credential in this deploy. */
  source: 'live' | 'illustrative';
  /** Per-source problems worth showing (YouTube key missing, a fetch failed, ...). */
  warnings: string[];
};
