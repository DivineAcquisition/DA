import { SiteHeader } from '@/components/site-header/site-header';
import { CAREERS_NAV } from '@/lib/careers/content';

/** The careers site's one header: the company site's, with four careers links. */
export function CareersHeader({ action = { href: '/hiring#opportunities', label: 'See the roles' }, home = false }: { action?: { href: string; label: string }; home?: boolean }) {
  // Section links scroll on the homepage and lead back to it from a role page.
  const links = CAREERS_NAV.map((link) => (home ? { ...link, href: `#${link.section}` } : { label: link.label, href: `/hiring#${link.section}` }));
  return (
    <SiteHeader
      position="fixed"
      homeHref="/hiring"
      homeLabel="Divine Acquisition careers"
      brand={
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} className="h-[22px] w-auto sm:h-6" />
          <span className="border-l border-[#9a88fc]/30 pl-2.5 da-mono text-[13px] text-[#c3b6fe]">Careers</span>
        </>
      }
      menus={[]}
      links={links}
      trackSections={home}
      cta={home ? { ...action, href: action.href.replace('/hiring#', '#') } : action}
      ctaClassName="da-btn-primary font-medium text-white"
      monoClassName=""
    />
  );
}
