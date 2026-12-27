import { Check, Plus } from 'lucide-react';

import { LandingVideo } from '@/app/acq/components/landing/landing-video';
import { VisitCapture } from '@/app/acq/components/niche/NicheExperience';
import { ButtonLink, Section, shell } from '@/app/site/components/primitives';
import { BlurFade } from '@/components/ui/blur-fade';
import { headlineVariantFromUtm, nicheTrackingFromSearch, type HeadlineVariant } from '@/lib/acq/niche-tracking';
import {
  ROOFING_CLOSE,
  ROOFING_CTA,
  ROOFING_HERO,
  ROOFING_PROMISES,
  ROOFING_QUESTIONS,
  ROOFING_STEPS,
  ROOFING_SYSTEM,
  ROOFING_VIDEO,
} from '@/lib/acq/roofing-page';
import { cn } from '@/lib/utils';

import { RoofingFooter, RoofingNav, roofingPaths } from './chrome';

export const dynamic = 'force-dynamic';

function Heading({ children, className }: { children: string; className?: string }) {
  return (
    <h2 className={cn('da-display da-gradient-text-soft text-[2rem] leading-[1.08] font-semibold text-balance sm:text-5xl', className)}>{children}</h2>
  );
}

function Hero({ variant, apply }: { variant: HeadlineVariant; apply: string }) {
  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-14 sm:pt-36 sm:pb-20">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="da-grid absolute inset-0" />
        <div className="da-glow-hero absolute inset-x-0 top-0 h-[1100px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0b0a11]" />
      </div>
      <BlurFade offset={10} blur="6px" duration={0.7} className={`${shell} relative flex flex-col items-center text-center`}>
        <p className="rounded-full border border-[#9a88fc]/25 bg-[#16131f] px-4 py-1.5 text-sm text-[#d6cff0]">{ROOFING_HERO.pill}</p>
        <h1
          data-headline={variant}
          className="da-display da-gradient-text mt-6 max-w-4xl text-[2.1rem] leading-[1.08] font-semibold text-balance sm:text-5xl lg:text-[3.6rem]"
        >
          {ROOFING_HERO.headlines[variant]}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">{ROOFING_HERO.lead}</p>
        <div className="mt-10 w-full max-w-4xl">
          <LandingVideo video={ROOFING_VIDEO} contentName="Roofing VSL" playClassName="top-[34%] left-[56%]" />
        </div>
        <div className="mt-10">
          <ButtonLink href={apply} cta="roofing_book" placement="hero">
            {ROOFING_CTA}
          </ButtonLink>
        </div>
        <p className="mt-4 text-[15px] text-white/65">{ROOFING_HERO.note}</p>
      </BlurFade>
    </section>
  );
}

/** What each step asks of them, next to what it gets them. */
function Steps() {
  return (
    <ol className="mt-12 space-y-4 sm:mt-16">
      {ROOFING_STEPS.items.map((step, index) => (
        <li key={step.title} className="da-panel grid gap-6 rounded-3xl p-6 sm:p-8 lg:grid-cols-[0.8fr_1.25fr_1fr] lg:items-start lg:gap-10">
          <div className="flex items-start gap-4">
            <span className="da-display flex size-11 shrink-0 items-center justify-center rounded-full bg-[#5a23fc] text-lg font-semibold text-white tabular-nums">
              {index + 1}
            </span>
            <div>
              <h3 className="da-display text-xl font-semibold text-white sm:text-2xl">{step.title}</h3>
              <p className="mt-1 text-[15px] text-[#b59aff]">{step.when}</p>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-white/55">What we do</p>
            <p className="mt-1.5 text-[17px] leading-relaxed text-white/90">{step.we}</p>
          </div>
          <div className="border-t border-[#9a88fc]/15 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <p className="text-sm font-medium text-white/55">What you do</p>
            <p className="mt-1.5 text-[17px] leading-relaxed text-white/90">{step.you}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

const TONES = {
  hot: { roof: '#52d6a4', status: 'bg-[#1f3a35] text-[#7ff0c6]', row: 'border-[#52d6a4]/50 bg-[#16241f]' },
  warm: { roof: '#8a63ff', status: 'bg-[#2a2150] text-[#c3b6fe]', row: 'border-[#9a88fc]/15 bg-[#16131f]' },
  cold: { roof: '#4a3f74', status: 'bg-white/5 text-white/50', row: 'border-[#9a88fc]/10 bg-[#13111b] opacity-60' },
} as const;

function SystemDemo() {
  const { demo } = ROOFING_SYSTEM;
  return (
    <figure className="da-panel rounded-3xl p-4 sm:p-6">
      <figcaption className="flex items-center justify-between gap-3 px-1 pb-4">
        <span className="da-display text-lg font-semibold text-white">{demo.title}</span>
        <span className="text-[13px] text-white/50">{demo.label}</span>
      </figcaption>
      <ul className="space-y-2.5">
        {demo.rows.map((row) => {
          const tone = TONES[row.tone];
          return (
            <li key={row.address} className={cn('flex items-center gap-3 rounded-2xl border p-3 sm:gap-4 sm:p-4', tone.row)}>
              <svg viewBox="0 0 100 90" className="w-10 shrink-0 sm:w-12" aria-hidden>
                <rect x="16" y="40" width="68" height="46" rx="5" fill="#2b2440" />
                <path d="M50 5 97 45q3 5-3 5H6q-6 0-3-5Z" fill={tone.roof} />
              </svg>
              <span className="min-w-0 flex-1 text-left">
                <span className="block text-[15px] font-medium text-white sm:text-base">{row.address}</span>
                <span className="block text-[13px] leading-snug text-[#b8b1d0] sm:text-sm">{row.note}</span>
              </span>
              <span className={cn('shrink-0 rounded-full px-3 py-1 text-[13px] font-medium', tone.status)}>{row.status}</span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

export default async function RoofingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const tracking = nicheTrackingFromSearch(await searchParams);
  const variant = headlineVariantFromUtm(tracking.utm_content);
  const { apply } = await roofingPaths(tracking);

  return (
    <>
      <VisitCapture tracking={tracking} />
      <RoofingNav home="#top" cta={{ href: apply, label: ROOFING_CTA }} />
      <main>
        <Hero variant={variant} apply={apply} />

        <Section id="working-with-us" className="py-16 sm:py-24">
          <Heading>{ROOFING_STEPS.heading}</Heading>
          <p className="mt-5 text-lg text-[#b8b1d0]">{ROOFING_STEPS.lead}</p>
          <Steps />
        </Section>

        <Section id="promises" className="py-16 sm:py-24">
          <div className="da-panel-violet relative overflow-hidden rounded-[28px] p-6 sm:p-10 lg:p-12">
            <Heading>{ROOFING_PROMISES.heading}</Heading>
            <ol className="mt-10 grid gap-4 lg:grid-cols-3">
              {ROOFING_PROMISES.items.map((item) => (
                <li key={item.title} className="rounded-2xl border border-[#9a88fc]/20 bg-[#13111b]/85 p-6">
                  <span className="flex size-10 items-center justify-center rounded-full bg-[#52d6a4]">
                    <Check className="size-5 text-[#0b3324]" strokeWidth={3} aria-hidden />
                  </span>
                  <h3 className="da-display mt-5 text-xl font-semibold text-white">{item.title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-white/85">{item.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-7 max-w-3xl text-[15px] leading-relaxed text-white/70">{ROOFING_PROMISES.terms}</p>
          </div>
        </Section>

        <Section id="system" className="py-16 sm:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <Heading>{ROOFING_SYSTEM.heading}</Heading>
              <ul className="mt-9 space-y-6">
                {ROOFING_SYSTEM.items.map((item) => (
                  <li key={item.title}>
                    <h3 className="da-display text-xl font-semibold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-[17px] leading-relaxed text-[#b8b1d0]">{item.body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <SystemDemo />
          </div>
        </Section>

        <Section id="faq" className="py-16 sm:py-24">
          <Heading className="text-center">{ROOFING_QUESTIONS.heading}</Heading>
          <div className="mx-auto mt-10 max-w-3xl space-y-3">
            {ROOFING_QUESTIONS.items.map((item) => (
              <details key={item.question} className="group da-panel rounded-2xl px-5 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left [&::-webkit-details-marker]:hidden">
                  <span className="da-display text-[17px] font-medium text-white sm:text-lg">{item.question}</span>
                  <Plus className="size-4 shrink-0 text-[#c3b6fe] transition-transform group-open:rotate-45" aria-hidden />
                </summary>
                <p className="mt-3 text-[16px] leading-relaxed text-[#b8b1d0]">{item.answer}</p>
              </details>
            ))}
          </div>
        </Section>

        <section id="book" className="relative overflow-hidden pt-10 pb-28 sm:pb-36">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[560px] bg-[radial-gradient(46%_60%_at_50%_100%,rgba(90,35,252,0.6)_0%,rgba(90,35,252,0.12)_45%,transparent_75%)]" />
          <div className={`${shell} relative flex flex-col items-center text-center`}>
            <Heading className="max-w-3xl sm:text-6xl">{ROOFING_CLOSE.heading}</Heading>
            <p className="mt-6 text-lg text-white/85">{ROOFING_CLOSE.lead}</p>
            <div className="mt-9">
              <ButtonLink href={apply} cta="roofing_book" placement="close">
                {ROOFING_CTA}
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <RoofingFooter links={[{ href: apply, label: ROOFING_CTA }, { href: '#faq', label: 'Questions' }]} />
    </>
  );
}
