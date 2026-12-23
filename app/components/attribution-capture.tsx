'use client';

import { useEffect } from 'react';

import { captureAttributionVisit } from '@/lib/attribution/client';

/**
 * Records first touch, last touch and the YouTube video journey in the
 * first-party `da_attr` cookie (shared across *.divineacquisition.io).
 * Renders nothing.
 */
export function AttributionCapture() {
  useEffect(() => {
    captureAttributionVisit();
  }, []);
  return null;
}
