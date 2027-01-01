import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  appointmentOutcome,
  assembleDashboard,
  contactChannel,
  contactVideoId,
  reachedProposal,
} from './assemble';
import { journeyVideosFromNotes } from './ghl-read';
import { illustrativeInputs } from './illustrative';
import { inRange, resolveRange } from './range';
import type { RawContact, RawInputs, RawOpportunity } from './types';

const NOW = '2026-12-30T12:00:00.000Z';
const NOW_MS = Date.parse(NOW);

const STAGES = [
  { id: 's0', name: 'Qualified', position: 0 },
  { id: 's1', name: 'Assessed', position: 1 },
  { id: 's2', name: 'Demo booked', position: 2 },
  { id: 's3', name: 'Scope reviewed', position: 3 },
  { id: 's4', name: 'Proposal sent', position: 4 },
  { id: 's5', name: 'Decision', position: 5 },
];

function contact(overrides: Partial<RawContact> & { id: string }): RawContact {
  return {
    name: '',
    email: '',
    createdAt: '2026-12-25T10:00:00.000Z',
    tags: [],
    utmSource: '',
    utmMedium: '',
    fields: {},
    journeyVideos: [],
    ...overrides,
  };
}

function opportunity(overrides: Partial<RawOpportunity> & { id: string; contactId: string }): RawOpportunity {
  return {
    name: 'Deal',
    status: 'open',
    pipelineStageId: 's0',
    createdAt: '2026-12-20T10:00:00.000Z',
    movedAt: '2026-12-26T10:00:00.000Z',
    proposalValue: null,
    signedValue: null,
    collectedCash: null,
    lossReason: '',
    acquisitionProblem: '',
    ...overrides,
  };
}

function inputs(overrides: Partial<RawInputs>): RawInputs {
  return {
    stages: STAGES,
    opportunities: [],
    assessmentAppointments: [],
    demoAppointments: [],
    contacts: [],
    formSubmissions: [],
    videos: [],
    now: NOW,
    ...overrides,
  };
}

describe('resolveRange', () => {
  it('defaults to the last 30 days', () => {
    const range = resolveRange({}, NOW_MS);
    expect(range.preset).toBe('30d');
    expect(Date.parse(range.to) - Date.parse(range.from)).toBe(30 * 24 * 60 * 60 * 1000);
  });

  it('accepts a custom range in whole UTC days and rejects nonsense', () => {
    const range = resolveRange({ range: 'custom', from: '2026-12-01', to: '2026-12-10' }, NOW_MS);
    expect(range.from).toBe('2026-12-01T00:00:00.000Z');
    expect(range.to).toBe('2026-12-10T23:59:59.999Z');
    expect(inRange('2026-12-10T22:00:00.000Z', range)).toBe(true);
    expect(inRange('2026-12-11T00:00:00.000Z', range)).toBe(false);
    expect(resolveRange({ range: 'custom', from: 'soon', to: 'later' }, NOW_MS).preset).toBe('30d');
    expect(resolveRange({ range: 'custom', from: '2026-12-10', to: '2026-12-01' }, NOW_MS).preset).toBe('30d');
  });
});

describe('appointmentOutcome', () => {
  it('folds HighLevel statuses', () => {
    expect(appointmentOutcome('showed')).toBe('showed');
    expect(appointmentOutcome('no_show')).toBe('noshow');
    expect(appointmentOutcome('No-Show')).toBe('noshow');
    expect(appointmentOutcome('cancelled')).toBe('cancelled');
    expect(appointmentOutcome('canceled')).toBe('cancelled');
    expect(appointmentOutcome('confirmed')).toBe('confirmed');
    expect(appointmentOutcome('new')).toBe('booked');
  });
});

describe('attribution', () => {
  it('prefers the stamped channel, then video evidence, then UTMs', () => {
    expect(contactChannel(contact({ id: 'a', fields: { latestChannel: 'YouTube' } }))).toBe('YouTube');
    expect(contactChannel(contact({ id: 'b', fields: { videoId: 'AAAAAAAAAAA' } }))).toBe('YouTube');
    expect(contactChannel(contact({ id: 'c', utmSource: 'linkedin' }))).toBe('linkedin');
    expect(contactChannel(contact({ id: 'd', tags: ['da:src:referral'] }))).toBe('referral');
    expect(contactChannel(contact({ id: 'e' }))).toBe('Direct / unknown');
  });

  it('credits the video field first, else the latest journey video', () => {
    expect(contactVideoId(contact({ id: 'a', fields: { videoId: 'AAAAAAAAAAA' } }))).toBe('AAAAAAAAAAA');
    expect(contactVideoId(contact({ id: 'b', journeyVideos: ['AAAAAAAAAAA', 'BBBBBBBBBBB'] }))).toBe('BBBBBBBBBBB');
    expect(contactVideoId(contact({ id: 'c' }))).toBeNull();
  });
});

describe('journeyVideosFromNotes', () => {
  it('reads the ordered journey line the forms write', () => {
    const note = 'Attribution: first touch: source youtube\nYouTube videos (in order): bdBuALn7y7s > Zz9_AbCdEfG\nFirst YouTube video: bdBuALn7y7s';
    expect(journeyVideosFromNotes([note])).toEqual(['bdBuALn7y7s', 'Zz9_AbCdEfG']);
    expect(journeyVideosFromNotes(['no journey here'])).toEqual([]);
    expect(journeyVideosFromNotes(['YouTube videos (in order): not-an-id'])).toEqual([]);
  });
});

describe('reachedProposal', () => {
  it('counts stage, proposal value, or a win — and nothing earlier', () => {
    expect(reachedProposal(opportunity({ id: 'o1', contactId: 'c', pipelineStageId: 's4' }), STAGES)).toBe(true);
    expect(reachedProposal(opportunity({ id: 'o2', contactId: 'c', pipelineStageId: 's5' }), STAGES)).toBe(true);
    expect(reachedProposal(opportunity({ id: 'o3', contactId: 'c', proposalValue: 9000 }), STAGES)).toBe(true);
    expect(reachedProposal(opportunity({ id: 'o4', contactId: 'c', status: 'won' }), STAGES)).toBe(true);
    expect(reachedProposal(opportunity({ id: 'o5', contactId: 'c', pipelineStageId: 's2' }), STAGES)).toBe(false);
  });
});

describe('assembleDashboard', () => {
  const range = resolveRange({ range: '30d' }, NOW_MS);

  it('computes KPIs from confirmed values only', () => {
    const data = assembleDashboard(
      inputs({
        contacts: [
          contact({ id: 'c1', createdAt: '2026-12-20T10:00:00.000Z', fields: { videoId: 'AAAAAAAAAAA' } }),
          contact({ id: 'c2', createdAt: '2026-10-01T10:00:00.000Z' }),
        ],
        opportunities: [
          opportunity({
            id: 'o1',
            contactId: 'c1',
            status: 'won',
            pipelineStageId: 's5',
            movedAt: '2026-12-28T10:00:00.000Z',
            proposalValue: 20000,
            signedValue: 18000,
            collectedCash: 9000,
          }),
          opportunity({
            id: 'o2',
            contactId: 'c2',
            status: 'lost',
            pipelineStageId: 's5',
            movedAt: '2026-12-27T10:00:00.000Z',
            lossReason: 'Budget',
          }),
        ],
        assessmentAppointments: [
          {
            id: 'a1',
            calendarId: 'cal',
            contactId: 'c1',
            title: '',
            status: 'showed',
            startTime: '2026-12-22T15:00:00.000Z',
            bookedAt: '2026-12-21T15:00:00.000Z',
          },
          {
            id: 'a2',
            calendarId: 'cal',
            contactId: 'c2',
            title: '',
            status: 'noshow',
            startTime: '2026-12-23T15:00:00.000Z',
            bookedAt: '2026-12-21T16:00:00.000Z',
          },
          {
            id: 'a3',
            calendarId: 'cal',
            contactId: 'c2',
            title: '',
            status: 'cancelled',
            startTime: '2026-12-24T15:00:00.000Z',
            bookedAt: '2026-12-21T17:00:00.000Z',
          },
        ],
        formSubmissions: ['2026-12-21T10:00:00.000Z', '2026-09-01T10:00:00.000Z'],
      }),
      range,
    );

    expect(data.kpis.newLeads).toBe(1);
    expect(data.kpis.assessmentsBooked).toBe(2); // cancelled excluded
    expect(data.kpis.showRate).toBe(0.5);
    expect(data.kpis.proposalsSent).toBe(2); // the win and the lost-at-decision deal
    expect(data.kpis.wonDeals).toBe(1);
    expect(data.kpis.wonRevenue).toBe(18000); // DA Signed Value, not proposal value
    expect(data.kpis.cashCollected).toBe(9000);
    expect(data.kpis.formSubmissions).toBe(1);
    expect(data.assessmentStatuses.cancelled).toBe(1);
    expect(data.lossReasons).toEqual([{ reason: 'Budget', count: 1 }]);

    const funnelByLabel = Object.fromEntries(data.funnel.map((step) => [step.label, step]));
    expect(funnelByLabel['Won'].count).toBe(1);
    expect(data.funnel[0].fromPrevious).toBeNull();

    const youtube = data.channels.find((row) => row.channel === 'YouTube');
    expect(youtube?.leads).toBe(1);
    expect(youtube?.revenue).toBe(18000);
    const video = data.videos.find((row) => row.videoId === 'AAAAAAAAAAA');
    expect(video?.won).toBe(1);
  });

  it('never reads a deal value that was not confirmed', () => {
    const data = assembleDashboard(
      inputs({
        opportunities: [
          opportunity({
            id: 'o1',
            contactId: 'c1',
            status: 'won',
            movedAt: '2026-12-28T10:00:00.000Z',
            proposalValue: 50000,
            signedValue: null,
            collectedCash: null,
          }),
        ],
      }),
      range,
    );
    expect(data.kpis.wonDeals).toBe(1);
    expect(data.kpis.wonRevenue).toBe(0);
    expect(data.kpis.cashCollected).toBe(0);
  });

  it('lists upcoming calls and keeps stage order for pipeline value', () => {
    const data = assembleDashboard(
      inputs({
        contacts: [contact({ id: 'c1', name: 'Lead One' })],
        assessmentAppointments: [
          {
            id: 'a1',
            calendarId: 'cal',
            contactId: 'c1',
            title: '',
            status: 'confirmed',
            startTime: '2027-01-02T15:00:00.000Z',
            bookedAt: '2026-12-29T15:00:00.000Z',
          },
        ],
        opportunities: [
          opportunity({ id: 'o1', contactId: 'c1', pipelineStageId: 's4', proposalValue: 12000 }),
        ],
      }),
      range,
    );
    expect(data.upcoming).toHaveLength(1);
    expect(data.upcoming[0]).toMatchObject({ contactName: 'Lead One', calendar: 'assessment', status: 'confirmed' });
    expect(data.stageValues.map((row) => row.stage)).toEqual(STAGES.map((stage) => stage.name));
    expect(data.stageValues[4]).toMatchObject({ stage: 'Proposal sent', open: 1, proposalValue: 12000 });
  });

  it('builds the journey view from converting contacts', () => {
    const data = assembleDashboard(
      inputs({
        contacts: [
          contact({ id: 'c1', name: 'Watcher', journeyVideos: ['AAAAAAAAAAA', 'BBBBBBBBBBB'] }),
          contact({ id: 'c2', name: 'No trail' }),
          contact({ id: 'c3', name: 'Never converted', journeyVideos: ['AAAAAAAAAAA'] }),
        ],
        demoAppointments: [
          {
            id: 'd1',
            calendarId: 'demo',
            contactId: 'c1',
            title: '',
            status: 'confirmed',
            startTime: '2027-01-03T15:00:00.000Z',
            bookedAt: '2026-12-29T12:00:00.000Z',
          },
        ],
        videos: [
          { videoId: 'AAAAAAAAAAA', title: 'First video', publishedAt: '', views: 100, likes: null, comments: null },
        ],
      }),
      range,
    );
    expect(data.journeys).toHaveLength(1);
    expect(data.journeys[0].outcome).toBe('Demo booked');
    expect(data.journeys[0].videos.map((video) => video.title)).toEqual(['First video', 'BBBBBBBBBBB']);
  });

  it('renders the illustrative example without gaps', () => {
    const data = assembleDashboard(illustrativeInputs(NOW), resolveRange({ range: '90d' }, NOW_MS));
    expect(data.kpis.newLeads).toBeGreaterThan(0);
    expect(data.kpis.wonRevenue).toBeGreaterThan(0);
    expect(data.funnel[0].count).toBeGreaterThan(0);
    expect(data.channels.length).toBeGreaterThan(1);
    expect(data.videos.some((row) => row.leads > 0)).toBe(true);
    expect(data.journeys.length).toBeGreaterThan(0);
    expect(data.upcoming.length).toBeGreaterThan(0);
  });
});
