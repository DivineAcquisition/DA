/**
 * First-party attribution shared across *.divineacquisition.io.
 *
 * Pure functions only (no DOM, no Next imports), so the browser capture, the
 * calendar embed and the server-side submission handlers all use the same
 * parsing, merging and sanitizing rules, and they can be unit tested.
 *
 * What is kept:
 * - first touch: the first visit that carried a campaign, a click id or an
 *   outside referrer (written once);
 * - last touch: the most recent such visit;
 * - the ordered, deduplicated list of YouTube videos whose tracked links the
 *   visitor arrived from (utm_source=youtube, utm_content=<videoId>_<placement>),
 *   with the first and the latest video.
 *
 * No names, emails or other personal data are stored here.
 */

export const ATTRIBUTION_COOKIE = 'da_attr';
export const ATTRIBUTION_STORAGE_KEY = 'da_attr';
export const ATTRIBUTION_MAX_AGE_SECONDS = 60 * 60 * 24 * 180;
export const ATTRIBUTION_DOMAIN = '.divineacquisition.io';

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

export const CLICK_ID_KEYS = ['gclid', 'fbclid', 'li_fat_id', 'msclkid', 'ttclid'] as const;
export type ClickIdKey = (typeof CLICK_ID_KEYS)[number];

export type AttributionTouch = {
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
  /** Path the visit landed on, without the query string. */
  landing: string;
  /** Host of the referring site, never the full URL. */
  referrer: string;
  clickIds: Partial<Record<ClickIdKey, string>>;
  at: string;
};

export type AttributionState = {
  v: 1;
  first: AttributionTouch | null;
  last: AttributionTouch | null;
  /** Ordered, deduplicated YouTube video ids. */
  videos: string[];
  firstVideo: string | null;
  latestVideo: string | null;
};

export type VisitInput = {
  search: string;
  pathname: string;
  referrer: string;
  hostname: string;
  now?: string;
};

const MAX_VIDEOS = 20;
/** A YouTube video id is 11 characters of letters, digits, "-" and "_". */
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const VIDEO_PLACEMENTS = ['description', 'pinned_comment', 'pinned', 'comment', 'end_screen', 'card', 'community'];

export function emptyAttribution(): AttributionState {
  return { v: 1, first: null, last: null, videos: [], firstVideo: null, latestVideo: null };
}

function clip(value: unknown, max = 120): string {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f]/g, '').trim().slice(0, max) : '';
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

/**
 * The video id in a YouTube link's utm_content, e.g. "bdBuALn7y7s_description"
 * or "bdBuALn7y7s_pinned_comment". Generic values such as "yt_description" or
 * "channel_profile" are not video ids and return null.
 */
export function youtubeVideoIdFrom(source: string, content: string): string | null {
  if (source.trim().toLowerCase() !== 'youtube') return null;
  const value = content.trim();
  if (!value) return null;
  if (VIDEO_ID.test(value)) return value;
  for (const placement of VIDEO_PLACEMENTS) {
    const suffix = `_${placement}`;
    if (value.toLowerCase().endsWith(suffix)) {
      const id = value.slice(0, value.length - suffix.length);
      return VIDEO_ID.test(id) ? id : null;
    }
  }
  const head = value.split('_')[0] ?? '';
  return VIDEO_ID.test(head) && head !== value ? head : null;
}

/** The touch this page load represents, or null for an internal navigation with nothing new. */
export function touchFromVisit(visit: VisitInput): { touch: AttributionTouch | null; video: string | null; utm: UtmParams } {
  const params = new URLSearchParams(visit.search.startsWith('?') ? visit.search.slice(1) : visit.search);
  const utm: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = clip(params.get(key));
    if (value) utm[key] = value;
  }
  const clickIds: Partial<Record<ClickIdKey, string>> = {};
  for (const key of CLICK_ID_KEYS) {
    const value = clip(params.get(key), 200);
    if (value) clickIds[key] = value;
  }
  const ownHost = visit.hostname.replace(/^www\./, '').toLowerCase();
  const refHost = hostOf(visit.referrer);
  const external = refHost && refHost !== ownHost && !refHost.endsWith('.divineacquisition.io') && refHost !== 'divineacquisition.io' ? refHost : '';
  const hasUtm = Object.keys(utm).length > 0;
  const video = youtubeVideoIdFrom(utm.utm_source ?? '', utm.utm_content ?? '');
  if (!hasUtm && !external && Object.keys(clickIds).length === 0) return { touch: null, video: null, utm };
  return {
    touch: {
      source: utm.utm_source ?? '',
      medium: utm.utm_medium ?? '',
      campaign: utm.utm_campaign ?? '',
      content: utm.utm_content ?? '',
      term: utm.utm_term ?? '',
      landing: clip(visit.pathname, 200),
      referrer: clip(external),
      clickIds,
      at: visit.now ?? new Date().toISOString(),
    },
    video,
    utm,
  };
}

/** Adds this visit to the stored attribution. First touch is kept; last touch follows new campaigns. */
export function mergeVisit(stored: AttributionState | null, visit: VisitInput): AttributionState {
  const state: AttributionState = stored ? { ...stored, videos: [...stored.videos] } : emptyAttribution();
  const { touch, video } = touchFromVisit(visit);
  if (touch) {
    if (!state.first) state.first = touch;
    state.last = touch;
  } else if (!state.first) {
    // A direct first visit is still a first touch.
    const direct: AttributionTouch = {
      source: '',
      medium: '',
      campaign: '',
      content: '',
      term: '',
      landing: clip(visit.pathname, 200),
      referrer: '',
      clickIds: {},
      at: visit.now ?? new Date().toISOString(),
    };
    state.first = direct;
    if (!state.last) state.last = direct;
  }
  if (video) {
    if (!state.videos.includes(video)) state.videos = [...state.videos, video].slice(-MAX_VIDEOS);
    if (!state.firstVideo) state.firstVideo = video;
    state.latestVideo = video;
  }
  return state;
}

function sanitizeTouch(raw: unknown): AttributionTouch | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const clickIds: Partial<Record<ClickIdKey, string>> = {};
  if (r.clickIds && typeof r.clickIds === 'object' && !Array.isArray(r.clickIds)) {
    for (const key of CLICK_ID_KEYS) {
      const value = clip((r.clickIds as Record<string, unknown>)[key], 200);
      if (value) clickIds[key] = value;
    }
  }
  return {
    source: clip(r.source),
    medium: clip(r.medium),
    campaign: clip(r.campaign),
    content: clip(r.content),
    term: clip(r.term),
    landing: clip(r.landing, 200),
    referrer: clip(r.referrer),
    clickIds,
    at: clip(r.at, 40),
  };
}

/** Validates anything read from a cookie, storage or a request body. */
export function sanitizeAttributionState(raw: unknown): AttributionState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const videos = Array.isArray(r.videos)
    ? Array.from(new Set(r.videos.filter((v): v is string => typeof v === 'string' && VIDEO_ID.test(v)))).slice(-MAX_VIDEOS)
    : [];
  const firstVideo = typeof r.firstVideo === 'string' && VIDEO_ID.test(r.firstVideo) ? r.firstVideo : (videos[0] ?? null);
  const latestVideo = typeof r.latestVideo === 'string' && VIDEO_ID.test(r.latestVideo) ? r.latestVideo : null;
  const state: AttributionState = {
    v: 1,
    first: sanitizeTouch(r.first),
    last: sanitizeTouch(r.last),
    videos,
    firstVideo,
    latestVideo,
  };
  if (!state.first && !state.last && videos.length === 0) return null;
  return state;
}

/** Cookie values are URI-encoded JSON. */
export function encodeAttributionCookie(state: AttributionState): string {
  return encodeURIComponent(JSON.stringify(state));
}

export function decodeAttributionCookie(value: string | undefined | null): AttributionState | null {
  if (!value) return null;
  try {
    return sanitizeAttributionState(JSON.parse(decodeURIComponent(value)));
  } catch {
    try {
      return sanitizeAttributionState(JSON.parse(value));
    } catch {
      return null;
    }
  }
}

/** Reads the cookie from a document.cookie or Cookie header string. */
export function attributionFromCookieHeader(cookieHeader: string | undefined | null): AttributionState | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === ATTRIBUTION_COOKIE) return decodeAttributionCookie(rest.join('='));
  }
  return null;
}

/** Domain=.divineacquisition.io on our own hosts, host-only on localhost and previews. */
export function cookieDomainFor(hostname: string): string | null {
  const host = hostname.toLowerCase();
  return host === 'divineacquisition.io' || host.endsWith('.divineacquisition.io') ? ATTRIBUTION_DOMAIN : null;
}

function touchHasCampaign(touch: AttributionTouch | null): touch is AttributionTouch {
  return Boolean(touch && (touch.source || touch.medium || touch.campaign || touch.content || touch.term));
}

/**
 * The UTMs to hand to HighLevel: the page URL's own UTMs first, then the
 * stored last touch, then the first touch. utm_content keeps the video id, so
 * HighLevel's DA Video ID / channel rules can read it.
 */
export function attributionUtmParams(currentSearch: string, stored: AttributionState | null): UtmParams {
  const current = touchFromVisit({ search: currentSearch, pathname: '', referrer: '', hostname: '' }).utm;
  if (Object.keys(current).length > 0) return current;
  const pick = touchHasCampaign(stored?.last ?? null) ? stored!.last : touchHasCampaign(stored?.first ?? null) ? stored!.first : null;
  if (!pick) return {};
  const out: UtmParams = {};
  if (pick.source) out.utm_source = pick.source;
  if (pick.medium) out.utm_medium = pick.medium;
  if (pick.campaign) out.utm_campaign = pick.campaign;
  if (pick.content) out.utm_content = pick.content;
  if (pick.term) out.utm_term = pick.term;
  return out;
}

/** Adds the UTMs (and click ids) to a calendar or booking URL without dropping its own parameters. */
export function withAttributionParams(url: string, utm: UtmParams, clickIds?: Partial<Record<ClickIdKey, string>>): string {
  try {
    const target = new URL(url);
    for (const key of UTM_KEYS) {
      const value = utm[key];
      if (value) target.searchParams.set(key, value);
    }
    for (const key of ['gclid', 'fbclid'] as const) {
      const value = clickIds?.[key];
      if (value && !target.searchParams.has(key)) target.searchParams.set(key, value);
    }
    return target.toString();
  } catch {
    return url;
  }
}

function describeTouch(touch: AttributionTouch | null): string {
  if (!touch) return 'Unknown';
  const parts: string[] = [];
  if (touch.source) parts.push(`source ${touch.source}`);
  if (touch.medium) parts.push(`medium ${touch.medium}`);
  if (touch.campaign) parts.push(`campaign ${touch.campaign}`);
  if (touch.content) parts.push(`content ${touch.content}`);
  if (touch.term) parts.push(`term ${touch.term}`);
  if (touch.referrer) parts.push(`via ${touch.referrer}`);
  if (touch.landing) parts.push(`landed on ${touch.landing}`);
  if (touch.at) parts.push(`at ${touch.at}`);
  const ids = Object.keys(touch.clickIds);
  if (ids.length) parts.push(`click ids ${ids.join(', ')}`);
  return parts.length ? parts.join(', ') : 'Direct';
}

/** Rows for a HighLevel contact note or team alert, so the video journey reaches the CRM. */
export function attributionJourneyRows(state: AttributionState | null): Array<[string, string]> {
  if (!state) return [];
  const rows: Array<[string, string]> = [
    ['Attribution: first touch', describeTouch(state.first)],
    ['Attribution: last touch', describeTouch(state.last)],
  ];
  if (state.videos.length) {
    rows.push(['YouTube videos (in order)', state.videos.join(' > ')]);
    if (state.firstVideo) rows.push(['First YouTube video', state.firstVideo]);
    if (state.latestVideo) rows.push(['Latest YouTube video', state.latestVideo]);
  }
  return rows;
}
