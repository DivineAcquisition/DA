import type { Metadata } from 'next';
import Script from 'next/script';

import { ACQ_CALENDAR_EMBED_SCRIPT } from '@/lib/acq/config';
import { CONTACT_EMAIL } from '@/lib/site/content';
import { projectCalendarUrl } from '@/lib/site/project-application';

import { FormShell } from '../../components/form-shell';
import { ProjectBookingCalendar } from '../../components/project/booking-calendar';
import { ReceivedContent } from '../../components/project/received-content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Choose a Time | Divine Acquisition™' },
  robots: { index: false, follow: false },
};

export default function DiscussBookPage() {
  const calendarUrl = projectCalendarUrl();
  if (!calendarUrl) {
    return (
      <FormShell>
        <ReceivedContent />
      </FormShell>
    );
  }

  return (
    <FormShell>
      <div className="mx-auto max-w-4xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#52d6a4]/30 bg-[#52d6a4]/10 px-4 py-1.5 text-sm text-[#a7f3d0]">
          Application received
        </p>
        <h1 className="da-display da-gradient-text mt-6 text-[1.75rem] leading-[1.05] font-semibold text-balance sm:text-[2.5rem]">
          Choose a time for your discovery call
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-[#aaa4c4] sm:text-base">
          A 30-minute conversation to understand your organization, the opportunity, and whether a custom implementation
          is the right path.
        </p>
      </div>

      <div className="relative mx-auto mt-10 max-w-4xl">
        <div aria-hidden className="absolute inset-x-6 -bottom-6 top-8 rounded-[2rem] bg-[#5a23fc]/30 blur-3xl" />
        <ProjectBookingCalendar calendarUrl={calendarUrl} />
        <Script src={ACQ_CALENDAR_EMBED_SCRIPT} strategy="afterInteractive" />
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-[#b9b3d2]">
        If the calendar doesn’t load, write to{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#c3b6fe] underline underline-offset-4">
          {CONTACT_EMAIL}
        </a>{' '}
        and we’ll arrange a time by email.
      </p>
    </FormShell>
  );
}
