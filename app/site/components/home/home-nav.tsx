import { SiteHeader } from '@/components/site-header/site-header';
import { HOME_CTA, HOME_NAV } from '@/lib/site/home';

/** The homepage's short header. Other company pages keep SiteNav and its menus. */
export function HomeNav() {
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
      links={[...HOME_NAV]}
      trackSections
      cta={{ label: HOME_CTA.label, href: HOME_CTA.href, data: { 'data-cta': 'discuss', 'data-placement': 'nav' } }}
      ctaClassName="da-btn-primary font-medium text-white"
      monoClassName="da-mono"
    />
  );
}
