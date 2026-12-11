import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

/** The proxy reads host lists when it loads, so each case loads it fresh. */
async function loadProxy(siteHosts?: string) {
  vi.resetModules();
  if (siteHosts !== undefined) vi.stubEnv('DA_SITE_HOSTS', siteHosts);
  return (await import('../proxy')).proxy;
}

const get = (url: string) => new NextRequest(url, { headers: { host: new URL(url).host } });

describe('company homepage host', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(['https://www.divineacquisition.io/', 'https://divineacquisition.io/'])('serves the homepage at %s by default', async (url) => {
    const proxy = await loadProxy();
    const home = await proxy(get(url));
    expect(home.status).not.toBe(404);
    expect(home.headers.get('x-middleware-rewrite') ?? '').toContain('/site');
    expect(home.headers.get('X-Robots-Tag')).toBeNull();
  });

  it('keeps careers off the homepage host', async () => {
    const proxy = await loadProxy();
    const foreign = await proxy(get('https://www.divineacquisition.io/hiring'));
    expect(foreign.status).toBe(404);
  });

  it('leaves the careers host on the careers board', async () => {
    const proxy = await loadProxy();
    const careers = await proxy(get('https://hiring.divineacquisition.io/'));
    expect(careers.status).not.toBe(404);
    expect(careers.headers.get('x-middleware-rewrite') ?? '').not.toContain('/site');
  });

  it.each(['/diagnostic', '/diagnostic/book', '/discovery', '/biv/pod', '/biv/pod/book', '/AI-Engineer', '/ai-engineer', '/AI-Engineer/book'])(
    'serves %s on the homepage host',
    async (path) => {
    const proxy = await loadProxy();
    const page = await proxy(get(`https://www.divineacquisition.io${path}`));
    expect(page.status).not.toBe(404);
    expect((page.headers.get('x-middleware-rewrite') ?? '').toLowerCase()).toContain(`/site${path.toLowerCase()}`);
  });

  it.each([
    '/capabilities',
    '/applications',
    '/approach',
    '/about',
    '/insights',
    '/philosophy',
    '/founder',
    '/discuss',
    '/discuss/book',
    '/discuss/received',
    '/robots.txt',
    '/sitemap.xml',
    '/sales-operations',
    '/ai-engineering',
  ])('serves the corporate page %s on the homepage host', async (path) => {
    const proxy = await loadProxy();
    const page = await proxy(get(`https://www.divineacquisition.io${path}`));
    expect(page.status).not.toBe(404);
    expect(page.headers.get('x-middleware-rewrite') ?? '').toContain(`/site${path}`);
  });

  it('keeps private surfaces off the homepage host', async () => {
    const proxy = await loadProxy();
    for (const path of ['/admin', '/workspace', '/acct', '/hiring/apply']) {
      const page = await proxy(get(`https://www.divineacquisition.io${path}`));
      expect(page.status).toBe(404);
    }
  });

  it('serves the corporate pages at the same paths on previews', async () => {
    const proxy = await loadProxy();
    const page = await proxy(get('https://da-git-branch.vercel.app/discuss/book'));
    expect(page.headers.get('x-middleware-rewrite') ?? '').toContain('/site/discuss/book');
    const capabilities = await proxy(get('https://da-git-branch.vercel.app/capabilities'));
    expect(capabilities.headers.get('x-middleware-rewrite') ?? '').toContain('/site/capabilities');
  });

  it('lets the project and event APIs through without a surface rewrite', async () => {
    const proxy = await loadProxy();
    for (const path of ['/api/site/project', '/api/site/events']) {
      const api = await proxy(new NextRequest(`https://www.divineacquisition.io${path}`, { method: 'POST', headers: { host: 'www.divineacquisition.io' } }));
      expect(api.status).not.toBe(404);
      expect(api.headers.get('x-middleware-rewrite')).toBeNull();
      expect(api.headers.get('X-Robots-Tag')).toContain('noindex');
    }
  });

  it('serves the form pages at the same paths on previews', async () => {
    const proxy = await loadProxy();
    const page = await proxy(get('https://da-git-branch.vercel.app/diagnostic'));
    expect(page.headers.get('x-middleware-rewrite') ?? '').toContain('/site/diagnostic');
    const offer = await proxy(get('https://da-git-branch.vercel.app/AI-Engineer/book'));
    expect(offer.headers.get('x-middleware-rewrite') ?? '').toContain('/site/ai-engineer/book');
  });

  it('lets the form APIs through without a surface rewrite', async () => {
    const proxy = await loadProxy();
    const api = await proxy(new NextRequest('https://www.divineacquisition.io/api/site/diagnostic', { method: 'POST', headers: { host: 'www.divineacquisition.io' } }));
    expect(api.status).not.toBe(404);
    expect(api.headers.get('x-middleware-rewrite')).toBeNull();
  });

  it('follows DA_SITE_HOSTS when it is set', async () => {
    const proxy = await loadProxy('preview.divineacquisition.io');
    const preview = await proxy(get('https://preview.divineacquisition.io/'));
    expect(preview.headers.get('x-middleware-rewrite') ?? '').toContain('/site');
    const www = await proxy(get('https://www.divineacquisition.io/'));
    expect(www.headers.get('x-middleware-rewrite') ?? '').not.toContain('/site');
  });
});
