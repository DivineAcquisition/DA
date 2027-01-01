import { SiteHeader } from '@/components/site-header/site-header';
import { SITE_CTA, SITE_NAV } from '@/lib/site/chrome';

/** The company site's one header: four links and the call to action, on every page. */
export function SiteNav({ home = false }: { home?: boolean }) {
  // Section links scroll on the homepage and lead back to it from anywhere else.
  const links = home ? [...SITE_NAV] : SITE_NAV.map((link) => ({ label: link.label, href: link.href.startsWith('#') ? `/${link.href}` : link.href }));
  return (
    <SiteHeader
      position="fixed"
      homeHref="/"
      homeLabel="Divine Acquisition home"
      brand={
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} className="h-[22px] w-auto sm:h-6" />
      }
      menus={[]}
      links={links}
      trackSections={home}
      cta={{ label: SITE_CTA.label, href: SITE_CTA.href, data: { 'data-cta': 'discuss', 'data-placement': 'nav' } }}
      ctaClassName="da-btn-primary font-medium text-white"
      monoClassName="da-mono"
    />
  );
}
