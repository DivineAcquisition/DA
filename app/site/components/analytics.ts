'use client';

/*
 * First-party measurement for the company site (divineacquisition.io).
 *
 * This first-party module does not fire a Meta Pixel or Conversions API event.
 * Apollo visitor tracking is loaded separately by `ApolloTracker`. Events are
 * anonymous: a random per-tab session id, the page path, the event name, a few
 * non-identifying properties, and where the visit came from. Names, emails and
 * form answers are never sent through here.
 *
 * Visitors who send Global Privacy Control or Do Not Track are not measured.
 * Browser storage is a convenience: when it is blocked, attribution is simply
 * unknown and the site keeps working.
 */

export type SiteEvent =
  | 'page_view'
  | 'cta_click'
  | 'nav_open'
  | 'capability_view'
  | 'function_view'
  | 'architecture_layer_view'
  | 'challenge_toggle'
  | 'demo_run'
  | 'demo_pause'
  | 'demo_reset'
  | 'demo_step'
  | 'demo_approval'
  | 'demo_complete'
  | 'application_start'
  | 'application_step'
  | 'application_submit_attempt'
  | 'application_completed'
  | 'application_failed'
  | 'booking_view'
  | 'insight_open'
  | 'video_open';

export type Channel =
  | 'linkedin'
  | 'apollo'
  | 'x'
  | 'instagram'
  | 'facebook'
  | 'meta_ads'
  | 'youtube'
  | 'google_ads'
  | 'organic_search'
  | 'email'
  | 'referral'
  | 'direct';

export type Touch = {
  channel: Channel;
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
  /** Host of the referring site, never the full URL (it can carry personal data). */
  referrer: string;
  /** Path the visit landed on, without the query string. */
  landing: string;
  /** Which ad click ids were present. Only their presence, not the values. */
  clickIds: string[];
  at: string;
};

export type Attribution = { first: Touch | null; last: Touch | null };

const FIRST_KEY = 'da_site_first_touch';
const LAST_KEY = 'da_site_last_touch';
const SESSION_KEY = 'da_site_session';
const ENDPOINT = '/api/site/events';
const CLICK_IDS = ['fbclid', 'gclid', 'li_fat_id', 'ttclid', 'msclkid', 'twclid', 'igshid'] as const;
const SEARCH_HOSTS = ['google.', 'bing.com', 'duckduckgo.com', 'search.yahoo.', 'ecosia.org', 'search.brave.com', 'perplexity.ai'];

function storage(kind: 'local' | 'session'): Storage | null {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function read<T>(kind: 'local' | 'session', key: string): T | null {
  try {
    const raw = storage(kind)?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(kind: 'local' | 'session', key: string, value: unknown) {
  try {
    storage(kind)?.setItem(key, JSON.stringify(value));
  } catch {
    // Storage blocked or full: attribution is optional.
  }
}

/** True when the visitor asked not to be tracked. */
export function measurementDeclined(): boolean {
  if (typeof navigator === 'undefined') return true;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const windowDnt = (window as Window & { doNotTrack?: string }).doNotTrack;
  return nav.globalPrivacyControl === true || nav.doNotTrack === '1' || windowDnt === '1' || nav.msDoNotTrack === '1';
}

function clip(value: string | null | undefined, max = 120): string {
  return (value ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

/** Maps a visit to the channel it came from. Pure, so it can be tested. */
export function channelFor(input: {
  source: string;
  medium: string;
  referrerHost: string;
  clickIds: string[];
  ownHost?: string;
}): Channel {
  const source = input.source.toLowerCase();
  const medium = input.medium.toLowerCase();
  const ref = input.referrerHost;
  const paid = /(cpc|ppc|paid|ads?$|display|social_paid|paidsocial)/.test(medium);
  if (input.clickIds.includes('fbclid') && paid) return 'meta_ads';
  if (source.includes('apollo')) return 'apollo';
  if (source.includes('linkedin') || source === 'li' || ref.endsWith('linkedin.com') || ref === 'lnkd.in' || input.clickIds.includes('li_fat_id')) {
    return 'linkedin';
  }
  if (['facebook', 'fb', 'meta', 'ig', 'instagram'].some((name) => source.includes(name)) && paid) return 'meta_ads';
  if (source.includes('instagram') || source === 'ig' || ref.endsWith('instagram.com') || input.clickIds.includes('igshid')) return 'instagram';
  if (source.includes('facebook') || source === 'fb' || ref.endsWith('facebook.com') || ref === 'fb.me' || ref === 'l.facebook.com' || input.clickIds.includes('fbclid')) {
    return 'facebook';
  }
  if (source === 'x' || source.includes('twitter') || ref === 'x.com' || ref === 't.co' || ref.endsWith('twitter.com') || input.clickIds.includes('twclid')) return 'x';
  if (source.includes('youtube') || ref.endsWith('youtube.com') || ref === 'youtu.be') return 'youtube';
  if (input.clickIds.includes('gclid') || (source.includes('google') && paid)) return 'google_ads';
  if (medium === 'email' || source.includes('newsletter') || source.includes('email')) return 'email';
  if (medium === 'organic' || SEARCH_HOSTS.some((host) => ref.includes(host))) return 'organic_search';
  if (ref && ref !== input.ownHost) return 'referral';
  return 'direct';
}

function currentTouch(): Touch | null {
  const params = new URLSearchParams(window.location.search);
  const referrerHost = hostOf(document.referrer);
  const ownHost = window.location.hostname.replace(/^www\./, '').toLowerCase();
  const external = referrerHost && referrerHost !== ownHost ? referrerHost : '';
  const clickIds = CLICK_IDS.filter((id) => params.has(id));
  const source = clip(params.get('utm_source'));
  const medium = clip(params.get('utm_medium'));
  const campaign = clip(params.get('utm_campaign'));
  const content = clip(params.get('utm_content'));
  const term = clip(params.get('utm_term'));
  // An internal navigation brings nothing new: keep the touch we have.
  if (!source && !medium && !campaign && !external && clickIds.length === 0) return null;
  return {
    channel: channelFor({ source, medium, referrerHost: external, clickIds, ownHost }),
    source,
    medium,
    campaign,
    content,
    term,
    referrer: external,
    landing: clip(window.location.pathname, 200),
    clickIds,
    at: new Date().toISOString(),
  };
}

function directTouch(): Touch {
  return {
    channel: 'direct',
    source: '',
    medium: '',
    campaign: '',
    content: '',
    term: '',
    referrer: '',
    landing: clip(window.location.pathname, 200),
    clickIds: [],
    at: new Date().toISOString(),
  };
}

/** Records where this visit came from: first touch is kept, last touch follows new campaigns. */
export function captureAttribution(): Attribution {
  if (typeof window === 'undefined') return { first: null, last: null };
  const incoming = currentTouch();
  const first = read<Touch>('local', FIRST_KEY) ?? incoming ?? directTouch();
  const last = incoming ?? read<Touch>('local', LAST_KEY) ?? first;
  write('local', FIRST_KEY, first);
  write('local', LAST_KEY, last);
  return { first, last };
}

/** The attribution stored so far, for forms to send along with a submission. */
export function readAttribution(): Attribution {
  if (typeof window === 'undefined') return { first: null, last: null };
  return { first: read<Touch>('local', FIRST_KEY), last: read<Touch>('local', LAST_KEY) };
}

function sessionId(): string {
  const existing = read<string>('session', SESSION_KEY);
  if (existing) return existing;
  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  write('session', SESSION_KEY, id);
  return id;
}

type Props = Record<string, string | number | boolean | null | undefined>;

function cleanProps(props: Props | undefined): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!props) return out;
  for (const [key, value] of Object.entries(props).slice(0, 12)) {
    if (value === null || value === undefined) continue;
    out[key.slice(0, 40)] = typeof value === 'string' ? clip(value, 120) : value;
  }
  return out;
}

/**
 * Sends one anonymous event. Never throws and never blocks navigation.
 * Pass only non-identifying properties: ids of demos, capability keys, steps.
 */
export function track(name: SiteEvent, props?: Props): void {
  if (typeof window === 'undefined' || measurementDeclined()) return;
  try {
    const { last } = readAttribution();
    const body = JSON.stringify({
      session: sessionId(),
      name,
      path: clip(window.location.pathname, 200),
      props: cleanProps(props),
      channel: last?.channel ?? 'direct',
      campaign: last?.campaign ?? '',
    });
    const sent = typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }));
    if (!sent) {
      void fetch(ENDPOINT, { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => undefined);
    }
    const layer = (window as Window & { dataLayer?: unknown[] }).dataLayer;
    if (Array.isArray(layer)) layer.push({ event: `da_${name}`, ...cleanProps(props) });
  } catch {
    // Measurement must never break the page.
  }
}
