import { permanentRedirect } from 'next/navigation';

import { CAPABILITIES_PATH } from '@/lib/site/corporate';

/**
 * divineacquisition.io/ai-engineering used to show the AI engineering offer
 * (shared with the acq.divineacquisition.io campaign, which still renders it
 * from app/acq/page.tsx). The corporate site publishes no pricing or payment
 * terms, so the old address now points at the capabilities page.
 */
export default function AiEngineeringPage() {
  permanentRedirect(CAPABILITIES_PATH);
}
