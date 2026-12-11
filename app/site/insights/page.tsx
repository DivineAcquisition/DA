import type { Metadata } from 'next';

import { SITE } from '@/lib/site/content';
import { INSIGHTS_PATH, INSIGHTS_SECTION } from '@/lib/site/corporate';
import { INSIGHT_TOPICS, isInsightTopic, topicLabel } from '@/lib/site/insights';
import { listInsights } from '@/lib/site/insights-server';
import { cn } from '@/lib/utils';

import { InsightCard, InsightsEmpty } from '../components/home-sections';
import { PageIntro } from '../components/page-intro';
import { shell } from '../components/primitives';
import { SitePage } from '../components/sections';

export const metadata: Metadata = {
  title: { absolute: 'Insights | Divine Acquisition™' },
  description: INSIGHTS_SECTION.lead,
  alternates: { canonical: `${SITE.origin}${INSIGHTS_PATH}` },
  openGraph: { title: 'Insights | Divine Acquisition™', description: INSIGHTS_SECTION.lead, url: `${SITE.origin}${INSIGHTS_PATH}` },
};

export default async function InsightsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const topic = isInsightTopic(params.topic) ? params.topic : undefined;
  const insights = await listInsights({ topic, limit: 48 });
  const active = topic ? INSIGHT_TOPICS.find((entry) => entry.id === topic) : undefined;

  return (
    <SitePage>
      <PageIntro eyebrow={INSIGHTS_SECTION.eyebrow} headline={INSIGHTS_SECTION.headline} lead={INSIGHTS_SECTION.lead} />
      <section className={`${shell} pb-20`} aria-labelledby="insights-list">
        <h2 id="insights-list" className="sr-only">
          {active ? topicLabel(active.id) : 'All insights'}
        </h2>
        <nav aria-label="Topics" className="-mx-4 overflow-x-auto px-4 pb-2">
          <ul className="flex min-w-max gap-2">
            <li>
              <a
                href={INSIGHTS_PATH}
                aria-current={!topic ? 'page' : undefined}
                className={cn(
                  'da-mono inline-flex h-9 items-center rounded-full border px-4 text-[11px] tracking-[0.12em] uppercase transition-colors',
                  !topic ? 'border-[#9a88fc]/60 bg-[#5a23fc]/20 text-white' : 'border-[#9a88fc]/20 text-white/60 hover:text-white',
                )}
              >
                All
              </a>
            </li>
            {INSIGHT_TOPICS.map((entry) => (
              <li key={entry.id}>
                <a
                  href={`${INSIGHTS_PATH}?topic=${entry.id}`}
                  aria-current={topic === entry.id ? 'page' : undefined}
                  className={cn(
                    'da-mono inline-flex h-9 items-center rounded-full border px-4 text-[11px] tracking-[0.12em] uppercase transition-colors',
                    topic === entry.id ? 'border-[#9a88fc]/60 bg-[#5a23fc]/20 text-white' : 'border-[#9a88fc]/20 text-white/60 hover:text-white',
                  )}
                >
                  {entry.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {active ? <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-[#aaa4c4]">{active.description}</p> : null}
        <div className="mt-10">
          {insights.length ? (
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
      </section>
    </SitePage>
  );
}
