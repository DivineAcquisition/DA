'use client';

import Script from 'next/script';
import { useSyncExternalStore } from 'react';

import { readStoredAttribution } from '@/lib/attribution/client';
import {
  attributionUtmParams,
  withAttributionParams,
  type ClickIdKey,
} from '@/lib/attribution/journey';
import { DA_ASSESSMENT_CALENDAR_IFRAME_ID, GHL_FORM_EMBED_SCRIPT } from '@/lib/acq/assessment-calendar';

/*
 * The HighLevel Assessment calendar, embedded on the landing page.
 *
 * The iframe src carries the visitor's UTMs (utm_source, utm_medium,
 * utm_campaign, utm_content, utm_term), taken from the page URL or, when the
 * visitor arrived earlier or on another *.divineacquisition.io page, from the
 * shared da_attr cookie. HighLevel copies URL parameters into its booking form,
 * so the booking fills the contact's native UTM fields and DA01 can stamp the
 * channel. The server renders the plain calendar URL; the browser adds the
 * UTMs before the iframe is shown, so the calendar loads once.
 */

const subscribe = () => () => undefined;

function clientSrc(calendarUrl: string): string {
  const stored = readStoredAttribution();
  const utm = attributionUtmParams(window.location.search, stored);
  const clickIds: Partial<Record<ClickIdKey, string>> = {
    ...(stored?.first?.clickIds ?? {}),
    ...(stored?.last?.clickIds ?? {}),
  };
  const params = new URLSearchParams(window.location.search);
  for (const key of ['gclid', 'fbclid'] as const) {
    const value = params.get(key);
    if (value) clickIds[key] = value.slice(0, 200);
  }
  return withAttributionParams(calendarUrl, utm, clickIds);
}

export function useAttributedCalendarUrl(calendarUrl: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => clientSrc(calendarUrl),
    () => null,
  );
}

export function AssessmentCalendarEmbed({ calendarUrl, title }: { calendarUrl: string; title: string }) {
  const src = useAttributedCalendarUrl(calendarUrl);

  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute inset-x-6 -bottom-6 top-8 rounded-[2rem] bg-[#5a23fc]/30 blur-3xl"
      />
      <div className="relative overflow-hidden rounded-3xl border border-[#9a88fc]/20 bg-black p-1.5 sm:p-2">
        {src ? (
          // The widget paints a white strip along its own top edge; the wrapper clips it.
          <div className="overflow-hidden rounded-[1.25rem] bg-black">
            <iframe
              id={DA_ASSESSMENT_CALENDAR_IFRAME_ID}
              src={src}
              title={title}
              allow="payment"
              scrolling="no"
              className="-mt-[18px] block h-[820px] w-full border-0 bg-black sm:h-[760px]"
            />
          </div>
        ) : (
          <div
            className="flex h-[820px] items-center justify-center rounded-[1.25rem] bg-black text-sm text-white/45 sm:h-[760px]"
            role="status"
          >
            Loading the calendar…
          </div>
        )}
        <Script src={GHL_FORM_EMBED_SCRIPT} strategy="afterInteractive" />
      </div>
    </div>
  );
}

/** Direct booking link that carries the same UTMs, for when an iframe is blocked. */
export function AssessmentCalendarLink({ calendarUrl, className }: { calendarUrl: string; className?: string }) {
  const src = useAttributedCalendarUrl(calendarUrl);
  return (
    <a
      href={src ?? calendarUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-cta="assessment_calendar_direct"
      data-placement="book"
      className={className}
    >
      open the booking calendar in a new tab
    </a>
  );
}
