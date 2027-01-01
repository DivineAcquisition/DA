import { pageMetadata } from '@/lib/site/chrome';
import { INSIGHTS_PAGE, INSIGHTS_PATH } from '@/lib/site/corporate';
import { INSIGHT_TOPICS, isInsightTopic, topicLabel } from '@/lib/site/insights';
import { listInsights } from '@/lib/site/insights-server';
import { cn } from '@/lib/utils';

import { InsightCard, InsightsEmpty } from '../components/insights';
import { PageIntro, PageSection, SitePage } from '../components/page-parts';

export const metadata = pageMetadata({ title: INSIGHTS_PAGE.title, description: INSIGHTS_PAGE.lead, path: INSIGHTS_PATH });

export default async function InsightsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const topic = isInsightTopic(params.topic) ? params.topic : undefined;
  const insights = await listInsights({ topic, limit: 48 });
  const filters = [{ id: undefined, label: 'All', href: INSIGHTS_PATH as string }, ...INSIGHT_TOPICS.map((entry) => ({ id: entry.id, label: entry.label, href: `${INSIGHTS_PATH}?topic=${entry.id}` }))];

  return (
    <SitePage>
      <PageIntro label="Insights" headline={INSIGHTS_PAGE.headline} accent="intelligence and enterprise." lead={INSIGHTS_PAGE.lead} />
      <PageSection labelledBy="insights-list" className="pt-0 sm:pt-0">
        <h2 id="insights-list" className="sr-only">
          {topic ? topicLabel(topic) : 'All insights'}
        </h2>
        {/* With nothing published there is nothing to filter. */}
        {insights.length || topic ? (
          <nav aria-label="Topics" className="mb-10">
            <ul className="flex flex-wrap justify-center gap-2">
              {filters.map((filter) => (
                <li key={filter.label}>
                  <a
                    href={filter.href}
                    aria-current={topic === filter.id ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-11 items-center rounded-xl px-4 text-[15px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#9a88fc]',
                      topic === filter.id ? 'bg-[#5a23fc] font-medium text-white!' : 'text-white/75! hover:bg-[#1c1828] hover:text-white!',
                    )}
                  >
                    {filter.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {insights.length ? (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {insights.map((insight) => (
              <li key={insight.slug}>
                <InsightCard insight={insight} />
              </li>
            ))}
          </ul>
        ) : (
          <InsightsEmpty />
        )}
      </PageSection>
    </SitePage>
  );
}
