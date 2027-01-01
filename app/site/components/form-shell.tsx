import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import { ArrowLeft } from 'lucide-react';

import { labelText } from './page-parts';
import { shell } from './primitives';

/**
 * The homepage address. On divineacquisition.io the homepage is `/`; on
 * previews and localhost it lives at `/site`, because `/` is another app.
 */
export async function homeHref(): Promise<string> {
  const surface = (await headers()).get('x-vistrial-surface');
  return surface === '/site' ? '/' : '/site';
}

/** The heading of a form page: an optional line of context, the h1 and a short introduction. */
export function FormIntro({ label, headline, center = false, children }: { label?: string; headline: ReactNode; center?: boolean; children?: ReactNode }) {
  return (
    <div className={center ? 'text-center' : undefined}>
      {label ? <p className={`${labelText} mb-4`}>{label}</p> : null}
      <h1 className="da-display da-gradient-text pb-1 text-[1.75rem] leading-[1.05] font-semibold text-balance sm:text-[2.5rem]">{headline}</h1>
      {children ? <div className={`mt-5 max-w-2xl space-y-3 text-base leading-relaxed text-pretty text-[#b9b3d2] sm:text-lg ${center ? 'mx-auto' : ''}`}>{children}</div> : null}
    </div>
  );
}

/** What happens next, as ruled rows with the same numerals as the rest of the site. */
export function FormSteps({ steps }: { steps: ReadonlyArray<{ title: string; body: string }> }) {
  return (
    <ol className="mt-8 max-w-xl" aria-label="What happens next">
      {steps.map((step, index) => (
        <li key={step.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-t border-[#9a88fc]/20 py-4">
          <span aria-hidden className="da-display text-xl leading-none text-[#9a88fc]">
            {['I', 'II', 'III', 'IV'][index]}
          </span>
          <span>
            <span className="block text-base font-medium text-white">{step.title}</span>
            <span className="mt-1 block text-[15px] leading-snug text-[#b9b3d2]">{step.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Frame for every form page: logo, way home, and the hero's glow. */
export async function FormShell({ children }: { children: ReactNode }) {
  const home = await homeHref();
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="da-grid absolute inset-x-0 top-0 h-[900px]" />
        <div className="absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(45%_55%_at_50%_0%,rgba(90,35,252,0.35)_0%,rgba(90,35,252,0.08)_50%,transparent_80%)]" />
      </div>
      <header className="relative">
        <div className={`${shell} flex h-20 items-center justify-between`}>
          <a href={home} aria-label="Divine Acquisition home" className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} className="h-6 w-auto" />
          </a>
          <a href={home} className="inline-flex items-center gap-1.5 min-h-11 rounded text-[15px] text-white/75! outline-none transition-colors hover:text-white! focus-visible:ring-2 focus-visible:ring-[#9a88fc]">
            <ArrowLeft className="size-4" aria-hidden />
            Back to site
          </a>
        </div>
      </header>
      <main className={`${shell} relative pt-8 pb-24 sm:pt-14`}>{children}</main>
    </div>
  );
}
