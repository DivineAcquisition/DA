import type { Metadata } from 'next';

import { pageMetadata } from '@/lib/site/chrome';
import { CONTACT_EMAIL, FOUNDER, SITE, SOCIALS } from '@/lib/site/content';
import { HOME_INTRO, HOME_META, INDUSTRY_SECTION, KICKOFF } from '@/lib/site/home';

import { FounderAndFaq, ProcessSection } from './components/home/closing';
import { HomeIntro } from './components/home/hero';
import { IndustryPicker } from './components/home/industries';
import { KickoffDemo, KickoffText } from './components/home/kickoff-demo';
import { HomeSection } from './components/home/parts';
import { SolutionsSection } from './components/home/solutions';
import { Invitation, PageHeading } from './components/page-parts';
import { SiteFooter } from './components/site-footer';
import { SiteNav } from './components/site-nav';

export const metadata: Metadata = pageMetadata({ title: HOME_META.title, description: HOME_META.description, path: '/' });

function StructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE.origin}/#organization`,
        name: SITE.name,
        legalName: SITE.legalName,
        url: `${SITE.origin}/`,
        logo: `${SITE.origin}/site/icons/icon-192.png`,
        description: HOME_META.description,
        slogan: HOME_INTRO.headline,
        email: CONTACT_EMAIL,
        founder: { '@type': 'Person', '@id': `${SITE.origin}/founder#person`, name: FOUNDER.name },
        sameAs: SOCIALS.map((social) => social.href),
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${SITE.origin}/#service`,
        name: SITE.legalName,
        url: `${SITE.origin}/`,
        description: HOME_META.description,
        provider: { '@id': `${SITE.origin}/#organization` },
        areaServed: 'Worldwide',
        knowsAbout: ['Custom AI systems', 'Customer acquisition', 'Business operations', 'Systems integration'],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE.origin}/#website`,
        url: `${SITE.origin}/`,
        name: SITE.legalName,
        publisher: { '@id': `${SITE.origin}/#organization` },
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

/**
 * The corporate homepage (divineacquisition.io): the offer, the two solutions,
 * industry examples, one walkthrough, the process, and the invitation. Copy
 * lives in lib/site/home.ts. The walkthrough runs on sample data in the browser.
 */
export default function SiteHome() {
  return (
    <>
      <StructuredData />
      <SiteNav home />
      <main id="top">
        <HomeIntro />
        <SolutionsSection />
        <HomeSection id="industries" labelledBy="industries-title" className="border-t border-[#9a88fc]/10">
          <PageHeading id="industries-title" label="Industries">{INDUSTRY_SECTION.headline}</PageHeading>
          <div className="mt-10 sm:mt-12">
            <IndustryPicker />
          </div>
          <p className="mt-7 text-base text-[#b9b3d2] sm:text-lg">{INDUSTRY_SECTION.close}</p>
        </HomeSection>
        <HomeSection id="how-it-works" labelledBy="how-it-works-title" className="border-t border-[#9a88fc]/10">
          <PageHeading id="how-it-works-title" label="Example">{KICKOFF.headline}</PageHeading>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-pretty text-[#b9b3d2] sm:text-lg">{KICKOFF.lead}</p>
          <div className="mt-10 sm:mt-12">
            <KickoffDemo />
            <KickoffText />
          </div>
        </HomeSection>
        <ProcessSection />
        <FounderAndFaq />
        <Invitation />
      </main>
      <SiteFooter id="insights" />
    </>
  );
}
