import type { Metadata } from 'next';

import { FormIntro, FormShell, FormSteps } from '../../components/form-shell';
import { PodcastForm } from '../../components/podcast-form';

export const metadata: Metadata = {
  title: { absolute: 'Book a 1-on-1 with Malik | Divine Acquisition™' },
  description: 'Heard the podcast? Tell us about your business and how sales run today, then choose a time for a 1-on-1 call.',
  alternates: { canonical: '/biv/pod' },
  // A link shared on the podcast, not a page for search.
  robots: { index: false, follow: true },
};

const STEPS = [
  { title: 'Tell us about your business', body: 'This form. About ten minutes, so the call can start on substance.' },
  { title: 'Choose a time', body: 'Pick a slot on the calendar right after.' },
  { title: 'Talk 1-on-1', body: 'We go through your sales process and where it can improve.' },
];

export default function PodcastPage() {
  return (
    <FormShell>
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <aside className="lg:sticky lg:top-10 lg:self-start">
          <FormIntro
            label="From the podcast"
            headline={
              <>
                Book a <span className="whitespace-nowrap">1-on-1</span> with Malik
              </>
            }
          >
            <p>Thanks for listening. If something on the show hit close to home, let’s talk about your business.</p>
            <p>Answer a few questions about how sales work today. We read every answer before the call, so the time goes to what matters.</p>
          </FormIntro>
          <FormSteps steps={STEPS} />
        </aside>
        <PodcastForm />
      </div>
    </FormShell>
  );
}
