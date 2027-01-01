import { pageMetadata } from '@/lib/site/chrome';
import { ABOUT_PAGE, ABOUT_PATH } from '@/lib/site/corporate';
import { HOME_ART } from '@/lib/site/home';

import { bodyText, NumberedRows, PageHeading, PageIntro, PageSection, Plate, quietLink, SitePage } from '../components/page-parts';

export const metadata = pageMetadata({ title: ABOUT_PAGE.title, description: ABOUT_PAGE.description, path: ABOUT_PATH });

export default function AboutPage() {
  const { how, position, links } = ABOUT_PAGE;
  return (
    <SitePage>
      <PageIntro label="About" headline={ABOUT_PAGE.headline} accent="how organizations work." lead={ABOUT_PAGE.lead} placement="about-intro" />

      <PageSection id="how-we-think" labelledBy="how-we-think-title" className="overflow-x-clip pt-6 sm:pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Plate art={HOME_ART.veil} />
          <div>
            <PageHeading id="how-we-think-title" label="How we think" className="lg:text-[2.35rem]">
              {how.headline}
            </PageHeading>
            <NumberedRows rows={how.rows} className="mt-9" />
          </div>
        </div>
      </PageSection>

      <PageSection id="what-we-are" labelledBy="what-we-are-title" className="border-t border-[#9a88fc]/10">
        <div className="mx-auto max-w-4xl text-center">
          <PageHeading id="what-we-are-title" label="Our position" className="mx-auto max-w-4xl lg:text-[2.35rem]">
            {position.headline}
          </PageHeading>
          <p className={`${bodyText} mx-auto mt-6 max-w-2xl`}>{position.body}</p>
          <ul className="mt-7 flex flex-col items-center justify-center gap-x-8 gap-y-1 sm:flex-row">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={quietLink}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </PageSection>
    </SitePage>
  );
}
