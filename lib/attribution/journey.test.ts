import { describe, expect, it } from 'vitest';

import { assessmentCalendarUrl, DA_ASSESSMENT_CALENDAR_DEFAULT_URL } from '@/lib/acq/assessment-calendar';

import {
  attributionFromCookieHeader,
  attributionJourneyRows,
  attributionUtmParams,
  cookieDomainFor,
  decodeAttributionCookie,
  encodeAttributionCookie,
  mergeVisit,
  withAttributionParams,
  youtubeVideoIdFrom,
} from './journey';

const visit = (search: string, extra: Partial<{ pathname: string; referrer: string; hostname: string; now: string }> = {}) => ({
  search,
  pathname: extra.pathname ?? '/',
  referrer: extra.referrer ?? '',
  hostname: extra.hostname ?? 'acq.divineacquisition.io',
  now: extra.now ?? '2026-12-22T20:00:00.000Z',
});

describe('youtube video ids', () => {
  it('reads the id from description and pinned-comment links', () => {
    expect(youtubeVideoIdFrom('youtube', 'bdBuALn7y7s_description')).toBe('bdBuALn7y7s');
    expect(youtubeVideoIdFrom('YouTube', 'T_xnC_iT4FU_pinned_comment')).toBe('T_xnC_iT4FU');
    expect(youtubeVideoIdFrom('youtube', 'Nl-wCXvlUn4')).toBe('Nl-wCXvlUn4');
  });
  it('ignores generic content and other sources', () => {
    expect(youtubeVideoIdFrom('youtube', 'yt_description')).toBeNull();
    expect(youtubeVideoIdFrom('youtube', 'channel_profile')).toBeNull();
    expect(youtubeVideoIdFrom('linkedin', 'bdBuALn7y7s_description')).toBeNull();
  });
});

describe('attribution journey', () => {
  it('keeps first touch, follows last touch, and builds an ordered deduplicated video list', () => {
    let s = mergeVisit(null, visit('?utm_source=youtube&utm_medium=organic_video&utm_campaign=da_assessment&utm_content=bdBuALn7y7s_description'));
    s = mergeVisit(s, visit('', { referrer: 'https://acq.divineacquisition.io/' }));
    s = mergeVisit(s, visit('?utm_source=youtube&utm_medium=organic_video&utm_campaign=da_assessment&utm_content=T_xnC_iT4FU_pinned_comment'));
    s = mergeVisit(s, visit('?utm_source=youtube&utm_medium=organic_video&utm_campaign=da_assessment&utm_content=bdBuALn7y7s_pinned_comment'));
    expect(s.first?.content).toBe('bdBuALn7y7s_description');
    expect(s.last?.content).toBe('bdBuALn7y7s_pinned_comment');
    expect(s.videos).toEqual(['bdBuALn7y7s', 'T_xnC_iT4FU']);
    expect(s.firstVideo).toBe('bdBuALn7y7s');
    expect(s.latestVideo).toBe('bdBuALn7y7s');
  });

  it('records a direct first visit without a campaign', () => {
    const s = mergeVisit(null, visit(''));
    expect(s.first?.source).toBe('');
    expect(s.videos).toEqual([]);
  });

  it('captures click ids and an outside referrer', () => {
    const s = mergeVisit(null, visit('?gclid=abc123', { referrer: 'https://www.google.com/' }));
    expect(s.first?.clickIds.gclid).toBe('abc123');
    expect(s.first?.referrer).toBe('google.com');
  });

  it('round-trips through the cookie', () => {
    const s = mergeVisit(null, visit('?utm_source=youtube&utm_content=bdBuALn7y7s_description'));
    const cookie = `other=1; da_attr=${encodeAttributionCookie(s)}; x=2`;
    expect(attributionFromCookieHeader(cookie)).toEqual(s);
    expect(decodeAttributionCookie('not json')).toBeNull();
  });

  it('shares the cookie across divineacquisition.io subdomains only', () => {
    expect(cookieDomainFor('acq.divineacquisition.io')).toBe('.divineacquisition.io');
    expect(cookieDomainFor('www.divineacquisition.io')).toBe('.divineacquisition.io');
    expect(cookieDomainFor('localhost')).toBeNull();
    expect(cookieDomainFor('da-git-feat.vercel.app')).toBeNull();
    expect(cookieDomainFor('notdivineacquisition.io')).toBeNull();
  });
});

describe('calendar UTM forwarding', () => {
  const stored = mergeVisit(
    mergeVisit(null, visit('?utm_source=youtube&utm_medium=organic_video&utm_campaign=da_assessment&utm_content=bdBuALn7y7s_description')),
    visit('?utm_source=linkedin&utm_medium=outbound_dm&utm_campaign=da_assessment&utm_content=dm_v1'),
  );

  it('prefers the page URL UTMs', () => {
    expect(attributionUtmParams('?utm_source=youtube&utm_content=T_xnC_iT4FU_description', stored)).toEqual({
      utm_source: 'youtube',
      utm_content: 'T_xnC_iT4FU_description',
    });
  });

  it('falls back to the stored last touch', () => {
    expect(attributionUtmParams('', stored)).toEqual({
      utm_source: 'linkedin',
      utm_medium: 'outbound_dm',
      utm_campaign: 'da_assessment',
      utm_content: 'dm_v1',
    });
  });

  it('adds UTMs to the calendar URL', () => {
    const url = withAttributionParams(DA_ASSESSMENT_CALENDAR_DEFAULT_URL, attributionUtmParams('', stored), { gclid: 'g1' });
    const parsed = new URL(url);
    expect(parsed.pathname).toBe('/widget/bookings/da-acquisition-assessment');
    expect(parsed.searchParams.get('utm_source')).toBe('linkedin');
    expect(parsed.searchParams.get('utm_content')).toBe('dm_v1');
    expect(parsed.searchParams.get('gclid')).toBe('g1');
  });

  it('writes journey rows for the CRM note', () => {
    const rows = attributionJourneyRows(stored);
    expect(rows.map(([label]) => label)).toContain('YouTube videos (in order)');
  });
});

describe('assessment calendar', () => {
  it('defaults to the DA Acquisition Assessment calendar and ignores other calendar env vars', () => {
    expect(assessmentCalendarUrl({})).toBe('https://link.msgsndr.divineacquisition.io/widget/bookings/da-acquisition-assessment');
    expect(
      assessmentCalendarUrl({
        SITE_DIAGNOSTIC_CALENDAR_URL: 'https://link.msgsndr.divineacquisition.io/widget/booking/v0e24e3kxYEGCTUkSP4A',
        SITE_AI_PROJECT_CALENDAR_URL: 'https://example.com/other',
      }),
    ).toBe(DA_ASSESSMENT_CALENDAR_DEFAULT_URL);
    expect(assessmentCalendarUrl({ ACQ_ASSESSMENT_CALENDAR_URL: 'https://link.msgsndr.divineacquisition.io/widget/bookings/other' })).toBe(
      'https://link.msgsndr.divineacquisition.io/widget/bookings/other',
    );
  });
});
