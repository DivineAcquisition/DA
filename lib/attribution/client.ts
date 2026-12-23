'use client';

import {
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_MAX_AGE_SECONDS,
  ATTRIBUTION_STORAGE_KEY,
  attributionFromCookieHeader,
  cookieDomainFor,
  decodeAttributionCookie,
  encodeAttributionCookie,
  mergeVisit,
  sanitizeAttributionState,
  type AttributionState,
} from '@/lib/attribution/journey';

/*
 * Browser side of the shared attribution. The cookie is the source of truth
 * because it is shared across *.divineacquisition.io; localStorage is a
 * same-host backup for browsers that drop the cookie. Nothing here throws.
 */

function readBackup(): AttributionState | null {
  try {
    const raw = window.localStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    return raw ? sanitizeAttributionState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function readStoredAttribution(): AttributionState | null {
  if (typeof document === 'undefined') return null;
  try {
    return attributionFromCookieHeader(document.cookie) ?? readBackup();
  } catch {
    return readBackup();
  }
}

function persist(state: AttributionState) {
  try {
    const domain = cookieDomainFor(window.location.hostname);
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie =
      `${ATTRIBUTION_COOKIE}=${encodeAttributionCookie(state)}; Path=/; Max-Age=${ATTRIBUTION_MAX_AGE_SECONDS}; SameSite=Lax` +
      (domain ? `; Domain=${domain}` : '') +
      secure;
  } catch {
    // Cookies blocked: the backup below still helps on this host.
  }
  try {
    window.localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked: attribution is optional.
  }
}

/** Records this page load and returns the updated attribution. */
export function captureAttributionVisit(): AttributionState | null {
  if (typeof window === 'undefined') return null;
  try {
    const next = mergeVisit(readStoredAttribution(), {
      search: window.location.search,
      pathname: window.location.pathname,
      referrer: document.referrer,
      hostname: window.location.hostname,
    });
    persist(next);
    return next;
  } catch {
    return null;
  }
}

export { decodeAttributionCookie };
