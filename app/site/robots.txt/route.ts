import { SITE } from '@/lib/site/content';

/**
 * robots.txt for the corporate site host. The proxy rewrites /robots.txt on
 * divineacquisition.io to /site/robots.txt; Next's robots metadata file only
 * works at the root of app/, so this is a plain route handler. Form steps,
 * confirmation pages, earlier campaign funnels and every API stay out of the
 * index.
 */
const DISALLOW = [
  '/api/',
  '/site/',
  '/discuss/book',
  '/discuss/received',
  '/diagnostic',
  '/discovery',
  '/biv',
  '/ai-engineer',
  '/sales-operations',
];

export const dynamic = 'force-static';

export function GET() {
  const body = ['User-Agent: *', 'Allow: /', ...DISALLOW.map((path) => `Disallow: ${path}`), '', `Host: ${SITE.origin}`, `Sitemap: ${SITE.origin}/sitemap.xml`, ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
