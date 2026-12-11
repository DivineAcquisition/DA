/**
 * Insights for the corporate site. Published rows in `public.site_insight`
 * are read at request time, so pieces are added without a rebuild. Nothing is
 * invented here: when no row is published the page shows an empty state and
 * the founder's real channel.
 */

export const INSIGHT_TOPICS = [
  { id: 'systems-intelligence', label: 'Systems & Intelligence', description: 'How intelligent systems are structured, and why the system matters more than the model.' },
  { id: 'engineering', label: 'Engineering & Architecture', description: 'Technical notes on context, state, orchestration, permissions and evaluation.' },
  { id: 'enterprise', label: 'Enterprise & Value Creation', description: 'Where intelligence changes how organizations operate, decide and grow.' },
  { id: 'philosophy', label: 'Philosophy & Principles', description: 'Judgment, responsibility and the principles behind what we build.' },
] as const;

export type InsightTopic = (typeof INSIGHT_TOPICS)[number]['id'];
export type InsightFormat = 'article' | 'video' | 'note';

export type Insight = {
  slug: string;
  title: string;
  summary: string;
  topic: InsightTopic;
  format: InsightFormat;
  url: string;
  readingMinutes: number | null;
  publishedAt: string;
};

/** The founder's channel: real, existing, and linked rather than embedded. */
export const FOUNDER_CHANNEL = {
  label: 'Malik Sannie on YouTube',
  href: 'https://www.youtube.com/@MalikSannie',
} as const;

export function isInsightTopic(value: unknown): value is InsightTopic {
  return typeof value === 'string' && INSIGHT_TOPICS.some((topic) => topic.id === value);
}

export function topicLabel(topic: InsightTopic) {
  return INSIGHT_TOPICS.find((entry) => entry.id === topic)?.label ?? topic;
}

const FORMATS: InsightFormat[] = ['article', 'video', 'note'];

/** Validates one database row; anything malformed is dropped, not shown. */
export function toInsight(row: Record<string, unknown>): Insight | null {
  const { slug, title, summary, topic, format, url, reading_minutes: minutes, published_at: publishedAt } = row;
  if (typeof slug !== 'string' || typeof title !== 'string' || typeof summary !== 'string') return null;
  if (!isInsightTopic(topic)) return null;
  if (typeof url !== 'string' || !url.startsWith('https://')) return null;
  if (typeof publishedAt !== 'string' || Number.isNaN(Date.parse(publishedAt))) return null;
  return {
    slug,
    title,
    summary,
    topic,
    format: FORMATS.includes(format as InsightFormat) ? (format as InsightFormat) : 'article',
    url,
    readingMinutes: typeof minutes === 'number' ? minutes : null,
    publishedAt,
  };
}
