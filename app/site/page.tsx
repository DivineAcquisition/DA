import type { Metadata } from 'next';

import { CONTACT_EMAIL, FOUNDER, SITE, SOCIALS } from '@/lib/site/content';
import { HOME_INTRO, HOME_META, INDUSTRY_SECTION, KICKOFF } from '@/lib/site/home';

import { FounderAndFaq, Invitation, ProcessSection } from './components/home/closing';
import { HomeIntro } from './components/home/hero';
import { HomeFooter } from './components/home/home-footer';
import { HomeNav } from './components/home/home-nav';
import { IndustryPicker } from './components/home/industries';
import { KickoffDemo, KickoffText } from './components/home/kickoff-demo';
import { HomeHeading, HomeSection } from './components/home/parts';
import { SolutionsSection } from './components/home/solutions';

const ogImage = { url: HOME_META.ogImage, width: 1200, height: 630, alt: `Divine Acquisition™: ${HOME_INTRO.headline}` };

/** The layout supplies the canonical address, icons and site name for every page; this replaces only what describes the homepage. */
export const metadata: Metadata = {
  title: { absolute: HOME_META.title },
  description: HOME_META.description,
  openGraph: {
    type: 'website',
    url: `${SITE.origin}/`,
    siteName: SITE.legalName,
    title: HOME_META.title,
    description: HOME_META.description,
    images: [ogImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_META.title,
    description: HOME_META.description,
    creator: '@maliksannie',
    images: [ogImage.url],
  },
};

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
      <HomeNav />
      <main id="top">
        <HomeIntro />
        <SolutionsSection />
        <HomeSection id="industries" labelledBy="industries-title" className="border-t border-[#9a88fc]/10">
          <HomeHeading id="industries-title">{INDUSTRY_SECTION.headline}</HomeHeading>
          <div className="mt-10 sm:mt-12">
            <IndustryPicker />
          </div>
          <p className="mt-7 text-base text-[#b9b3d2] sm:text-lg">{INDUSTRY_SECTION.close}</p>
        </HomeSection>
        <HomeSection id="how-it-works" labelledBy="how-it-works-title" className="border-t border-[#9a88fc]/10">
          <HomeHeading id="how-it-works-title">{KICKOFF.headline}</HomeHeading>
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
      <HomeFooter />
    </>
  );
}
