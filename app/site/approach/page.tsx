import { pageMetadata } from '@/lib/site/chrome';
import { APPROACH_PAGE, APPROACH_PATH, PAGE_ART } from '@/lib/site/corporate';

import { APPROACH_STAGES } from '../components/corporate/data';
import { NumberedRows, PageHeading, PageIntro, PageSection, Plate, SitePage } from '../components/page-parts';

export const metadata = pageMetadata({ title: APPROACH_PAGE.title, description: APPROACH_PAGE.description, path: APPROACH_PATH });

export default function ApproachPage() {
  const stages = APPROACH_STAGES.map((stage) => ({ id: stage.name.toLowerCase(), name: stage.name, body: stage.body, note: `Outcome: ${stage.artifact}` }));
  return (
    <SitePage>
      <PageIntro label="Approach" headline={APPROACH_PAGE.headline} accent="precedes" lead={APPROACH_PAGE.lead} placement="approach-intro" />

      <PageSection id="stages" labelledBy="stages-title" className="pt-6 sm:pt-10">
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Plate art={PAGE_ART.measure} caption={APPROACH_PAGE.artCaption} className="lg:sticky lg:top-28" />
          <div>
            <PageHeading id="stages-title" label="Method">{APPROACH_PAGE.stagesHeadline}</PageHeading>
            <NumberedRows rows={stages} className="mt-9" />
          </div>
        </div>
      </PageSection>

      <PageSection id="principles" labelledBy="principles-title" className="border-t border-[#9a88fc]/10">
        <PageHeading id="principles-title" label="Principles">{APPROACH_PAGE.principlesHeadline}</PageHeading>
        <dl className="mt-10 grid gap-x-16 sm:grid-cols-2">
          {APPROACH_PAGE.principles.map((principle) => (
            <div key={principle.name} className="border-t border-[#9a88fc]/20 py-7">
              <dt className="da-display text-xl font-semibold tracking-tight text-white">{principle.name}</dt>
              <dd className="mt-2 text-base leading-relaxed text-pretty text-[#b9b3d2]">{principle.body}</dd>
            </div>
          ))}
        </dl>
      </PageSection>
    </SitePage>
  );
}
