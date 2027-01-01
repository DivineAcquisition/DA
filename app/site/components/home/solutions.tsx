import Image from 'next/image';
import { CalendarClock, FileSearch, FileSignature, ListChecks, MessageSquareText, Ruler, UserRoundCheck, type LucideIcon } from 'lucide-react';

import { HOME_ART, SOLUTIONS, type Solution } from '@/lib/site/home';

import { PageHeading } from '../page-parts';
import { shell } from '../primitives';
import { HomeSection } from './parts';

const ICONS: Record<Solution['id'], [LucideIcon, LucideIcon, LucideIcon]> = {
  acquisition: [MessageSquareText, FileSearch, CalendarClock],
  operations: [FileSignature, ListChecks, UserRoundCheck],
};

function SolutionCard({ solution }: { solution: Solution }) {
  const icons = ICONS[solution.id];
  return (
    <article className="da-panel grid rounded-[24px] p-6 sm:p-8 lg:row-span-4 lg:grid-rows-subgrid lg:gap-0">
      <div>
        <h3 className="da-display text-2xl font-semibold tracking-tight text-white sm:text-[1.75rem]">{solution.name}</h3>
        <p className="mt-4 text-[17px] leading-relaxed text-pretty text-white/90">{solution.reason}</p>
      </div>
      <p className="mt-4 text-base leading-relaxed text-pretty text-[#b9b3d2]">{solution.capability}</p>
      <div className="mt-7 rounded-2xl border border-[#9a88fc]/15 bg-[#0f0d16] p-5">
        <p className="da-mono text-[13px] text-[#c3b6fe]">Example</p>
        <ol className="mt-4">
          {solution.example.map((step, index) => {
            const Icon = icons[index];
            const last = index === solution.example.length - 1;
            return (
              <li key={step} className="relative flex gap-4 pb-5 last:pb-0">
                {last ? null : <span aria-hidden className="absolute top-10 bottom-0 left-[19px] w-px bg-gradient-to-b from-[#9a88fc]/60 to-[#9a88fc]/15" />}
                <span aria-hidden className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${last ? 'bg-[#5a23fc] text-white' : 'da-icon-tile'}`}>
                  <Icon className="size-[18px]" />
                </span>
                <span className="self-center text-[15px] leading-snug text-white/90">{step}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="mt-6 flex gap-3 text-[15px] leading-relaxed text-[#b9b3d2]">
        <Ruler className="mt-1 size-4 shrink-0 text-[#9a88fc]" aria-hidden />
        <span>
          <span className="font-medium text-white">What we measure: </span>
          {solution.measure}
        </span>
      </p>
    </article>
  );
}

/** Two equal halves of one system, under the two faces that stand for them. */
export function SolutionsSection() {
  const art = HOME_ART.twoFaces;
  return (
    <>
      <div className={`${shell} text-center`}>
        <figure className="relative mx-auto w-full max-w-[640px]">
          <div aria-hidden className="pointer-events-none absolute inset-x-[8%] top-[6%] bottom-[18%] rounded-full bg-[#5a23fc]/35 blur-[90px]" />
          <Image src={art.src} width={art.width} height={art.height} alt={art.alt} sizes="(min-width: 700px) 640px, 94vw" loading="eager" className="relative h-auto w-full select-none" />
          <figcaption className="relative mx-auto -mt-2 max-w-md text-sm leading-relaxed text-pretty text-[#aaa4c4] sm:-mt-4">{SOLUTIONS.artCaption}</figcaption>
        </figure>
      </div>
      <HomeSection id="solutions" labelledBy="solutions-title" className="pt-12 sm:pt-16">
        <div className="text-center">
          <PageHeading id="solutions-title" label="What we build" className="mx-auto">
            {SOLUTIONS.headline}
          </PageHeading>
        </div>
        <div className="mt-10 grid gap-5 sm:mt-14 lg:grid-cols-2 lg:grid-rows-[auto_auto_auto_auto] lg:gap-y-0">
          {SOLUTIONS.items.map((solution) => (
            <SolutionCard key={solution.id} solution={solution} />
          ))}
        </div>
      </HomeSection>
    </>
  );
}
