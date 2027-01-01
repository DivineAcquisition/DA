import Image from 'next/image';
import { Plus } from 'lucide-react';

import { FOUNDER } from '@/lib/site/content';
import { FOUNDER_NOTE, HOME_ART, HOME_CTA, HOME_FAQ, INVITATION, PROCESS } from '@/lib/site/home';

import { ButtonLink, shell } from '../primitives';
import { HomeHeading, HomeSection } from './parts';

const quiet = 'inline-flex min-h-11 items-center rounded text-[15px] text-[#c3b6fe]! underline! decoration-[#9a88fc]/60! underline-offset-4 outline-none transition-colors hover:text-white! focus-visible:ring-2 focus-visible:ring-[#9a88fc]';

export function ProcessSection() {
  const art = HOME_ART.veil;
  return (
    <HomeSection id="process" labelledBy="process-title" className="overflow-x-clip">
      <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="relative mx-auto w-full max-w-[420px] lg:order-2 lg:max-w-none">
          <div aria-hidden className="pointer-events-none absolute inset-[12%] rounded-full bg-[#5a23fc]/25 blur-[90px]" />
          <Image src={art.src} width={art.width} height={art.height} alt={art.alt} sizes="(min-width: 1024px) 620px, 420px" className="relative h-auto w-full max-w-none select-none lg:w-[116%]" />
        </div>
        <div>
          <HomeHeading id="process-title">{PROCESS.headline}</HomeHeading>
          <ol className="mt-9">
            {PROCESS.steps.map((step, index) => (
              <li key={step.name} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 border-t border-[#9a88fc]/20 py-6">
                <span aria-hidden className="da-serif text-3xl leading-none text-[#9a88fc] italic">
                  {['I', 'II', 'III'][index]}
                </span>
                <div>
                  <h3 className="da-display text-xl font-semibold tracking-tight text-white">{step.name}</h3>
                  <p className="mt-2 max-w-xl text-base leading-relaxed text-pretty text-[#b9b3d2]">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <a href={PROCESS.link.href} className={quiet}>
            {PROCESS.link.label}
          </a>
        </div>
      </div>
    </HomeSection>
  );
}

export function FounderAndFaq() {
  const { photo } = FOUNDER;
  return (
    <HomeSection id="founder" className="border-t border-[#9a88fc]/10">
      <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <figure className="lg:pt-2">
          <div className="size-28 overflow-hidden rounded-2xl shadow-[0_0_0_1px_rgba(154,136,252,0.35)] sm:size-36">
            <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="280px" className="size-full origin-[54%_16%] scale-[1.75] object-cover object-top" />
          </div>
          <blockquote className="da-display mt-7 text-[1.35rem] leading-[1.45] text-pretty text-white sm:text-2xl sm:leading-[1.42]">“{FOUNDER_NOTE.quote}”</blockquote>
          <figcaption className="mt-5 text-base text-[#b9b3d2]">
            <span className="font-medium text-white">{FOUNDER.name}</span>, Founder
          </figcaption>
          <a href={FOUNDER_NOTE.link.href} className={`${quiet} mt-2`}>
            {FOUNDER_NOTE.link.label}
          </a>
        </figure>
        <div id={HOME_FAQ.id} className="scroll-mt-28">
          <h2 className="da-display text-[1.75rem] leading-tight font-semibold text-white sm:text-4xl">{HOME_FAQ.headline}</h2>
          <div className="mt-6 border-b border-[#9a88fc]/20">
            {HOME_FAQ.items.map((item) => (
              <details key={item.q} className="group border-t border-[#9a88fc]/20">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 rounded py-4 text-[17px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc] [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <Plus className="size-5 shrink-0 text-[#9a88fc] transition-transform group-open:rotate-45" aria-hidden />
                </summary>
                <p className="max-w-xl pr-10 pb-6 text-base leading-relaxed text-pretty text-[#b9b3d2]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </HomeSection>
  );
}

export function Invitation() {
  return (
    <HomeSection id="engage" labelledBy="engage-title" className="overflow-hidden pt-24 pb-28 sm:pt-32 sm:pb-36">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
        <div className="da-grid absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-full bg-[radial-gradient(46%_70%_at_50%_100%,rgba(90,35,252,0.6)_0%,rgba(90,35,252,0.12)_50%,transparent_78%)]" />
      </div>
      <div className={`${shell} relative flex flex-col items-center px-0 text-center`}>
        <HomeHeading id="engage-title" className="mx-auto sm:text-6xl lg:text-6xl">
          {INVITATION.headline}
        </HomeHeading>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-[#c9c3e0] sm:text-lg">{INVITATION.body}</p>
        <ButtonLink href={HOME_CTA.href} cta="discuss" placement="closing" className="mt-9 w-full sm:w-auto">
          {HOME_CTA.label}
        </ButtonLink>
        <p className="mt-4 text-sm text-pretty text-[#c9c3e0]">{HOME_CTA.note}</p>
      </div>
    </HomeSection>
  );
}
