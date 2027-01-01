import { pageMetadata, SITE_CTA } from '@/lib/site/chrome';
import { DISCUSS_PATH } from '@/lib/site/project-application';

import { FormIntro, FormShell, FormSteps } from '../components/form-shell';
import { ProjectApplicationForm } from '../components/project/application-form';

export const metadata = pageMetadata({
  title: `${SITE_CTA.label} | Divine Acquisition™`,
  description: 'Tell us about your business and the process you want to improve. We review every application and follow up with the next step.',
  path: DISCUSS_PATH,
});

const STEPS = [
  { title: 'Tell us about your business', body: 'This form. Two short steps.' },
  { title: 'We review it', body: 'We look at the process you want to improve and whether we can help.' },
  { title: 'Take the next step', body: 'You choose a time for a call, or we reply by email.' },
];

export default function DiscussPage() {
  return (
    <FormShell>
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <aside className="lg:sticky lg:top-10 lg:self-start">
          <FormIntro headline={SITE_CTA.label}>
            <p>Tell us about your business and the process you want to improve.</p>
          </FormIntro>
          <FormSteps steps={STEPS} />
        </aside>
        <ProjectApplicationForm />
      </div>
    </FormShell>
  );
}
