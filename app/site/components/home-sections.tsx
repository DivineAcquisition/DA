import { ArrowUpRight, PlayCircle } from 'lucide-react';

import { LAB_SECTION, PHILOSOPHY_SECTION } from '@/lib/site/corporate';
import { FOUNDER_CHANNEL, topicLabel, type Insight } from '@/lib/site/insights';

import { IntelligenceLab, IntelligenceMap } from './corporate';
import { EditorialFigure } from './editorial';
import { Section, SectionHeading } from './primitives';

/*
 * Sections shared by the company's inner pages. The homepage has its own, in
 * ./home.
 */

/** The deeper simulations and the intelligence map, for technical readers (Capabilities). */
export function LabSection() {
  return (
    <Section id={LAB_SECTION.id} className="border-t border-[#9a88fc]/10">
      <SectionHeading eyebrow={LAB_SECTION.eyebrow} headline={LAB_SECTION.headline} lead={LAB_SECTION.lead} />
      <div className="mt-14">
        <IntelligenceLab />
      </div>
      <div className="mt-10">
        <IntelligenceMap />
      </div>
    </Section>
  );
}

/** The four founding principles (Philosophy). */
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
          In the meantime, you can follow Malik Sannie’s work on his YouTube channel.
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
