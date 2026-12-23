import { BlurFade } from '@/components/ui/blur-fade';
import {
  ACQ_ASSESSMENT_BOOK,
  ACQ_ASSESSMENT_BOOK_ANCHOR,
  ACQ_ASSESSMENT_CTA,
  ACQ_ASSESSMENT_HERO,
  ACQ_ASSESSMENT_META,
  ACQ_ASSESSMENT_WHAT,
} from '@/lib/acq/assessment-landing';
import { CONTACT_EMAIL, PRIVACY_URL, SITE } from '@/lib/site/content';

import { ButtonLink, Eyebrow, Section, SectionHeading, shell } from '@/app/site/components/primitives';

import { AssessmentCalendarEmbed, AssessmentCalendarLink } from './AssessmentCalendar';

/*
 * acq.divineacquisition.io homepage, simplified: a focused hero with the VSL video
 * and the booking button under it, three short
 * cards on what we do and what the Acquisition Assessment covers, the live
 * HighLevel Assessment calendar, and a minimal footer. Uses the company
 * site's design (app/site/site.css).
 */

const TERMS_URL = 'https://acq.divineacquisition.io/terms';

function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between rounded-2xl border border-[#9a88fc]/15 bg-[#12101a]/80 pr-2 pl-4 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:pl-5">
        <a
          href="#top"
          aria-label="Divine Acquisition"
          className="flex shrink-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} className="h-[22px] w-auto sm:h-6" />
        </a>
        <a
          href={ACQ_ASSESSMENT_BOOK_ANCHOR}
          data-cta="assessment_book"
          data-placement="nav"
          className="da-btn-primary inline-flex h-10 items-center rounded-xl px-4 text-sm font-medium text-white"
        >
          <span className="relative z-[1]">Book Assessment</span>
        </a>
      </div>
    </header>
  );
}

function Hero({ vslUrl }: { vslUrl: string }) {
  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-20">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="da-grid absolute inset-0" />
        <div className="da-glow-hero absolute inset-x-0 top-0 h-[1100px]" />
        <div className="da-spotlight absolute inset-x-0 top-0 h-[700px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0b0a11]" />
      </div>
      <div className={`${shell} relative`}>
        <BlurFade offset={10} blur="6px" duration={0.7} className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <p className="da-banner relative inline-flex items-center rounded-full p-px">
            <span className="relative inline-flex items-center gap-3 rounded-full bg-[#110d1d] py-2 pr-5 pl-4">
              <span aria-hidden className="relative flex size-2.5">
                <span className="da-pulse-dot absolute inset-0 rounded-full bg-[#7446ff]" />
                <span className="relative size-2.5 rounded-full bg-gradient-to-b from-[#a78bff] to-[#5a23fc] shadow-[0_0_12px_2px_rgba(90,35,252,0.85)]" />
              </span>
              <span className="da-display text-[13px] font-semibold tracking-[0.01em] text-white sm:text-sm">
                {ACQ_ASSESSMENT_HERO.eyebrow}
              </span>
            </span>
          </p>
          <h1 className="da-display da-gradient-text mt-7 text-[2.5rem] leading-[1.03] font-semibold text-balance sm:text-6xl lg:text-[4.4rem]">
            {ACQ_ASSESSMENT_HERO.headline}
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">{ACQ_ASSESSMENT_HERO.lead}</p>
        </BlurFade>

        <BlurFade delay={0.2} offset={24} blur="8px" duration={0.8} className="mx-auto mt-12 max-w-4xl sm:mt-14">
          <div className="relative">
            <div
              aria-hidden
              className="absolute inset-x-6 -bottom-6 top-8 rounded-[2rem] bg-[#5a23fc]/30 blur-3xl"
            />
            <div className="relative overflow-hidden rounded-3xl border border-[#9a88fc]/20 bg-black p-1.5 sm:p-2">
              <div className="relative aspect-video w-full overflow-hidden rounded-[1.25rem] bg-black">
                <iframe
                  id="da-acq-vsl"
                  src={vslUrl}
                  title="Divine Acquisition video"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
            </div>
          </div>
        </BlurFade>

        <div className="mt-10 flex flex-col items-center text-center sm:mt-12">
          <ButtonLink href={ACQ_ASSESSMENT_BOOK_ANCHOR} cta="assessment_book" placement="hero">
            {ACQ_ASSESSMENT_CTA}
          </ButtonLink>
          <p className="da-mono mt-5 text-[11px] tracking-[0.16em] text-white/50 uppercase">{ACQ_ASSESSMENT_HERO.note}</p>
        </div>
      </div>
    </section>
  );
}

function WhatWeDo() {
  return (
    <Section id={ACQ_ASSESSMENT_WHAT.id} className="py-16 sm:py-20">
      <SectionHeading eyebrow={ACQ_ASSESSMENT_WHAT.eyebrow} headline={ACQ_ASSESSMENT_WHAT.headline} align="center" />
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {ACQ_ASSESSMENT_WHAT.cards.map((card, index) => (
          <li key={card.title} className="rounded-2xl border border-[#9a88fc]/15 bg-[#110f19] p-6 sm:p-7">
            <span className="da-mono flex size-8 items-center justify-center rounded-full border border-[#9a88fc]/35 bg-[#16131f] text-[11px] text-[#c3b6fe]">
              0{index + 1}
            </span>
            <h3 className="da-display mt-5 text-xl font-semibold text-white">{card.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-white/65">{card.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Book({ calendarUrl }: { calendarUrl: string }) {
  return (
    <section id={ACQ_ASSESSMENT_BOOK.id} className="relative scroll-mt-24 py-16 sm:py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(45%_55%_at_50%_0%,rgba(90,35,252,0.28)_0%,rgba(90,35,252,0.06)_50%,transparent_80%)]" />
      </div>
      <div className={`${shell} relative`}>
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <Eyebrow className="justify-center">{ACQ_ASSESSMENT_BOOK.eyebrow}</Eyebrow>
          <h2 className="da-display da-gradient-text mt-5 text-[2.1rem] leading-[1.06] font-semibold text-balance sm:text-5xl">
            {ACQ_ASSESSMENT_BOOK.headline}
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-[#aaa4c4] sm:text-lg">{ACQ_ASSESSMENT_BOOK.lead}</p>
        </div>
        <div className="mx-auto mt-10 max-w-4xl">
          <AssessmentCalendarEmbed calendarUrl={calendarUrl} />
          <p className="mt-6 text-center text-sm text-white/50">
            {ACQ_ASSESSMENT_BOOK.fallback}{' '}
            <AssessmentCalendarLink calendarUrl={calendarUrl} className="text-[#c3b6fe] underline underline-offset-4 hover:text-white" />
            , or email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#c3b6fe] underline underline-offset-4 hover:text-white">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative border-t border-[#9a88fc]/15 bg-[#09080e]">
      <div className={`${shell} flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} className="h-6 w-auto" />
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/55">
          <li>
            <a href={PRIVACY_URL} className="transition-colors hover:text-white">
              Privacy Policy
            </a>
          </li>
          <li>
            <a href={TERMS_URL} className="transition-colors hover:text-white">
              Terms of Service
            </a>
          </li>
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`} className="transition-colors hover:text-white">
              {CONTACT_EMAIL}
            </a>
          </li>
        </ul>
      </div>
      <div className={`${shell} border-t border-[#9a88fc]/15 py-5 text-xs text-white/35`}>
        <p>
          © {new Date().getFullYear()} {SITE.legalName} All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export function AssessmentLanding({
  calendarUrl,
  vslUrl,
  canonical,
}: {
  calendarUrl: string;
  vslUrl: string;
  canonical: string;
}) {
  const service = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Acquisition Assessment',
    serviceType: 'AI-powered acquisition and revenue systems',
    description: ACQ_ASSESSMENT_META.description,
    url: canonical,
    provider: { '@type': 'Organization', name: SITE.legalName, url: `${SITE.origin}/` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(service) }} />
      <Nav />
      <main>
        <Hero vslUrl={vslUrl} />
        <WhatWeDo />
        <Book calendarUrl={calendarUrl} />
      </main>
      <Footer />
    </>
  );
}
