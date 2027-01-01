/**
 * The full-funnel acquisition dashboard (admin portal, /workspace/acquisition).
 *
 * Everything here is read-only against the Divine Acquisition HighLevel
 * location. The ids default to the live objects and every one can be moved
 * with an environment variable, so a renamed calendar or a rebuilt pipeline
 * is a config change, not a code change.
 */

import { ACQ_GHL_LOCATION_ID } from '@/lib/acq/config';
import { DA_ASSESSMENT_CALENDAR_ID } from '@/lib/acq/assessment-calendar';

const env = (name: string) => process.env[name]?.trim() || '';

/** The HighLevel location the whole funnel lives in. */
export const DASH_LOCATION_ID = env('ACQ_DASHBOARD_LOCATION_ID') || ACQ_GHL_LOCATION_ID;

/** Pipeline "DA | Acquisition Systems". */
export const DASH_PIPELINE_ID = env('ACQ_DASHBOARD_PIPELINE_ID') || '2pZzrTEZfLsITn3hr754';

/** Calendar "Free AI Assessment" (renamed from "Acquisition Assessment"). */
export const DASH_ASSESSMENT_CALENDAR_ID =
  env('ACQ_DASHBOARD_ASSESSMENT_CALENDAR_ID') || DA_ASSESSMENT_CALENDAR_ID;

/** Calendar "DA | Solution Demo & Scope Review". */
export const DASH_DEMO_CALENDAR_ID = env('ACQ_DASHBOARD_DEMO_CALENDAR_ID') || 'QAyHwjSKuDxPNpJgqRcN';

/** Form "DA | Assessment Form". */
export const DASH_ASSESSMENT_FORM_ID = env('ACQ_DASHBOARD_FORM_ID') || '0L8SJ4V0PEXSQJLYq1ky';

/** YouTube channel @MalikSannie. Video descriptions link with utm_content=<videoId>_description. */
export const DASH_YOUTUBE_CHANNEL_ID =
  env('ACQ_DASHBOARD_YOUTUBE_CHANNEL_ID') || 'UC7kVq7eKAN97d5ObhSwq_Hw';

/** Optional. YouTube Data API v3 key; without it the dashboard skips per-video view counts. */
export const YOUTUBE_API_KEY = env('YOUTUBE_API_KEY');

/**
 * Who may open the dashboard, beyond the admin login and MFA the workspace
 * already requires. Comma-separated emails; matched case-insensitively.
 */
const DASHBOARD_EMAILS = (env('ACQ_DASHBOARD_EMAILS') || 'malik@divineacquisition.io')
  .split(',')
  .map((entry) => entry.trim().toLowerCase())
  .filter(Boolean);

export function acqDashboardAllowed(email: string | null | undefined): boolean {
  return Boolean(email && DASHBOARD_EMAILS.includes(email.trim().toLowerCase()));
}

/**
 * Opportunity custom fields, matched by name (same tolerant matching the lead
 * pipeline uses). Confirmed money only: won revenue comes from DA Signed Value
 * and cash from DA Net Collected Cash — never from an assumed deal value.
 */
export const OPPORTUNITY_FIELD_NAMES = {
  proposalValue: ['DA Proposal Value', 'da_proposal_value'],
  signedValue: ['DA Signed Value', 'da_signed_value'],
  collectedCash: ['DA Net Collected Cash', 'da_net_collected_cash'],
  lossReason: ['DA Loss Reason', 'da_loss_reason'],
  acquisitionProblem: ['DA Acquisition Problem', 'da_acquisition_problem'],
} as const;

/** Contact custom fields that carry attribution, matched by name. */
export const CONTACT_FIELD_NAMES = {
  videoId: ['DA Video ID', 'da_video_id'],
  clickId: ['DA Click ID', 'da_click_id'],
  landingUrl: ['DA Landing URL Clean', 'da_landing_url_clean'],
  originalChannel: ['DA Original Acquisition Channel', 'da_original_acquisition_channel'],
  latestChannel: ['DA Latest Attributable Channel', 'da_latest_attributable_channel'],
  bookingChannel: ['DA Booking Channel', 'da_booking_channel'],
  selfReported: ['DA Self-Reported Source', 'da_self_reported_source'],
  monthlyRevenue: ['Monthly Revenue Range', 'monthly_revenue_range'],
  budgetRange: ['Budget Range', 'budget_range'],
  timeline: ['AI Discovery: Timeline', 'ai_discovery_timeline', 'AI Discovery Timeline'],
} as const;

export type OpportunityFieldKey = keyof typeof OPPORTUNITY_FIELD_NAMES;
export type ContactFieldKey = keyof typeof CONTACT_FIELD_NAMES;
