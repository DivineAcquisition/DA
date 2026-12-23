/**
 * The complimentary 30-minute Acquisition Assessment calendar on
 * acq.divineacquisition.io: HighLevel calendar "DA | Acquisition Assessment (30 min)".
 *
 * Deliberately independent of the older Sales Ops calendars: it never falls
 * back to SITE_DIAGNOSTIC_CALENDAR_URL, SITE_AI_PROJECT_CALENDAR_URL or the
 * "Free Sales Ops Audit" widget. Only ACQ_ASSESSMENT_CALENDAR_URL overrides it.
 */

export const DA_ASSESSMENT_CALENDAR_ID = 'hfI5zqJTXRxrq3hGnnDg';
export const DA_ASSESSMENT_CALENDAR_NAME = 'DA | Acquisition Assessment (30 min)';
export const DA_ASSESSMENT_CALENDAR_DEFAULT_URL =
  'https://link.msgsndr.divineacquisition.io/widget/bookings/da-acquisition-assessment';
export const DA_ASSESSMENT_CALENDAR_IFRAME_ID = 'da-acquisition-assessment-calendar';
export const GHL_FORM_EMBED_SCRIPT = 'https://link.msgsndr.divineacquisition.io/js/form_embed.js';

export function assessmentCalendarUrl(env: Record<string, string | undefined> = process.env): string {
  const own = env.ACQ_ASSESSMENT_CALENDAR_URL?.trim();
  if (own && /^https:\/\//i.test(own)) return own;
  return DA_ASSESSMENT_CALENDAR_DEFAULT_URL;
}
