import type { MetadataRoute } from 'next';

import { FOUNDER_PATH, PHILOSOPHY_PATH, SITE } from '@/lib/site/content';
import { ABOUT_PATH, APPLICATIONS_PATH, APPROACH_PATH, CAPABILITIES_PATH, DISCUSS_PATH, INSIGHTS_PATH } from '@/lib/site/corporate';

/** Public, indexable pages of the corporate site only. */
export const SITEMAP_PATHS = [
  { path: '/', priority: 1 },
  { path: CAPABILITIES_PATH, priority: 0.9 },
  { path: APPLICATIONS_PATH, priority: 0.9 },
  { path: APPROACH_PATH, priority: 0.8 },
  { path: DISCUSS_PATH, priority: 0.8 },
  { path: ABOUT_PATH, priority: 0.7 },
  { path: PHILOSOPHY_PATH, priority: 0.6 },
  { path: FOUNDER_PATH, priority: 0.6 },
  { path: INSIGHTS_PATH, priority: 0.6 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map(({ path, priority }) => ({
    url: `${SITE.origin}${path === '/' ? '/' : path}`,
    changeFrequency: 'monthly',
    priority,
  }));
}
