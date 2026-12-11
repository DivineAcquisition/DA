import type { MetadataRoute } from 'next';

import { SITE } from '@/lib/site/content';

/**
 * robots.txt for the corporate site host (the proxy rewrites /robots.txt on
 * divineacquisition.io to /site/robots.txt). Form steps, confirmation pages,
 * legacy campaign pages and every API are kept out of the index.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/site/',
          '/discuss/book',
          '/discuss/received',
          '/diagnostic',
          '/discovery',
          '/biv',
          '/ai-engineer',
          '/sales-operations',
        ],
      },
    ],
    sitemap: `${SITE.origin}/sitemap.xml`,
    host: SITE.origin,
  };
}
