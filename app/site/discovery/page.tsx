import type { Metadata } from 'next';

import { DiscoveryForm } from '../components/discovery-form';
import { FormIntro, FormShell } from '../components/form-shell';

export const metadata: Metadata = {
  title: { absolute: 'Help Us Understand Your Sales Operation | Divine Acquisition™' },
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ ref?: string | string[] }> };

export default async function DiscoveryPage({ searchParams }: Props) {
  const raw = (await searchParams).ref;
  const ref = typeof raw === 'string' && /^[a-zA-Z0-9-]{8,64}$/.test(raw) ? raw : null;

  return (
    <FormShell>
      <div className="mx-auto max-w-3xl">
        <FormIntro label="Pre-discovery questionnaire" headline="Help Us Understand Your Sales Operation">
          <p>The more context we have about your current sales process, the more productive our conversation can be.</p>
          <p>You don’t need perfect numbers. Share what you know, and indicate when a figure is an estimate.</p>
        </FormIntro>
        <div className="mt-10">
          <DiscoveryForm inquiryId={ref} />
        </div>
      </div>
    </FormShell>
  );
}
