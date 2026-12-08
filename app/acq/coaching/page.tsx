import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Geist_Mono } from 'next/font/google';
import { Check, Plus } from 'lucide-react';

import { ButtonLink, Eyebrow, Section, SectionHeading, shell } from '@/app/site/components/primitives';
import { interDisplay } from '@/app/fonts/inter-display';
import { BlurFade } from '@/components/ui/blur-fade';
import { BorderBeam } from '@/components/ui/border-beam';
import { MagicCard } from '@/components/ui/magic-card';
import {
  ACQ_ICLOSED_EVENT_URL,
  ACQ_ICLOSED_TITLE,
  trackingFromSearchParams,
  type SearchParams,
} from '@/lib/acq/config';
import { revenueLeakEmbedUrl } from '@/lib/acq/revenue-leak';
import {
  AUDIENCE,
  BOOK_PAGE,
  BUILD,
  CLOSING,
  CTA_LABEL,
  FACEBOOK_DISCLAIMER,
  FAQ,
  HEADLINE_ACCENT,
  HEADLINE_AFTER,
  HEADLINE_BEFORE,
  HOW_IT_WORKS,
  LANDING_QUALIFIER,
  LANDING_TRUST,
  LEGAL_PRIVACY_URL,
  LEGAL_TERMS_URL,
  PILL_BANNER,
  PROBLEM,
  QUESTIONS,
  SUBHEADLINE,
  WHY_US,
} from '@/lib/acq/copy';
import IclosedEmbed from '../components/IclosedEmbed';
import HeroVideo from '../components/HeroVideo';
import '@/app/site/site.css';

/** Formerly the acq.divineacquisition.io homepage. See docs/acq-pages.md. */
export const metadata: Metadata = {
  title: { absolute: 'Founding Install | Divine Acquisition' },
  alternates: { canonical: 'https://acq.divineacquisition.io/coaching' },
};

const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

/** Every call to action scrolls to the booking calendar at the foot of the page. */
const CALENDAR = '#calendar';

const cardProps = {
  className: 'h-full rounded-[24px] border border-[#9a88fc]/15 bg-[#15131f]',
  gradientColor: 'rgba(154, 136, 252, 0.16)',
  gradientFrom: '#9a88fc',
  gradientTo: '#c3b6fe',
} as const;

function Wordmark({ className }: { className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} className={className} />
  );
}

function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between rounded-2xl border border-[#9a88fc]/15 bg-[#12101a]/80 pr-2 pl-4 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:pl-5">
        <a href="#top" aria-label="Divine Acquisition" className="flex shrink-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]">
          <Wordmark className="h-[22px] w-auto sm:h-6" />
        </a>
        <a href={CALENDAR} className="da-btn-primary inline-flex h-10 items-center rounded-xl px-4 text-sm font-medium text-white">
          <span className="relative z-[1]">{CTA_LABEL}</span>
        </a>
      </div>
    </header>
  );
}

function Cta() {
  return (
    <div className="mt-12 flex justify-center">
      <ButtonLink href={CALENDAR}>{CTA_LABEL}</ButtonLink>
    </div>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="da-grid absolute inset-0" />
        <div className="da-glow-hero absolute inset-x-0 top-0 h-[1100px]" />
        <div className="da-spotlight absolute inset-x-0 top-0 h-[700px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0b0a11]" />
      </div>

      <div className={`${shell} relative`}>
        <BlurFade offset={10} blur="6px" duration={0.7} className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <p className="da-banner relative inline-flex max-w-full items-center rounded-full p-px">
            <span className="relative inline-flex items-center gap-3 rounded-full bg-[#110d1d] py-2 pr-5 pl-4">
              <span aria-hidden className="relative flex size-2.5 shrink-0">
                <span className="da-pulse-dot absolute inset-0 rounded-full bg-[#7446ff]" />
                <span className="relative size-2.5 rounded-full bg-gradient-to-b from-[#a78bff] to-[#5a23fc] shadow-[0_0_12px_2px_rgba(90,35,252,0.85)]" />
              </span>
              <span className="da-display text-[11px] font-semibold tracking-[0.04em] text-white sm:text-[13px]">{PILL_BANNER}</span>
            </span>
          </p>
          <h1 className="da-display da-gradient-text mt-7 text-[1.85rem] leading-[1.08] font-semibold text-balance sm:text-[2.6rem] lg:text-[3.1rem]">
            {HEADLINE_BEFORE}
            <span className="bg-gradient-to-r from-[#c3b6fe] to-[#9a88fc] bg-clip-text text-transparent">{HEADLINE_ACCENT}</span>
            {HEADLINE_AFTER}
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">{SUBHEADLINE}</p>
          <p className="da-mono mt-5 text-[11px] tracking-[0.16em] text-[#c3b6fe]/80 uppercase">{LANDING_QUALIFIER}</p>
          <div className="mt-10 w-full">
            <HeroVideo />
          </div>
          <div className="mt-10">
            <ButtonLink href={CALENDAR}>{CTA_LABEL}</ButtonLink>
          </div>
          <ul className="mt-7 flex flex-wrap justify-center gap-2">
            {LANDING_TRUST.map((item) => (
              <li key={item} className="inline-flex items-center gap-2 rounded-full border border-[#9a88fc]/20 bg-[#16131f] px-3 py-1.5 text-sm text-white/85">
                <Check className="size-3.5 text-[#9a88fc]" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </BlurFade>
      </div>
    </section>
  );
}

function Offer() {
  return (
    <Section id="offer">
      <SectionHeading index="01" eyebrow="The install" headline={BUILD.eyebrow} lead={BUILD.note} />
      <ul className="mt-14 grid gap-5 lg:grid-cols-3">
        {BUILD.items.map((item, index) => (
          <li key={item.title}>
            <MagicCard {...cardProps}>
              <div className="relative flex h-full flex-col p-7">
                {index === 1 ? <BorderBeam size={110} duration={9} colorFrom="#9a88fc" colorTo="#c3b6fe" borderWidth={1} /> : null}
                <p className="da-mono text-[11px] tracking-[0.18em] text-[#9a88fc] uppercase">{String(index + 1).padStart(2, '0')}</p>
                <h3 className="da-display mt-4 text-xl font-semibold text-white">{item.title}</h3>
                <ul className="mt-5 space-y-3">
                  {item.points.map((point) => (
                    <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-white/80">
                      <Check className="mt-1 size-4 shrink-0 text-[#9a88fc]" aria-hidden />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-auto border-t border-[#9a88fc]/15 pt-5 text-sm leading-relaxed text-[#aaa4c4]">
                  <span className="font-medium text-white">Done when:</span> {item.done}
                </p>
              </div>
            </MagicCard>
          </li>
        ))}
      </ul>
      <p className="da-panel mx-auto mt-10 max-w-2xl rounded-2xl px-6 py-4 text-center text-[15px] text-white/85">
        <span className="font-semibold text-white">The audit is free.</span> You keep the findings either way.
      </p>
      <Cta />
    </Section>
  );
}

function Leak() {
  return (
    <Section id="audit">
      <SectionHeading index="02" eyebrow={PROBLEM.eyebrow} headline={WHY_US.eyebrow} lead={PROBLEM.body} />
      <div className="mt-14 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <ol className="grid gap-4">
          {QUESTIONS.items.map((question, index) => (
            <li key={question} className="da-panel flex items-start gap-5 rounded-[22px] p-6">
              <span className="da-mono text-sm text-[#9a88fc]">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="da-display text-lg leading-snug font-medium text-white">{question}</h3>
            </li>
          ))}
        </ol>
        <div className="da-panel-violet relative overflow-hidden rounded-[24px] p-7 sm:p-8">
          <Eyebrow>{QUESTIONS.eyebrow}</Eyebrow>
          <p className="mt-5 text-[15px] leading-relaxed text-white/80">{WHY_US.lead}</p>
          <h3 className="da-display mt-6 text-2xl font-semibold text-white">So you see the leak before you pay.</h3>
          <ul className="mt-5 space-y-3">
            {WHY_US.items.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-white/85">
                <Check className="mt-1 size-4 shrink-0 text-[#c3b6fe]" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Cta />
    </Section>
  );
}

function Steps() {
  return (
    <Section id="how">
      <SectionHeading index="03" eyebrow="The process" headline={HOW_IT_WORKS.eyebrow} />
      <ol className="mt-14 grid gap-5 md:grid-cols-3">
        {HOW_IT_WORKS.steps.map((step, index) => (
          <li key={step.label}>
            <MagicCard {...cardProps}>
              <div className="flex h-full flex-col p-6">
                <span className="da-mono inline-flex size-9 items-center justify-center rounded-full border border-[#9a88fc]/30 bg-[#9a88fc]/10 text-xs text-[#c3b6fe]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="da-display mt-5 text-lg font-semibold text-white">{step.label}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#aaa4c4]">{step.body}</p>
              </div>
            </MagicCard>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Fit() {
  return (
    <Section id="fit">
      <SectionHeading index="04" eyebrow="Fit" headline={AUDIENCE.eyebrow} />
      <div className="mt-14 grid gap-5 md:grid-cols-2">
        <div className="da-panel-violet rounded-[24px] p-7">
          <p className="da-mono text-[11px] tracking-[0.18em] text-[#c3b6fe] uppercase">A fit</p>
          <p className="mt-4 text-[15px] leading-relaxed text-white/85">{AUDIENCE.fit}</p>
        </div>
        <div className="da-panel rounded-[24px] p-7">
          <p className="da-mono text-[11px] tracking-[0.18em] text-white/50 uppercase">Not a fit</p>
          <p className="mt-4 text-[15px] leading-relaxed text-[#aaa4c4]">{AUDIENCE.notFit}</p>
        </div>
      </div>
      <Cta />
    </Section>
  );
}

function Questions() {
  return (
    <Section id="faq">
      <SectionHeading index="05" eyebrow="FAQ" headline={FAQ.eyebrow} />
      <div className="mt-14 grid gap-3">
        {FAQ.items.map((item) => (
          <details key={item.question} className="group da-panel rounded-2xl px-6 py-5 open:bg-[#17142a]">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-left [&::-webkit-details-marker]:hidden">
              <span className="da-display text-[17px] font-medium text-white">{item.question}</span>
              <Plus className="mt-1 size-4 shrink-0 text-[#9a88fc] transition-transform group-open:rotate-45" aria-hidden />
            </summary>
            <p className="mt-4 text-[15px] leading-relaxed text-[#aaa4c4]">{item.answer}</p>
          </details>
        ))}
      </div>
      <Cta />
    </Section>
  );
}

function Book({ calendarSrc }: { calendarSrc: string }) {
  return (
    <section id="calendar" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(45%_55%_at_50%_0%,rgba(90,35,252,0.28)_0%,rgba(90,35,252,0.06)_50%,transparent_80%)]" />
      </div>
      <div className={`${shell} relative`}>
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow className="justify-center">{CLOSING.title}</Eyebrow>
          <h2 className="da-display da-gradient-text mt-5 text-[2rem] leading-[1.06] font-semibold text-balance sm:text-5xl">
            {BOOK_PAGE.titleBefore}
            <span className="bg-gradient-to-r from-[#c3b6fe] to-[#9a88fc] bg-clip-text text-transparent">{BOOK_PAGE.titleAccent}</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#aaa4c4] sm:text-lg">{BOOK_PAGE.body}</p>
          <p className="mt-3 text-sm text-white/60">{CLOSING.note}</p>
        </div>
        <div className="da-panel relative mx-auto mt-12 max-w-4xl overflow-hidden rounded-[28px] p-2 sm:p-3">
          <BorderBeam size={140} duration={12} colorFrom="#9a88fc" colorTo="#c3b6fe" borderWidth={1} />
          <div className="overflow-hidden rounded-[22px] bg-[#0f0d18]">
            <IclosedEmbed url={calendarSrc} title={ACQ_ICLOSED_TITLE} contentName="Free Sales Audit" contentCategory="coaching" eventName="Schedule" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative border-t border-[#9a88fc]/15 bg-[#09080e]">
      <div className={`${shell} py-16`}>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Wordmark className="h-7 w-auto" />
            <p className="da-mono mt-5 text-[11px] tracking-[0.16em] text-white/45 uppercase">Intake · Follow-up · Show rate · Close</p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
            <li>
              <a href={LEGAL_TERMS_URL} className="transition-colors hover:text-white">
                Terms
              </a>
            </li>
            <li>
              <a href={LEGAL_PRIVACY_URL} className="transition-colors hover:text-white">
                Privacy
              </a>
            </li>
          </ul>
        </div>
        <div className="mt-14 space-y-3 border-t border-[#9a88fc]/15 pt-6 text-xs leading-relaxed text-white/35">
          <p>© {new Date().getFullYear()} Divine Acquisition. All rights reserved.</p>
          <p className="max-w-3xl">{FACEBOOK_DISCLAIMER}</p>
        </div>
      </div>
    </footer>
  );
}

export default async function AcqLandingPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const tracking = trackingFromSearchParams(query);
  const jar = await cookies();
  const calendarSrc = revenueLeakEmbedUrl(ACQ_ICLOSED_EVENT_URL, tracking, {
    fbp: jar.get('_fbp')?.value,
    fbc: jar.get('_fbc')?.value,
  });

  return (
    <div className={`${interDisplay.variable} ${geistMono.variable} da-site min-h-screen antialiased`}>
      <Nav />
      <main>
        <Hero />
        <Offer />
        <Leak />
        <Steps />
        <Fit />
        <Questions />
        <Book calendarSrc={calendarSrc} />
      </main>
      <Footer />
    </div>
  );
}
