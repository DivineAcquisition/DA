import type { Metadata } from 'next';

import { SALES_OPS } from '@/lib/site/content';

import { DiagnosticForm } from '../components/diagnostic-form';
import { FormIntro, FormShell, FormSteps } from '../components/form-shell';

export const metadata: Metadata = {
  title: { absolute: 'Request Your Sales Operations Diagnostic | Divine Acquisition™' },
  description: 'Tell us about your business and the challenges affecting your sales process. We’ll review it and determine the appropriate next step.',
  alternates: { canonical: '/diagnostic' },
  // A campaign funnel kept for existing links: not part of the corporate site's index.
  robots: { index: false, follow: false },
};

const STEPS = [
  { title: 'Tell us about your business', body: 'This form. A few minutes.' },
  { title: 'Choose a time', body: 'Book your diagnostic on our calendar.' },
  { title: 'Share your business context', body: 'A short questionnaire before the call, so the conversation is productive.' },
];

export default function DiagnosticPage() {
  return (
    <FormShell>
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <aside className="lg:sticky lg:top-10 lg:self-start">
          <FormIntro label={SALES_OPS.name} headline="Request Your Sales Operations Diagnostic">
            <p>Tell us about your business and the challenges affecting your sales process.</p>
            <p>We’ll review your information to understand where improvements may be needed and determine the appropriate next step.</p>
          </FormIntro>
          <FormSteps steps={STEPS} />
        </aside>
        <DiagnosticForm />
      </div>
    </FormShell>
  );
}
