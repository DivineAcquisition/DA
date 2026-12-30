import type { RawAppointment, RawContact, RawInputs, RawOpportunity, VideoStats } from './types';
import { DASH_ASSESSMENT_CALENDAR_ID, DASH_DEMO_CALENDAR_ID } from './config';

/**
 * Illustrative example for deploys without a HighLevel credential (the same
 * convention as the landing page's "Illustrative example" demonstrations).
 * The page shows a banner naming it, so these figures are never mistaken for
 * live numbers. Everything is generated relative to "now" so every date range
 * has something to show.
 */

const STAGES = ['Qualified', 'Assessed', 'Demo booked', 'Scope reviewed', 'Proposal sent', 'Decision'];

const VIDEOS: Array<[string, string, number]> = [
  ['iLLus0vid01', 'Ask before you buy AI', 1840],
  ['iLLus0vid02', 'The estimate follow-up system', 1210],
  ['iLLus0vid03', 'Boring wins: AI for home services', 960],
  ['iLLus0vid04', 'What an AI assessment covers', 540],
  ['iLLus0vid05', 'Revenue leaks your CRM hides', 410],
];

type Seed = {
  name: string;
  daysAgo: number;
  channel: string;
  videoTrail: string[];
  /** How far they got: lead | booked | showed | noshow | demo | proposal | won | lost. */
  reached: string;
  proposal?: number;
  signed?: number;
  collected?: number;
  lossReason?: string;
};

const SEEDS: Seed[] = [
  { name: 'R. Calloway (Calloway Roofing)', daysAgo: 2, channel: 'YouTube', videoTrail: ['iLLus0vid01'], reached: 'lead' },
  { name: 'T. Ibarra (Ibarra & Sons HVAC)', daysAgo: 3, channel: 'YouTube', videoTrail: ['iLLus0vid03', 'iLLus0vid01'], reached: 'booked' },
  { name: 'M. Okafor (Brightline Dental)', daysAgo: 5, channel: 'LinkedIn', videoTrail: [], reached: 'booked' },
  { name: 'S. Whitfield (Whitfield Legal)', daysAgo: 8, channel: 'YouTube', videoTrail: ['iLLus0vid02'], reached: 'showed' },
  { name: 'D. Marsh (Marsh Exteriors)', daysAgo: 9, channel: 'Direct / unknown', videoTrail: [], reached: 'noshow' },
  { name: 'L. Nguyen (Lotus Med Spa)', daysAgo: 12, channel: 'YouTube', videoTrail: ['iLLus0vid01', 'iLLus0vid04'], reached: 'demo' },
  { name: 'P. Drummond (Drummond Builders)', daysAgo: 16, channel: 'YouTube', videoTrail: ['iLLus0vid02', 'iLLus0vid05'], reached: 'proposal', proposal: 18_000 },
  { name: 'A. Castellanos (Vista Property Group)', daysAgo: 21, channel: 'Referral', videoTrail: [], reached: 'proposal', proposal: 24_000 },
  { name: 'K. Reyes (Reyes Plumbing Co)', daysAgo: 28, channel: 'YouTube', videoTrail: ['iLLus0vid03'], reached: 'won', proposal: 15_000, signed: 15_000, collected: 7_500 },
  { name: 'J. Halvorsen (North Peak Cleaning)', daysAgo: 41, channel: 'YouTube', videoTrail: ['iLLus0vid01', 'iLLus0vid02', 'iLLus0vid04'], reached: 'won', proposal: 21_000, signed: 19_500, collected: 19_500 },
  { name: 'B. Santoro (Santoro Auto Group)', daysAgo: 47, channel: 'LinkedIn', videoTrail: [], reached: 'lost', proposal: 12_000, lossReason: 'Budget this quarter' },
  { name: 'E. Fontaine (Fontaine Wellness)', daysAgo: 55, channel: 'YouTube', videoTrail: ['iLLus0vid05'], reached: 'lost', proposal: 9_000, lossReason: 'Chose to build in-house' },
  { name: 'G. Patel (Summit Ortho Clinic)', daysAgo: 62, channel: 'YouTube', videoTrail: ['iLLus0vid04'], reached: 'showed' },
  { name: 'C. Braddock (Braddock Electric)', daysAgo: 74, channel: 'Direct / unknown', videoTrail: [], reached: 'lead' },
  { name: 'N. Silva (Silva Landscaping)', daysAgo: 81, channel: 'YouTube', videoTrail: ['iLLus0vid03', 'iLLus0vid02'], reached: 'won', proposal: 11_000, signed: 11_000, collected: 5_500 },
];

const DAY_MS = 24 * 60 * 60 * 1000;

export function illustrativeInputs(nowIso: string): RawInputs {
  const nowMs = Date.parse(nowIso);
  const at = (daysAgo: number, hourOffset = 0) => new Date(nowMs - daysAgo * DAY_MS + hourOffset * 60 * 60 * 1000).toISOString();

  const stages = STAGES.map((name, index) => ({ id: `stage-${index}`, name, position: index }));
  const stageId = (name: string) => `stage-${STAGES.indexOf(name)}`;

  const contacts: RawContact[] = [];
  const assessment: RawAppointment[] = [];
  const demo: RawAppointment[] = [];
  const opportunities: RawOpportunity[] = [];
  const formSubmissions: string[] = [];

  SEEDS.forEach((seed, index) => {
    const id = `contact-${index}`;
    const latestVideo = seed.videoTrail[seed.videoTrail.length - 1];
    contacts.push({
      id,
      name: seed.name,
      email: '',
      createdAt: at(seed.daysAgo),
      tags: ['da:lead'],
      utmSource: seed.channel === 'YouTube' ? 'youtube' : '',
      utmMedium: seed.channel === 'YouTube' ? 'video' : '',
      fields: {
        latestChannel: seed.channel,
        ...(latestVideo ? { videoId: latestVideo } : {}),
      },
      journeyVideos: seed.videoTrail,
    });

    const past = ['booked', 'showed', 'noshow', 'demo', 'proposal', 'won', 'lost'];
    if (past.includes(seed.reached)) {
      formSubmissions.push(at(seed.daysAgo));
      const held = !['booked'].includes(seed.reached);
      assessment.push({
        id: `assessment-${index}`,
        calendarId: DASH_ASSESSMENT_CALENDAR_ID,
        contactId: id,
        title: `Free AI Assessment - ${seed.name}`,
        status: seed.reached === 'noshow' ? 'noshow' : held ? 'showed' : 'confirmed',
        startTime: held || seed.reached === 'noshow' ? at(seed.daysAgo - 1) : at(-2, 3),
        bookedAt: at(seed.daysAgo),
      });
    }
    if (['demo', 'proposal', 'won', 'lost'].includes(seed.reached)) {
      demo.push({
        id: `demo-${index}`,
        calendarId: DASH_DEMO_CALENDAR_ID,
        contactId: id,
        title: `Solution Demo - ${seed.name}`,
        status: seed.reached === 'demo' ? 'confirmed' : 'showed',
        startTime: seed.reached === 'demo' ? at(-4, 2) : at(seed.daysAgo - 4),
        bookedAt: at(seed.daysAgo - 2),
      });
    }

    const stageFor =
      seed.reached === 'won' || seed.reached === 'lost'
        ? 'Decision'
        : seed.reached === 'proposal'
          ? 'Proposal sent'
          : seed.reached === 'demo'
            ? 'Demo booked'
            : seed.reached === 'showed'
              ? 'Assessed'
              : 'Qualified';
    if (!['lead'].includes(seed.reached)) {
      opportunities.push({
        id: `opportunity-${index}`,
        name: seed.name,
        contactId: id,
        status: seed.reached === 'won' ? 'won' : seed.reached === 'lost' ? 'lost' : 'open',
        pipelineStageId: stageId(stageFor),
        createdAt: at(seed.daysAgo),
        movedAt: at(Math.max(seed.daysAgo - 6, 0)),
        proposalValue: seed.proposal ?? null,
        signedValue: seed.signed ?? null,
        collectedCash: seed.collected ?? null,
        lossReason: seed.lossReason ?? '',
        acquisitionProblem: '',
      });
    }
  });

  const videos: VideoStats[] = VIDEOS.map(([videoId, title, views], index) => ({
    videoId,
    title,
    publishedAt: at(120 - index * 14),
    views,
    likes: Math.round(views / 22),
    comments: Math.round(views / 90),
  }));

  return {
    stages,
    opportunities,
    assessmentAppointments: assessment,
    demoAppointments: demo,
    contacts,
    formSubmissions,
    videos,
    now: nowIso,
  };
}
