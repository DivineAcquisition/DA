/**
 * Pure assembly: RawInputs + a date range in, DashboardData out. No fetching,
 * no environment — everything here is unit tested.
 *
 * Money rules: won revenue is the sum of DA Signed Value and cash is the sum
 * of DA Net Collected Cash, both on won deals. DA Proposal Value only ever
 * describes open pipeline. HighLevel's monetaryValue is never read, so an
 * assumed deal value cannot leak into a revenue figure.
 */

import { inRange } from './range';
import type {
  AppointmentOutcome,
  ChannelRow,
  DashboardData,
  DateRange,
  FunnelStep,
  JourneyRow,
  RawAppointment,
  RawContact,
  RawInputs,
  RawOpportunity,
  StatusBreakdown,
  UpcomingRow,
  VideoRow,
  VideoStats,
} from './types';

export function appointmentOutcome(status: string): AppointmentOutcome {
  const value = status.trim().toLowerCase().replace(/[\s_-]/g, '');
  if (value === 'showed') return 'showed';
  if (value === 'noshow') return 'noshow';
  if (value === 'cancelled' || value === 'canceled') return 'cancelled';
  if (value === 'confirmed') return 'confirmed';
  if (value === 'invalid') return 'invalid';
  return 'booked';
}

/** A booking that happened: everything except cancelled and invalid. */
function counts(appointment: RawAppointment): boolean {
  const outcome = appointmentOutcome(appointment.status);
  return outcome !== 'cancelled' && outcome !== 'invalid';
}

function emptyBreakdown(): StatusBreakdown {
  return { booked: 0, confirmed: 0, showed: 0, noshow: 0, cancelled: 0, invalid: 0 };
}

function statusBreakdown(appointments: RawAppointment[], range: DateRange): StatusBreakdown {
  const out = emptyBreakdown();
  for (const appointment of appointments) {
    if (inRange(appointment.bookedAt, range)) out[appointmentOutcome(appointment.status)] += 1;
  }
  return out;
}

/** Stage position of the first stage whose name mentions "proposal", or Infinity. */
function proposalStagePosition(stages: RawInputs['stages']): number {
  const match = stages.find((stage) => stage.name.toLowerCase().includes('proposal'));
  return match ? match.position : Number.POSITIVE_INFINITY;
}

function stagePosition(stages: RawInputs['stages'], stageId: string): number {
  return stages.find((stage) => stage.id === stageId)?.position ?? -1;
}

/**
 * Whether an opportunity has reached "Proposal sent": it sits at or past that
 * stage, carries a proposal value, or already won.
 */
export function reachedProposal(opportunity: RawOpportunity, stages: RawInputs['stages']): boolean {
  if (opportunity.status === 'won') return true;
  if (opportunity.proposalValue !== null && opportunity.proposalValue > 0) return true;
  return stagePosition(stages, opportunity.pipelineStageId) >= proposalStagePosition(stages);
}

/** The channel a contact is attributed to, most-recent signal first. */
export function contactChannel(contact: RawContact): string {
  const named =
    contact.fields.latestChannel ||
    contact.fields.originalChannel ||
    contact.fields.bookingChannel ||
    '';
  if (named) return named;
  if (contact.fields.videoId || contact.journeyVideos.length) return 'YouTube';
  const source = contact.utmSource.trim().toLowerCase();
  if (source === 'youtube') return 'YouTube';
  if (source) return contact.utmSource.trim();
  const tagged = contact.tags.find((tag) => tag.toLowerCase().startsWith('da:src:'));
  if (tagged) return tagged.slice('da:src:'.length) || 'Direct / unknown';
  if (contact.fields.selfReported) return `Self-reported: ${contact.fields.selfReported}`;
  return 'Direct / unknown';
}

/** The video a lead is credited to: the DA Video ID field, else the latest journey video. */
export function contactVideoId(contact: RawContact): string | null {
  const field = contact.fields.videoId?.trim() ?? '';
  if (field) return field;
  return contact.journeyVideos.length ? contact.journeyVideos[contact.journeyVideos.length - 1] : null;
}

const money = (value: number | null): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

function conversion(step: number, previous: number): number | null {
  return previous > 0 ? step / previous : null;
}

type Rollup = { leads: number; assessments: number; showed: number; won: number; revenue: number };

function rollupInto(map: Map<string, Rollup>, key: string): Rollup {
  const found = map.get(key);
  if (found) return found;
  const fresh: Rollup = { leads: 0, assessments: 0, showed: 0, won: 0, revenue: 0 };
  map.set(key, fresh);
  return fresh;
}

export function assembleDashboard(inputs: RawInputs, range: DateRange): DashboardData {
  const nowMs = Date.parse(inputs.now);
  const contactsById = new Map(inputs.contacts.map((contact) => [contact.id, contact]));
  const videosById = new Map(inputs.videos.map((video) => [video.videoId, video]));
  const titleOf = (videoId: string) => videosById.get(videoId)?.title ?? videoId;

  const leadsInRange = inputs.contacts.filter((contact) => inRange(contact.createdAt, range));

  const assessmentsBooked = inputs.assessmentAppointments.filter(
    (appointment) => counts(appointment) && inRange(appointment.bookedAt, range),
  );
  const demosBooked = inputs.demoAppointments.filter(
    (appointment) => counts(appointment) && inRange(appointment.bookedAt, range),
  );

  // Show rate over assessment slots that were due inside the range.
  const due = inputs.assessmentAppointments.filter(
    (appointment) => inRange(appointment.startTime, range) && Date.parse(appointment.startTime) <= nowMs,
  );
  const showedAppointments = due.filter((appointment) => appointmentOutcome(appointment.status) === 'showed');
  const noShows = due.filter((appointment) => appointmentOutcome(appointment.status) === 'noshow');
  const decided = showedAppointments.length + noShows.length;
  const showRate = decided > 0 ? showedAppointments.length / decided : null;

  const proposals = inputs.opportunities.filter(
    (opportunity) =>
      reachedProposal(opportunity, inputs.stages) &&
      (inRange(opportunity.movedAt, range) || inRange(opportunity.createdAt, range)),
  );
  const won = inputs.opportunities.filter(
    (opportunity) => opportunity.status === 'won' && inRange(opportunity.movedAt, range),
  );
  const lost = inputs.opportunities.filter(
    (opportunity) => opportunity.status === 'lost' && inRange(opportunity.movedAt, range),
  );

  const kpis = {
    newLeads: leadsInRange.length,
    assessmentsBooked: assessmentsBooked.length,
    showRate,
    demosBooked: demosBooked.length,
    proposalsSent: proposals.length,
    wonDeals: won.length,
    wonRevenue: won.reduce((sum, deal) => sum + money(deal.signedValue), 0),
    cashCollected: won.reduce((sum, deal) => sum + money(deal.collectedCash), 0),
    formSubmissions: inputs.formSubmissions.filter((at) => inRange(at, range)).length,
  };

  const funnelCounts = [
    ['New leads', kpis.newLeads],
    ['Assessments booked', kpis.assessmentsBooked],
    ['Assessments showed', showedAppointments.length],
    ['Demos booked', kpis.demosBooked],
    ['Proposals sent', kpis.proposalsSent],
    ['Won', kpis.wonDeals],
  ] as const;
  const funnel: FunnelStep[] = funnelCounts.map(([label, count], index) => ({
    label,
    count,
    fromPrevious: index === 0 ? null : conversion(count, funnelCounts[index - 1][1]),
  }));

  // Channel and per-video rollups share the same joins.
  const byChannel = new Map<string, Rollup>();
  const byVideo = new Map<string, Rollup>();
  const creditBoth = (contactId: string, apply: (rollup: Rollup) => void) => {
    const contact = contactsById.get(contactId);
    if (!contact) {
      apply(rollupInto(byChannel, 'Direct / unknown'));
      return;
    }
    apply(rollupInto(byChannel, contactChannel(contact)));
    const videoId = contactVideoId(contact);
    if (videoId) apply(rollupInto(byVideo, videoId));
  };

  for (const contact of leadsInRange) {
    rollupInto(byChannel, contactChannel(contact)).leads += 1;
    const videoId = contactVideoId(contact);
    if (videoId) rollupInto(byVideo, videoId).leads += 1;
  }
  for (const appointment of assessmentsBooked) {
    creditBoth(appointment.contactId, (rollup) => {
      rollup.assessments += 1;
    });
  }
  for (const appointment of showedAppointments) {
    creditBoth(appointment.contactId, (rollup) => {
      rollup.showed += 1;
    });
  }
  for (const deal of won) {
    creditBoth(deal.contactId, (rollup) => {
      rollup.won += 1;
      rollup.revenue += money(deal.signedValue);
    });
  }

  const channels: ChannelRow[] = [...byChannel.entries()]
    .map(([channel, rollup]) => ({ channel, ...rollup }))
    .filter((row) => row.leads || row.assessments || row.showed || row.won)
    .sort((a, b) => b.leads - a.leads || b.revenue - a.revenue);

  const videoRows: VideoRow[] = [];
  const seen = new Set<string>();
  for (const [videoId, rollup] of byVideo) {
    const stats: VideoStats | undefined = videosById.get(videoId);
    videoRows.push({ videoId, title: stats?.title ?? videoId, views: stats?.views ?? null, ...rollup });
    seen.add(videoId);
  }
  for (const video of inputs.videos) {
    if (seen.has(video.videoId)) continue;
    videoRows.push({
      videoId: video.videoId,
      title: video.title,
      views: video.views,
      leads: 0,
      assessments: 0,
      showed: 0,
      won: 0,
      revenue: 0,
    });
  }
  videoRows.sort((a, b) => b.leads - a.leads || b.revenue - a.revenue || (b.views ?? 0) - (a.views ?? 0));

  // Who watched what before converting: contacts with a video trail that
  // booked a call or entered the pipeline.
  const bookedContactIds = new Set(
    [...inputs.assessmentAppointments, ...inputs.demoAppointments].filter(counts).map((a) => a.contactId),
  );
  const demoContactIds = new Set(inputs.demoAppointments.filter(counts).map((a) => a.contactId));
  const showedContactIds = new Set(showedAppointments.map((a) => a.contactId));
  const opportunityByContact = new Map(inputs.opportunities.map((o) => [o.contactId, o]));

  const outcomeOf = (contact: RawContact): string | null => {
    const deal = opportunityByContact.get(contact.id);
    if (deal?.status === 'won') return 'Won';
    if (deal?.status === 'lost') return 'Lost';
    if (deal && reachedProposal(deal, inputs.stages)) return 'Proposal sent';
    if (demoContactIds.has(contact.id)) return 'Demo booked';
    if (showedContactIds.has(contact.id)) return 'Assessment showed';
    if (bookedContactIds.has(contact.id)) return 'Assessment booked';
    return null;
  };

  const journeys: JourneyRow[] = inputs.contacts
    .flatMap((contact) => {
      const trail = contact.journeyVideos.length
        ? contact.journeyVideos
        : contact.fields.videoId
          ? [contact.fields.videoId]
          : [];
      if (!trail.length) return [];
      const outcome = outcomeOf(contact);
      if (!outcome) return [];
      return [
        {
          contactName: contact.name || contact.email || 'Unnamed contact',
          outcome,
          videos: trail.map((videoId) => ({ videoId, title: titleOf(videoId) })),
        },
      ];
    })
    .slice(0, 30);

  const stageValues = inputs.stages
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((stage) => {
      const open = inputs.opportunities.filter(
        (opportunity) => opportunity.status === 'open' && opportunity.pipelineStageId === stage.id,
      );
      return {
        stage: stage.name,
        open: open.length,
        proposalValue: open.reduce((sum, opportunity) => sum + money(opportunity.proposalValue), 0),
      };
    });

  const lossCounts = new Map<string, number>();
  for (const deal of lost) {
    const reason = deal.lossReason.trim() || 'Not recorded';
    lossCounts.set(reason, (lossCounts.get(reason) ?? 0) + 1);
  }
  const lossReasons = [...lossCounts.entries()]
    .map(([reason, count]) => ({ reason, count }))
    .sort((a, b) => b.count - a.count);

  const upcoming: UpcomingRow[] = [
    ...inputs.assessmentAppointments.map((a) => ({ appointment: a, calendar: 'assessment' as const })),
    ...inputs.demoAppointments.map((a) => ({ appointment: a, calendar: 'demo' as const })),
  ]
    .filter(({ appointment }) => Date.parse(appointment.startTime) >= nowMs && counts(appointment))
    .sort((a, b) => Date.parse(a.appointment.startTime) - Date.parse(b.appointment.startTime))
    .slice(0, 10)
    .map(({ appointment, calendar }) => ({
      contactName:
        contactsById.get(appointment.contactId)?.name ||
        contactsById.get(appointment.contactId)?.email ||
        appointment.title ||
        'Unnamed contact',
      calendar,
      startTime: appointment.startTime,
      status: appointmentOutcome(appointment.status),
    }));

  return {
    range,
    kpis,
    funnel,
    channels,
    videos: videoRows,
    journeys,
    stageValues,
    lossReasons,
    upcoming,
    assessmentStatuses: statusBreakdown(inputs.assessmentAppointments, range),
    demoStatuses: statusBreakdown(inputs.demoAppointments, range),
  };
}
