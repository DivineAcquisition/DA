import type { Metadata } from 'next';

import { SITE } from '@/lib/site/content';
import { DISCUSS_PATH } from '@/lib/site/project-application';

import { FormShell } from '../components/form-shell';
import { Eyebrow } from '../components/primitives';
import { ProjectApplicationForm } from '../components/project/application-form';

const title = 'Discuss Your Project | Divine Acquisition™';
const description =
  'Share your business context and the challenge or AI initiative you want to address. We begin by understanding the problem, evaluating the opportunity and determining an appropriate path forward.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE.origin}${DISCUSS_PATH}` },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    url: `${SITE.origin}${DISCUSS_PATH}`,
    title,
    description,
    images: [{ url: '/site/og.png', width: 1200, height: 630, alt: 'What could we engineer for your organization?' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/site/og.png'] },
};

const NEXT_STEPS = [
  'Share your business context',
  'Discuss the opportunity',
  'Evaluate technical feasibility',
  'Establish the appropriate implementation scope',
];

export default function DiscussPage() {
  return (
    <FormShell>
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <aside className="lg:sticky lg:top-10 lg:self-start">
          <Eyebrow>Discuss your project</Eyebrow>
          <h1 className="da-display da-gradient-text mt-5 text-[2.1rem] leading-[1.05] font-semibold text-balance sm:text-5xl">
            What could we engineer for your organization?
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-[#aaa4c4] sm:text-base">
            Whether you have a defined AI initiative or a complex operational challenge, we begin by understanding the problem,
            evaluating the opportunity and determining an appropriate path forward.
          </p>
          <div className="mt-8">
            <p className="da-mono text-[11px] tracking-[0.18em] text-white/45 uppercase">What happens next</p>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {NEXT_STEPS.map((step, index) => (
                <li key={step} className="flex items-center gap-3 rounded-xl border border-[#9a88fc]/15 bg-[#15131f] px-4 py-3">
                  <span className="da-mono text-[11px] text-[#9a88fc]">{String(index + 1).padStart(2, '0')}</span>
                  <span className="text-sm text-white/85">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
        <ProjectApplicationForm />
      </div>
    </FormShell>
  );
}
