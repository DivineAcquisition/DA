import 'server-only';

import { assembleDashboard } from './assemble';
import {
  attachJourneys,
  dashboardGhlReady,
  fetchAppointments,
  fetchContacts,
  fetchFormSubmissions,
  fetchOpportunities,
  fetchStages,
} from './ghl-read';
import { illustrativeInputs } from './illustrative';
import { resolveRange } from './range';
import type { DashboardResult, DateRange, RawInputs } from './types';
import { fetchChannelVideos } from './youtube';

/**
 * The one entry the page calls. Live HighLevel reads are cached for five
 * minutes per date range, so reloading on a phone does not hammer the API;
 * without a credential the clearly-labelled illustrative example renders
 * instead, so a preview deploy still shows the whole dashboard.
 */

const TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; result: DashboardResult }>();

async function liveInputs(range: DateRange): Promise<{ inputs: RawInputs; warnings: string[] }> {
  const warnings: string[] = [];
  const fromMs = Date.parse(range.from);
  const guarded = async <T>(label: string, fallback: T, work: () => Promise<T>): Promise<T> => {
    try {
      return await work();
    } catch (error) {
      warnings.push(`${label} did not load: ${error instanceof Error ? error.message : 'unknown error'}`);
      return fallback;
    }
  };

  const [stages, opportunities, appointments, formSubmissions, youtube] = await Promise.all([
    guarded('Pipeline stages', [] as RawInputs['stages'], fetchStages),
    guarded('Opportunities', [] as RawInputs['opportunities'], fetchOpportunities),
    guarded('Calendar events', { assessment: [], demo: [] }, () => fetchAppointments(fromMs)),
    guarded('Form submissions', [] as string[], () => fetchFormSubmissions(range.from, range.to)),
    fetchChannelVideos(),
  ]);
  if (youtube.warning) warnings.push(youtube.warning);

  const referencedIds = [
    ...appointments.assessment.map((appointment) => appointment.contactId),
    ...appointments.demo.map((appointment) => appointment.contactId),
    ...opportunities.map((opportunity) => opportunity.contactId),
  ];
  const { contacts, warnings: contactWarnings } = await guarded(
    'Contacts',
    { contacts: [], warnings: ['Contacts did not load.'] },
    () => fetchContacts(range.from, referencedIds),
  );
  warnings.push(...contactWarnings);

  const convertingIds = new Set(referencedIds);
  await attachJourneys(contacts, convertingIds);

  return {
    inputs: {
      stages,
      opportunities,
      assessmentAppointments: appointments.assessment,
      demoAppointments: appointments.demo,
      contacts,
      formSubmissions,
      videos: youtube.videos,
      now: new Date().toISOString(),
    },
    warnings,
  };
}

export async function loadDashboard(query: {
  range?: string;
  from?: string;
  to?: string;
}): Promise<DashboardResult> {
  const range = resolveRange(query);

  if (!(await dashboardGhlReady())) {
    const now = new Date().toISOString();
    return {
      data: assembleDashboard(illustrativeInputs(now), range),
      source: 'illustrative',
      warnings: [],
    };
  }

  // Presets share one cache entry; "now" moving a few seconds does not matter.
  const key = range.preset === 'custom' ? `${range.from}|${range.to}` : range.preset;
  const held = cache.get(key);
  if (held && Date.now() - held.at < TTL_MS) return held.result;

  const { inputs, warnings } = await liveInputs(range);
  const result: DashboardResult = {
    data: assembleDashboard(inputs, range),
    source: 'live',
    warnings,
  };
  cache.set(key, { at: Date.now(), result });
  if (cache.size > 20) {
    const oldest = [...cache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
    if (oldest) cache.delete(oldest[0]);
  }
  return result;
}
