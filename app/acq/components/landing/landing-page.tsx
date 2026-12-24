import { Play } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';

import { ButtonLink, shell, SocialIcon } from '@/app/site/components/primitives';
import {
  LANDING_APPROACH,
  LANDING_CALCULATOR,
  LANDING_CAPABILITIES,
  LANDING_CTA,
  LANDING_FAQ,
  LANDING_FINAL,
  LANDING_FOUNDER,
  LANDING_HERO,
  LANDING_HOW,
  LANDING_META,
  LANDING_SCHEDULE_ANCHOR,
} from '@/lib/acq/landing-content';
import { CONTACT_EMAIL, FOUNDER, PRIVACY_URL, SITE } from '@/lib/site/content';
import { cn } from '@/lib/utils';

import { AssessmentCalendarEmbed, AssessmentCalendarLink } from '../AssessmentCalendar';
import { ApproachStages } from './approach-stages';
import { CapabilityTabs } from './capability-tabs';
import { HeroDemo } from './hero-demo';
import { LandingFaq } from './landing-faq';
import { LandingNav } from './landing-nav';
import { LandingVideo } from './landing-video';
import { OpportunityCalculator } from './opportunity-calculator';

/*
 * acq.divineacquisition.io: the discovery call landing page. The VSL
 * under the headline, a product demonstration, four capabilities, the Opportunity
 * Calculator, the approach and founder, FAQ, and the live booking calendar.
 * Copy: lib/acq/landing-content.ts. Design: app/site/site.css.
 */

const TERMS_URL = 'https://acq.divineacquisition.io/terms';
const section = 'relative -scroll-mt-4 py-20 sm:py-28 lg:py-32';

function Heading({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn('da-display text-[2.1rem] leading-[1.08] font-semibold text-balance text-white sm:text-5xl lg:text-[3.5rem]', className)}>{children}</h2>;
}

export function LandingPage({ calendarUrl, canonical }: { calendarUrl: string; canonical: string }) {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Custom AI engineering and implementation',
      description: LANDING_META.description,
      url: canonical,
      provider: { '@type': 'Organization', name: SITE.legalName, url: `${SITE.origin}/` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: LANDING_FAQ.items.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <LandingNav />
      <main id="top">
        <section className="relative overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="da-grid absolute inset-0" />
            <div className="da-glow-hero absolute inset-x-0 top-0 h-[1100px]" />
            <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[#0b0a11]" />
          </div>
          <div className={cn(shell, 'relative')}>
            <h1 className="da-display da-gradient-text mx-auto max-w-[70rem] pb-1 text-center text-[2.2rem] leading-[1.07] font-semibold text-balance sm:text-5xl lg:text-[3.6rem]">
              {LANDING_HERO.headline}
            </h1>
            <p className="da-banner relative z-[1] mx-auto mt-6 w-fit rounded-xl p-px sm:mt-7">
              <span className="da-display relative flex items-center gap-2.5 rounded-[11px] bg-[#150f28] px-4 py-2.5 text-[15px] font-semibold tracking-[-0.01em] text-white sm:px-5 sm:text-base">
                <Play className="size-4 shrink-0 fill-[#b59aff] text-[#b59aff]" aria-hidden />
                {LANDING_HERO.banner}
              </span>
            </p>
            <div className="mx-auto mt-4 max-w-[960px] sm:mt-5">
              <LandingVideo />
            </div>
            <div className="mx-auto mt-10 flex max-w-5xl flex-col items-center text-center sm:mt-12">
              <p className="max-w-[42rem] text-lg leading-relaxed text-pretty text-[#d6d0ea] sm:text-xl">{LANDING_HERO.lead}</p>
              <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
                <ButtonLink href={LANDING_SCHEDULE_ANCHOR} cta="discovery_call" placement="hero">
                  {LANDING_CTA}
                </ButtonLink>
                <ButtonLink href={LANDING_HERO.secondary.href} variant="ghost" cta="how_it_works" placement="hero">
                  {LANDING_HERO.secondary.label}
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>

        <section id={LANDING_HOW.id} className={cn(section, 'overflow-x-clip')}>
          <div className={shell}>
            <Heading className="mx-auto max-w-3xl text-center">{LANDING_HOW.headline}</Heading>
            <div className="mx-auto mt-12 max-w-[1080px] sm:mt-16">
              <HeroDemo />
            </div>
          </div>
        </section>

        <section id={LANDING_CAPABILITIES.id} className={section}>
          <div className={shell}>
            <Heading className="max-w-3xl">{LANDING_CAPABILITIES.headline}</Heading>
            <div className="mt-10 sm:mt-14">
              <CapabilityTabs />
            </div>
          </div>
        </section>

        <section id={LANDING_CALCULATOR.id} className={cn(section, 'overflow-x-clip')}>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(50%_50%_at_50%_45%,rgba(90,35,252,0.3)_0%,transparent_100%)]" />
          <div className={cn(shell, 'relative')}>
            <div className="mx-auto max-w-3xl text-center">
              <Heading>{LANDING_CALCULATOR.headline}</Heading>
              <p className="mt-5 text-lg leading-relaxed text-pretty text-[#c9c3de]">{LANDING_CALCULATOR.lead}</p>
            </div>
            <div className="mt-10 sm:mt-14">
              <OpportunityCalculator />
            </div>
          </div>
        </section>

        <section id={LANDING_APPROACH.id} className={section}>
          <div className={shell}>
            <Heading className="max-w-3xl">{LANDING_APPROACH.headline}</Heading>
            <div className="mt-12 sm:mt-16">
              <ApproachStages />
            </div>
            <div className="mt-20 grid items-center gap-8 sm:mt-28 md:grid-cols-[17rem_1fr] md:gap-14 lg:grid-cols-[20rem_1fr]">
              <Image
                src={FOUNDER.photo.src}
                width={FOUNDER.photo.width}
                height={FOUNDER.photo.height}
                alt={FOUNDER.photo.alt}
                sizes="(min-width: 1024px) 320px, (min-width: 768px) 272px, 100vw"
                className="aspect-[4/5] w-full max-w-xs rounded-3xl object-cover object-[42%_30%] shadow-[0_0_0_1px_rgba(154,136,252,0.25)] md:max-w-none"
              />
              <figure>
                <blockquote className="da-display max-w-3xl text-2xl leading-snug font-medium text-pretty text-white sm:text-[2rem]">{LANDING_FOUNDER.statement}</blockquote>
                <figcaption className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5">
                  <span>
                    <span className="block text-[17px] font-semibold text-white">{LANDING_FOUNDER.name}</span>
                    <span className="mt-0.5 block text-[15px] text-[#b8b1d0]">{LANDING_FOUNDER.title}</span>
                  </span>
                  <a
                    href={LANDING_FOUNDER.youtube.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta="youtube"
                    data-placement="founder"
                    className="da-btn-ghost inline-flex h-11 items-center gap-2.5 rounded-xl px-5 text-[15px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
                  >
                    <SocialIcon id="youtube" />
                    {LANDING_FOUNDER.youtube.label}
                  </a>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section id={LANDING_FAQ.id} className={section}>
          <div className={cn(shell, 'grid gap-10 lg:grid-cols-[22rem_1fr] lg:gap-16')}>
            <Heading className="lg:text-5xl">{LANDING_FAQ.headline}</Heading>
            <LandingFaq />
          </div>
        </section>

        <section className={cn(section, 'overflow-hidden pb-24')}>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[1000px] bg-[radial-gradient(55%_50%_at_50%_38%,rgba(90,35,252,0.5)_0%,rgba(90,35,252,0.12)_60%,transparent_100%)]" />
          <div className={cn(shell, 'relative')}>
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <Heading className="sm:text-6xl lg:text-[4.25rem]">{LANDING_FINAL.headline}</Heading>
              <p className="mt-6 text-lg leading-relaxed text-pretty text-[#d6d0ea]">{LANDING_FINAL.lead}</p>
              <ButtonLink href={LANDING_SCHEDULE_ANCHOR} cta="discovery_call" placement="final" className="mt-9">
                {LANDING_CTA}
              </ButtonLink>
              <p className="mt-5 text-[15px] text-[#b8b1d0]">{LANDING_FINAL.note}</p>
            </div>
            <div id={LANDING_FINAL.id} className="mx-auto mt-16 max-w-4xl scroll-mt-24">
              <AssessmentCalendarEmbed calendarUrl={calendarUrl} title={LANDING_CTA} />
              <p className="mt-8 text-center text-[15px] text-[#b8b1d0]">
                {LANDING_FINAL.fallback}{' '}
                <AssessmentCalendarLink calendarUrl={calendarUrl} className="text-[#c3b6fe] underline underline-offset-4 hover:text-white" />, or email{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#c3b6fe] underline underline-offset-4 hover:text-white">
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-[#9a88fc]/15 bg-[#09080e]">
        <div className={cn(shell, 'flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} className="h-6 w-auto self-start" />
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#b8b1d0]">
            <li>
              <a href={PRIVACY_URL} className="hover:text-white">
                Privacy Policy
              </a>
            </li>
            <li>
              <a href={TERMS_URL} className="hover:text-white">
                Terms of Service
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-white">
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
        </div>
        <p className={cn(shell, 'pb-8 text-[13px] text-[#8b84a6]')}>
          © {new Date().getFullYear()} {SITE.legalName} All rights reserved.
        </p>
      </footer>
    </>
  );
}
