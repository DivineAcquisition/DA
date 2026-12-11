import 'server-only';

import { serviceRoleClient } from '@/lib/workspace/db';

import { toInsight, type Insight, type InsightTopic } from './insights';

/**
 * Published insights, newest first. Returns an empty list when the table is
 * missing, the database is unreachable or nothing is published: the page then
 * shows its empty state rather than failing.
 */
export async function listInsights({ topic, limit = 24 }: { topic?: InsightTopic; limit?: number } = {}): Promise<Insight[]> {
  const db = serviceRoleClient();
  if (!db) return [];
  try {
    let query = db
      .from('site_insight')
      .select('slug, title, summary, topic, format, url, reading_minutes, published_at')
      .eq('is_published', true)
      .not('published_at', 'is', null)
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false })
      .limit(limit);
    if (topic) query = query.eq('topic', topic);
    const { data, error } = await query;
    if (error || !Array.isArray(data)) return [];
    return (data as Record<string, unknown>[]).map(toInsight).filter((item): item is Insight => item !== null);
  } catch {
    return [];
  }
}
