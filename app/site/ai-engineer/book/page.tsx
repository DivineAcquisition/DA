import type { Metadata } from 'next';
import Script from 'next/script';

import { ACQ_CALENDAR_EMBED_SCRIPT } from '@/lib/acq/config';
import { discoveryCalendarSrc } from '@/lib/site/ai-discovery';
import { CONTACT_EMAIL } from '@/lib/site/content';

import { FormShell } from '../../components/form-shell';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Book Your AI Solution Discovery Call | Divine Acquisition™' },
  robots: { index: false, follow: false },
};

type Search = {
  first_name?: string | string[];
  last_name?: string | string[];
  email?: string | string[];
  phone?: string | string[];
};

function one(value: string | string[] | undefined, max: number): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return '';
  return raw.replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);
}

export default async function AiEngineerBookPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const firstName = one(params.first_name, 80);
  const lastName = one(params.last_name, 80);
  const email = one(params.email, 200);
  const phone = one(params.phone, 40);
  const calendar = discoveryCalendarSrc({ firstName, lastName, email, phone });

  return (
    <FormShell>
      <div className="mx-auto max-w-4xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#52d6a4]/30 bg-[#52d6a4]/10 px-4 py-1.5 text-sm text-[#a7f3d0]">
          Application received
        </p>
        <h1 className="da-display da-gradient-text mt-6 text-[1.75rem] leading-[1.05] font-semibold text-balance sm:text-[2.5rem]">
          Pick a time for your AI Solution Discovery Call
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-[#aaa4c4] sm:text-base">
          Choose a time for a 30-minute call. We’ll talk through your goals, what you have today, and whether a custom
          AI build is a fit.
        </p>
      </div>

      <div className="relative mx-auto mt-10 max-w-4xl">
        <div aria-hidden className="absolute inset-x-6 -bottom-6 top-8 rounded-[2rem] bg-[#5a23fc]/30 blur-3xl" />
        <div className="relative overflow-hidden rounded-3xl border border-[#9a88fc]/20 bg-black p-1.5 sm:p-2">
          <iframe
            id="ai-discovery-calendar"
            src={calendar}
            title="Book your AI Solution Discovery call"
            className="h-[760px] w-full rounded-[1.25rem] border-0 bg-black"
          />
        </div>
        <Script src={ACQ_CALENDAR_EMBED_SCRIPT} strategy="afterInteractive" />
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-white/45">
        If the calendar doesn’t load, write to{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#c3b6fe] underline underline-offset-4">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </FormShell>
  );
}
