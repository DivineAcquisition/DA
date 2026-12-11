import Image from 'next/image';
import { ArrowRight, ArrowUpRight, PlayCircle } from 'lucide-react';

import { FOUNDER, FOUNDER_PATH, PHILOSOPHY_PATH } from '@/lib/site/content';
import {
  APPLICATIONS_PATH,
  APPROACH_PATH,
  ARCHITECTURE_SECTION,
  CAPABILITIES_PATH,
  CAPABILITIES_SECTION,
  CHALLENGE,
  CORPORATE,
  DISCUSS_PATH,
  FOUNDER_SECTION,
  FUNCTIONS_SECTION,
  HOME_HERO,
  INSIGHTS_PATH,
  INSIGHTS_SECTION,
  LAB_SECTION,
  APPROACH_SECTION,
  PERSPECTIVE,
  PHILOSOPHY_SECTION,
} from '@/lib/site/corporate';
import { FOUNDER_CHANNEL, topicLabel, type Insight } from '@/lib/site/insights';

import {
  ApproachFramework,
  ArchitectureExplorer,
  CapabilityVisual,
  ChallengeDemo,
  FunctionExplorer,
  IntelligenceLab,
  IntelligenceMap,
} from './corporate';
import { CAPABILITIES } from './corporate/data';
import { EditorialFigure } from './editorial';
import { ArrowLink, ButtonLink, Eyebrow, Section, SectionHeading, shell } from './primitives';

/* ------------------------------------------------------------------------ */
/* 01 · Hero                                                                 */
/* ------------------------------------------------------------------------ */

export function HomeHero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="da-grid absolute inset-0 [mask-image:radial-gradient(70%_60%_at_50%_30%,#000_30%,transparent_80%)]" />
        <div className="da-glow-hero absolute inset-x-0 top-0 h-[720px]" />
      </div>
      <div className={`${shell} relative`}>
        <div className="mx-auto max-w-4xl text-center">
          <p className="da-banner relative inline-flex items-center rounded-full p-px">
            <span className="relative inline-flex items-center gap-3 rounded-full bg-[#110d1d] py-2 pr-5 pl-4">
              <span aria-hidden className="relative flex size-2.5">
                <span className="da-pulse-dot absolute inset-0 rounded-full bg-[#7446ff]" />
                <span className="relative size-2.5 rounded-full bg-gradient-to-b from-[#a78bff] to-[#5a23fc] shadow-[0_0_12px_2px_rgba(90,35,252,0.85)]" />
              </span>
              <span className="da-mono text-[11px] tracking-[0.18em] text-white uppercase sm:text-xs">{HOME_HERO.eyebrow}</span>
            </span>
          </p>
          <h1 className="da-display da-gradient-text mt-7 text-[2.75rem] leading-[1.02] font-semibold text-balance sm:text-7xl lg:text-[5.4rem]">
            {HOME_HERO.headline}
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-[#aaa4c4] sm:text-xl">{HOME_HERO.lead}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href={DISCUSS_PATH} cta="discuss" placement="hero" className="w-full sm:w-auto">
              {CORPORATE.primaryCta}
            </ButtonLink>
            <ButtonLink href={CAPABILITIES_PATH} variant="ghost" cta="capabilities" placement="hero" className="w-full sm:w-auto">
              {CORPORATE.secondaryCta}
            </ButtonLink>
          </div>
        </div>
        <div className="mt-16 sm:mt-20">
          <IntelligenceMap />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* 02 · Perspective                                                          */
/* ------------------------------------------------------------------------ */

export function PerspectiveSection() {
  return (
    <Section id={PERSPECTIVE.id}>
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <EditorialFigure image="schoolOfAthens" sizes="(min-width: 1024px) 600px, 100vw" />
        <div>
          <SectionHeading index={PERSPECTIVE.index} eyebrow={PERSPECTIVE.eyebrow} headline={PERSPECTIVE.headline} />
          <div className="mt-6 space-y-4 text-base leading-relaxed text-[#aaa4c4] sm:text-[17px]">
            {PERSPECTIVE.body.map((paragraph, index) => (
              <p key={paragraph} className={index === 0 ? 'text-white/85' : undefined}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>
      <ol className="mt-16 grid gap-3 md:grid-cols-3" aria-label="From understanding to value creation">
        {PERSPECTIVE.relation.map((step, index) => (
          <li key={step.name} className="da-panel relative rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <span className="da-serif text-2xl text-[#9a88fc]/80 italic">{['I', 'II', 'III'][index]}</span>
              {index < PERSPECTIVE.relation.length - 1 ? (
                <ArrowRight className="hidden size-4 text-[#9a88fc]/70 md:block" aria-hidden />
              ) : null}
            </div>
            <h3 className="da-display mt-4 text-xl font-semibold tracking-tight text-white">{step.name}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#aaa4c4]">{step.detail}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* 03 · The organizational challenge                                         */
/* ------------------------------------------------------------------------ */

export function ChallengeSection() {
  return (
    <Section id={CHALLENGE.id} className="border-t border-[#9a88fc]/10">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <SectionHeading index={CHALLENGE.index} eyebrow={CHALLENGE.eyebrow} headline={CHALLENGE.headline} />
        <div className="space-y-4 text-base leading-relaxed text-[#aaa4c4] sm:text-[17px] lg:pt-10">
          {CHALLENGE.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ul className="flex flex-wrap gap-2 pt-3" aria-label="Common sources of friction">
            {CHALLENGE.problems.map((problem) => (
              <li key={problem} className="da-mono rounded-full border border-[#9a88fc]/20 bg-[#15131f] px-3 py-1.5 text-[11px] tracking-[0.06em] text-white/70">
                {problem}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-14">
        <ChallengeDemo />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* 04 · Capabilities                                                         */
/* ------------------------------------------------------------------------ */

export function CapabilitiesSection() {
  return (
    <Section id={CAPABILITIES_SECTION.id}>
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading
          index={CAPABILITIES_SECTION.index}
          eyebrow={CAPABILITIES_SECTION.eyebrow}
          headline={CAPABILITIES_SECTION.headline}
          lead={CAPABILITIES_SECTION.lead}
        />
        <ArrowLink href={CAPABILITIES_PATH} className="shrink-0">
          All capabilities
        </ArrowLink>
      </div>
      <ul className="mt-14 grid gap-5 lg:grid-cols-2">
        {CAPABILITIES.map((capability, index) => (
          <li key={capability.key} className="da-panel flex flex-col overflow-hidden rounded-[24px]">
            <div className="p-6 sm:p-8">
              <p className="da-mono text-[11px] tracking-[0.16em] text-[#9a88fc] uppercase">{`0${index + 1}`}</p>
              <h3 className="da-display mt-3 text-2xl font-semibold tracking-tight text-white">{capability.name}</h3>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[#aaa4c4]">{capability.summary}</p>
            </div>
            <div className="mt-auto px-3 pb-3 sm:px-4 sm:pb-4">
              <CapabilityVisual kind={capability.key} />
            </div>
            <a
              href={capability.href}
              className="flex items-center justify-between border-t border-[#9a88fc]/12 px-6 py-4 text-sm text-[#dcd3ff] transition-colors hover:bg-[#1c1828] sm:px-8"
            >
              <span>
                Explore <span className="sr-only">{capability.name}</span>
              </span>
              <ArrowRight className="size-4" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* 05 · Functions                                                            */
/* ------------------------------------------------------------------------ */

export function FunctionsSection() {
  return (
    <Section id={FUNCTIONS_SECTION.id} className="border-t border-[#9a88fc]/10">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading index={FUNCTIONS_SECTION.index} eyebrow={FUNCTIONS_SECTION.eyebrow} headline={FUNCTIONS_SECTION.headline} lead={FUNCTIONS_SECTION.lead} />
        <ArrowLink href={APPLICATIONS_PATH} className="shrink-0">
          All applications
        </ArrowLink>
      </div>
      <div className="mt-14">
        <FunctionExplorer />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* 06 · Architecture                                                         */
/* ------------------------------------------------------------------------ */

export function ArchitectureSection() {
  return (
    <Section id={ARCHITECTURE_SECTION.id}>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <SectionHeading index={ARCHITECTURE_SECTION.index} eyebrow={ARCHITECTURE_SECTION.eyebrow} headline={ARCHITECTURE_SECTION.headline} />
          <div className="mt-6 space-y-4 text-base leading-relaxed text-[#aaa4c4] sm:text-[17px]">
            {ARCHITECTURE_SECTION.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
        <EditorialFigure image="divinaProportione" sizes="(min-width: 1024px) 480px, 100vw" className="hidden lg:block" />
      </div>
      <div className="mt-14">
        <ArchitectureExplorer />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* 07 · Intelligence lab                                                     */
/* ------------------------------------------------------------------------ */

export function LabSection() {
  return (
    <Section id={LAB_SECTION.id} className="border-t border-[#9a88fc]/10">
      <SectionHeading index={LAB_SECTION.index} eyebrow={LAB_SECTION.eyebrow} headline={LAB_SECTION.headline} lead={LAB_SECTION.lead} />
      <div className="mt-14">
        <IntelligenceLab />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* 08 · Approach                                                             */
/* ------------------------------------------------------------------------ */

export function ApproachSection() {
  return (
    <Section id={APPROACH_SECTION.id}>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <SectionHeading index={APPROACH_SECTION.index} eyebrow={APPROACH_SECTION.eyebrow} headline={APPROACH_SECTION.headline} />
        <div className="space-y-4 text-base leading-relaxed text-[#aaa4c4] sm:text-[17px] lg:pt-10">
          {APPROACH_SECTION.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ArrowLink href={APPROACH_PATH}>The full framework</ArrowLink>
        </div>
      </div>
      <div className="mt-14">
        <ApproachFramework />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* 09 · Philosophy                                                           */
/* ------------------------------------------------------------------------ */

export function PrinciplesGrid({ headingLevel = 'h3' }: { headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  return (
    <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {PHILOSOPHY_SECTION.principles.map((principle) => (
        <li key={principle.name} className="flex flex-col">
          <EditorialFigure image={principle.image} sizes="(min-width: 1280px) 280px, (min-width: 640px) 45vw, 100vw" aspect="4 / 5" caption={false} />
          <div className="mt-5 flex items-baseline gap-3">
            <span className="da-serif text-2xl text-[#9a88fc] italic">{principle.numeral}</span>
            <Heading className="da-display text-2xl font-semibold tracking-tight text-white">{principle.name}</Heading>
          </div>
          <p className="da-serif mt-3 text-lg leading-snug text-[#dcd3ff] italic">{principle.interpretation}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-[#aaa4c4]">{principle.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function PhilosophySection() {
  return (
    <Section id={PHILOSOPHY_SECTION.id} className="border-t border-[#9a88fc]/10">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading index={PHILOSOPHY_SECTION.index} eyebrow={PHILOSOPHY_SECTION.eyebrow} headline={PHILOSOPHY_SECTION.headline} lead={PHILOSOPHY_SECTION.lead} />
        <ArrowLink href={PHILOSOPHY_PATH} className="shrink-0">
          Our philosophy
        </ArrowLink>
      </div>
      <div className="mt-14">
        <PrinciplesGrid />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* 10 · Founder                                                              */
/* ------------------------------------------------------------------------ */

export function FounderSection() {
  return (
    <Section id={FOUNDER_SECTION.id}>
      <div className="da-panel-violet relative overflow-hidden rounded-[28px] px-6 py-12 sm:px-12 sm:py-16">
        <div className="relative grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <figure className="mx-auto w-full max-w-[380px]">
            <div className="overflow-hidden rounded-[22px] border border-[#9a88fc]/30 bg-[#0f0d17] p-1.5 shadow-[0_0_72px_-28px_rgba(154,136,252,0.8)]">
              <Image
                src={FOUNDER.photo.src}
                width={FOUNDER.photo.width}
                height={FOUNDER.photo.height}
                alt={FOUNDER.photo.alt}
                sizes="(min-width: 1024px) 380px, 90vw"
                className="h-auto w-full rounded-[17px]"
              />
            </div>
            <figcaption className="mt-3 flex items-center justify-between text-sm">
              <span className="da-display font-semibold text-white">{FOUNDER.name}</span>
              <span className="text-[#aaa4c4]">Founder</span>
            </figcaption>
          </figure>
          <div>
            <Eyebrow index={FOUNDER_SECTION.index}>{FOUNDER_SECTION.eyebrow}</Eyebrow>
            <h2 className="da-display da-gradient-text-soft mt-5 text-[2rem] leading-[1.08] font-semibold text-balance sm:text-[2.6rem]">
              {FOUNDER_SECTION.headline}
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-white/70 sm:text-[17px]">
              {FOUNDER_SECTION.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <ul className="mt-7 flex flex-wrap gap-2" aria-label="Disciplines">
              {FOUNDER_SECTION.disciplines.map((discipline) => (
                <li key={discipline} className="da-mono rounded-full border border-[#9a88fc]/25 bg-black/20 px-3 py-1.5 text-[11px] tracking-[0.06em] text-[#dcd3ff]">
                  {discipline}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <ArrowLink href={FOUNDER_PATH}>Read the founder’s letter</ArrowLink>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* 11 · Insights                                                             */
/* ------------------------------------------------------------------------ */

export function InsightCard({ insight }: { insight: Insight }) {
  const date = new Date(insight.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return (
    <a
      href={insight.url}
      target="_blank"
      rel="noopener noreferrer"
      data-cta="insight"
      data-placement={insight.slug}
      className="da-panel group flex h-full flex-col rounded-2xl p-6 outline-none transition-colors hover:border-[#9a88fc]/35 focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
    >
      <p className="da-mono flex items-center gap-2 text-[10px] tracking-[0.16em] text-[#9a88fc] uppercase">
        {topicLabel(insight.topic)}
        <span aria-hidden>·</span>
        {insight.format === 'video' ? 'Video' : insight.format === 'note' ? 'Note' : 'Essay'}
      </p>
      <h3 className="da-display mt-4 text-xl leading-snug font-semibold tracking-tight text-white">{insight.title}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-[#aaa4c4]">{insight.summary}</p>
      <p className="mt-auto flex items-center justify-between pt-6 text-xs text-white/40">
        <time dateTime={insight.publishedAt}>{date}</time>
        <ArrowUpRight className="size-4 text-white/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
      </p>
    </a>
  );
}

export function InsightsEmpty() {
  return (
    <div className="da-panel flex flex-col items-start justify-between gap-6 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-8">
      <div>
        <p className="da-display text-lg font-semibold text-white">The first essays are in preparation.</p>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#aaa4c4]">
          Until they are published, Malik Sannie’s videos on systems, intelligence and the principles behind them are on YouTube.
        </p>
      </div>
      <a
        href={FOUNDER_CHANNEL.href}
        target="_blank"
        rel="noopener noreferrer"
        data-cta="youtube"
        data-placement="insights"
        className="da-btn-ghost inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-medium text-white"
      >
        <PlayCircle className="size-4" aria-hidden />
        {FOUNDER_CHANNEL.label}
        <ArrowUpRight className="size-4" aria-hidden />
      </a>
    </div>
  );
}

export function InsightsSection({ insights }: { insights: Insight[] }) {
  return (
    <Section id={INSIGHTS_SECTION.id} className="border-t border-[#9a88fc]/10">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading index={INSIGHTS_SECTION.index} eyebrow={INSIGHTS_SECTION.eyebrow} headline={INSIGHTS_SECTION.headline} lead={INSIGHTS_SECTION.lead} />
        <ArrowLink href={INSIGHTS_PATH} className="shrink-0">
          All insights
        </ArrowLink>
      </div>
      <div className="mt-14">
        {insights.length ? (
          <ul className="grid gap-4 md:grid-cols-3">
            {insights.map((insight) => (
              <li key={insight.slug}>
                <InsightCard insight={insight} />
              </li>
            ))}
          </ul>
        ) : (
          <InsightsEmpty />
        )}
      </div>
    </Section>
  );
}
