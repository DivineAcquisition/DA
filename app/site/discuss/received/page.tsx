import type { Metadata } from 'next';

import { FormShell } from '../../components/form-shell';
import { ReceivedContent } from '../../components/project/received-content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Application Received | Divine Acquisition™' },
  robots: { index: false, follow: false },
};

export default function DiscussReceivedPage() {
  return (
    <FormShell>
      <ReceivedContent />
    </FormShell>
  );
}
