import { pageMetadata } from '@/lib/site/chrome';
import { APPLICATIONS_PAGE, APPLICATIONS_PATH } from '@/lib/site/corporate';

import { FunctionPicker } from '../components/corporate';
import { bodyText, PageHeading, PageIntro, PageSection, SitePage } from '../components/page-parts';

export const metadata = pageMetadata({ title: APPLICATIONS_PAGE.title, description: APPLICATIONS_PAGE.description, path: APPLICATIONS_PATH });

export default function ApplicationsPage() {
  const { close } = APPLICATIONS_PAGE;
  return (
    <SitePage>
      <PageIntro label="Applications" headline={APPLICATIONS_PAGE.headline} accent="an opportunity." lead={APPLICATIONS_PAGE.lead} placement="applications-intro" />

      <PageSection className="pt-4 sm:pt-4">
        <FunctionPicker />
      </PageSection>

      <PageSection id="who-we-serve" labelledBy="who-we-serve-title" className="border-t border-[#9a88fc]/10">
        <div className="text-center">
          <PageHeading id="who-we-serve-title" label="Who we serve" className="mx-auto lg:text-[2.35rem]">
            {close.headline}
          </PageHeading>
          <p className={`${bodyText} mx-auto mt-6 max-w-2xl`}>{close.body}</p>
        </div>
      </PageSection>
    </SitePage>
  );
}
