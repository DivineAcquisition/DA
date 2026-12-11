import { CONTACT_EMAIL, FOUNDER, SITE, SOCIALS } from '@/lib/site/content';
import { CORPORATE, ENGAGEMENT, HOME_HERO } from '@/lib/site/corporate';
import { listInsights } from '@/lib/site/insights-server';

import {
  ApproachSection,
  ArchitectureSection,
  CapabilitiesSection,
  ChallengeSection,
  FounderSection,
  FunctionsSection,
  HomeHero,
  InsightsSection,
  LabSection,
  PerspectiveSection,
  PhilosophySection,
} from './components/home-sections';
import { FinalCta, SiteFooter } from './components/sections';
import { SiteNav } from './components/site-nav';

/** Published insights are read at request time and cached for five minutes. */
export const revalidate = 300;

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
        description: CORPORATE.description,
        slogan: HOME_HERO.headline,
        email: CONTACT_EMAIL,
        founder: { '@type': 'Person', '@id': `${SITE.origin}/founder#person`, name: FOUNDER.name },
        sameAs: SOCIALS.map((social) => social.href),
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${SITE.origin}/#service`,
        name: SITE.legalName,
        url: `${SITE.origin}/`,
        description: CORPORATE.description,
        provider: { '@id': `${SITE.origin}/#organization` },
        areaServed: 'Worldwide',
        knowsAbout: ['Custom AI applications', 'Agentic systems', 'Intelligent infrastructure', 'Business intelligence', 'Systems engineering'],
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
 * The corporate homepage (divineacquisition.io). Twelve sections, from the
 * positioning to the invitation to discuss a project. Every interactive
 * demonstration on it is illustrative and runs on synthetic data in the
 * browser.
 */
export default async function SiteHome() {
  const insights = await listInsights({ limit: 3 });
  return (
    <>
      <StructuredData />
      <SiteNav />
      <main id="top">
        <HomeHero />
        <PerspectiveSection />
        <ChallengeSection />
        <CapabilitiesSection />
        <FunctionsSection />
        <ArchitectureSection />
        <LabSection />
        <ApproachSection />
        <PhilosophySection />
        <FounderSection />
        <InsightsSection insights={insights} />
        <FinalCta index={ENGAGEMENT.index} />
      </main>
      <SiteFooter />
    </>
  );
}
