import { SITE_CTA } from '@/lib/site/chrome';
import { HOME_INTRO, HOME_VIDEO } from '@/lib/site/home';
import { LANDING_VIDEO } from '@/lib/acq/landing-content';

import { ButtonLink, shell } from '../primitives';
import { Accented } from '../page-parts';
import { HomeVideo } from './home-video';

/** The offer. Nothing here waits for a script, so it reads even if none of them load. */
export function HomeIntro() {
  return (
    <section className={`relative pt-28 sm:pt-32 ${HOME_VIDEO.enabled ? 'pb-16 sm:pb-24' : 'pb-8 sm:pb-6'}`}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden">
        <div className="da-grid absolute inset-0 [mask-image:radial-gradient(70%_60%_at_50%_30%,#000_30%,transparent_80%)]" />
        <div className="da-glow-hero absolute inset-0" />
      </div>
      <div className={`${shell} relative`}>
        <div className="mx-auto max-w-5xl text-center">
          <p className="da-banner relative inline-flex rounded-full p-px">
            <span className="relative inline-flex items-center gap-3 justify-center rounded-full bg-[#110d1d] px-4 py-2 sm:pr-5">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-gradient-to-b from-[#a78bff] to-[#5a23fc] shadow-[0_0_12px_2px_rgba(90,35,252,0.85)]" />
              <span className="da-mono text-center text-[10px] leading-snug tracking-[0.06em] text-white max-[420px]:max-w-[17rem] sm:text-left uppercase sm:text-xs sm:tracking-[0.16em]">{HOME_INTRO.eyebrow}</span>
            </span>
          </p>
          <h1 className="da-display da-gradient-text mx-auto mt-6 max-w-[48rem] pb-1 text-[clamp(1.6rem,8vw,2.1rem)] leading-[1.05] font-semibold text-balance sm:mt-7 sm:text-[2.9rem] lg:text-[3.2rem] lg:leading-[1.03]">
            <Accented text={HOME_INTRO.headline} phrase="Custom AI Systems" />
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-pretty text-[#b9b3d2] sm:mt-6 sm:text-xl">{HOME_INTRO.lead}</p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row">
            <ButtonLink href={SITE_CTA.href} cta="discuss" placement="hero" className="w-full sm:w-auto">
              {SITE_CTA.label}
            </ButtonLink>
            <ButtonLink href={HOME_INTRO.secondary.href} variant="ghost" cta="how_it_works" placement="hero" className="w-full sm:w-auto">
              {HOME_INTRO.secondary.label}
            </ButtonLink>
          </div>
          <p className="mt-4 text-sm text-pretty text-[#aaa4c4]">{SITE_CTA.note}</p>
        </div>
        {HOME_VIDEO.enabled ? (
          <div className="mx-auto mt-14 max-w-4xl">
            <HomeVideo mediaId={LANDING_VIDEO.mediaId} poster={LANDING_VIDEO.poster} posterAlt={LANDING_VIDEO.posterAlt} length={LANDING_VIDEO.length} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
