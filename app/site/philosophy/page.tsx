import { pageMetadata } from '@/lib/site/chrome';
import { ABOUT, PHILOSOPHY_PATH } from '@/lib/site/content';
import { PAGE_ART, PHILOSOPHY_PAGE } from '@/lib/site/corporate';

import { bodyText, NumberedRows, PageHeading, PageIntro, PageSection, Plate, SitePage } from '../components/page-parts';

export const metadata = pageMetadata({ title: PHILOSOPHY_PAGE.title, description: PHILOSOPHY_PAGE.description, path: PHILOSOPHY_PATH });

/** The central belief, then the four founding principles. */
export default function PhilosophyPage() {
  const rows = PHILOSOPHY_PAGE.principles.map(({ name, interpretation, body }) => ({
    name,
    body: (
      <>
        <p className="da-serif text-xl leading-snug text-[#dcd3ff] italic">{interpretation}</p>
        <p className="mt-2">{body}</p>
      </>
    ),
  }));
  return (
    <SitePage>
      <PageIntro headline={PHILOSOPHY_PAGE.headline} lead={PHILOSOPHY_PAGE.lead} />

      <PageSection id="belief" labelledBy="belief-title" className="pt-0 sm:pt-0">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Plate art={PAGE_ART.teacher} caption={PHILOSOPHY_PAGE.artCaption} />
          <div>
            <PageHeading id="belief-title" className="lg:text-[2.8rem]">
              {PHILOSOPHY_PAGE.central}
            </PageHeading>
            <div className={`${bodyText} mt-6 space-y-4`}>
              {ABOUT.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="da-serif mt-8 text-2xl leading-snug text-pretty text-white italic">{ABOUT.measure}</p>
          </div>
        </div>
      </PageSection>

      <PageSection id="principles" labelledBy="principles-title" className="border-t border-[#9a88fc]/10">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <PageHeading id="principles-title" className="lg:sticky lg:top-28 lg:self-start">
            {PHILOSOPHY_PAGE.principlesHeadline}
          </PageHeading>
          <NumberedRows rows={rows} />
        </div>
      </PageSection>
    </SitePage>
  );
}
