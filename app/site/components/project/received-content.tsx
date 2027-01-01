import { CheckCircle2 } from 'lucide-react';

import { CONTACT_EMAIL } from '@/lib/site/content';

import { homeHref } from '../form-shell';

/** The genuine confirmation: no promised turnaround, no booking that did not happen. */
export async function ReceivedContent() {
  const home = await homeHref();
  const capabilities = home === '/' ? '/capabilities' : '/site/capabilities';
  return (
    <div role="status" className="da-panel-violet mx-auto max-w-2xl rounded-2xl p-8 text-center sm:p-12">
      <CheckCircle2 className="mx-auto size-10 text-[#52d6a4]" aria-hidden />
      <h1 className="da-display mt-5 text-[1.9rem] leading-[1.1] font-semibold text-balance text-white sm:text-4xl">
        Application received
      </h1>
      <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-[#b9b3d2]">
        Thank you for sharing your project. We review every application personally and will reply by email with the most
        appropriate next step.
      </p>
      <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-[#b9b3d2]">
        If there is anything you would like to add, write to{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#c3b6fe] underline underline-offset-4">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <a
          href={capabilities}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-[#9a88fc]/30 px-5 text-sm text-white/85 transition-colors hover:border-[#c3b6fe]/60 hover:text-white"
        >
          Explore our capabilities
        </a>
        <a href={home} className="inline-flex h-11 items-center justify-center px-5 text-sm text-white/60 transition-colors hover:text-white">
          Back to the homepage
        </a>
      </div>
    </div>
  );
}
