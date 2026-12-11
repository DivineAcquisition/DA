'use client';

import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';

import { DISCUSS_PREFILL_KEY } from '@/lib/site/project-application';

import { track } from '../analytics';

type Prefill = { firstName?: string; lastName?: string; fullName?: string; email?: string };

function readPrefill(): string | null {
  try {
    return window.sessionStorage.getItem(DISCUSS_PREFILL_KEY);
  } catch {
    return null;
  }
}

const subscribe = () => () => undefined;

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f]/g, '').trim().slice(0, max) : '';
}

/**
 * The GoHighLevel calendar, prefilled in the browser from what the visitor
 * just typed (sessionStorage), so names and emails never travel in our URLs
 * or reach our server logs. The iframe renders only once the browser has read
 * the prefill, so the calendar loads once.
 */
export function ProjectBookingCalendar({ calendarUrl }: { calendarUrl: string }) {
  const raw = useSyncExternalStore(subscribe, readPrefill, () => undefined);
  const tracked = useRef(false);

  const src = useMemo(() => {
    if (raw === undefined) return null;
    let prefill: Prefill = {};
    try {
      prefill = raw ? (JSON.parse(raw) as Prefill) : {};
    } catch {
      prefill = {};
    }
    try {
      const url = new URL(calendarUrl);
      const firstName = clean(prefill.firstName, 80);
      const lastName = clean(prefill.lastName, 80);
      const fullName = clean(prefill.fullName, 160) || [firstName, lastName].filter(Boolean).join(' ');
      const email = clean(prefill.email, 200);
      if (firstName) url.searchParams.set('first_name', firstName);
      if (lastName) url.searchParams.set('last_name', lastName);
      if (fullName) url.searchParams.set('full_name', fullName);
      if (email) url.searchParams.set('email', email);
      return url.toString();
    } catch {
      return calendarUrl;
    }
  }, [raw, calendarUrl]);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    track('booking_view');
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#9a88fc]/20 bg-black p-1.5 sm:p-2">
      {src ? (
        <iframe
          id="da-project-calendar"
          src={src}
          title="Choose a time to discuss your project"
          className="h-[760px] w-full rounded-[1.25rem] border-0 bg-black"
        />
      ) : (
        <div className="flex h-[760px] items-center justify-center rounded-[1.25rem] bg-black text-sm text-white/45" role="status">
          Loading the calendar…
        </div>
      )}
    </div>
  );
}
