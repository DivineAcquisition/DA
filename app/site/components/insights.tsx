import { ArrowUpRight, PlayCircle } from 'lucide-react';

import { FOUNDER_CHANNEL, topicLabel, type Insight } from '@/lib/site/insights';

export function InsightCard({ insight }: { insight: Insight }) {
  const date = new Date(insight.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return (
    <a
      href={insight.url}
      target="_blank"
      rel="noopener noreferrer"
      data-cta="insight"
      data-placement={insight.slug}
      className="da-panel group flex h-full flex-col rounded-[24px] p-6 outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc] sm:p-7"
    >
      <p className="da-mono text-[13px] text-[#c3b6fe]">
        {topicLabel(insight.topic)}, {insight.format === 'video' ? 'video' : insight.format === 'note' ? 'note' : 'essay'}
      </p>
      <h3 className="da-display mt-4 text-xl leading-snug font-semibold tracking-tight text-white sm:text-2xl">{insight.title}</h3>
      <p className="mt-3 text-base leading-relaxed text-[#b9b3d2]">{insight.summary}</p>
      <p className="mt-auto flex items-center justify-between pt-6 text-sm text-white/60">
        <time dateTime={insight.publishedAt}>{date}</time>
        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
      </p>
    </a>
  );
}

export function InsightsEmpty() {
  return (
    <div className="mx-auto max-w-2xl border-y border-[#9a88fc]/20 py-12 text-center">
      <p className="da-display text-2xl font-semibold text-white">The first essays are in preparation.</p>
      <p className="mt-3 text-base leading-relaxed text-[#b9b3d2]">In the meantime, you can follow Malik Sannie’s work on YouTube.</p>
      <a
        href={FOUNDER_CHANNEL.href}
        target="_blank"
        rel="noopener noreferrer"
        data-cta="youtube"
        data-placement="insights"
        className="da-btn-ghost mt-7 inline-flex h-12 items-center gap-2 rounded-xl px-5 text-[15px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
      >
        <PlayCircle className="size-4" aria-hidden />
        {FOUNDER_CHANNEL.label}
      </a>
    </div>
  );
}
