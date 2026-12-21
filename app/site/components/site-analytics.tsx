'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { captureAttribution, track } from './analytics';

/**
 * First-party measurement for the corporate site: records the visit's source
 * once per page load, a page view per route, and clicks on any element marked
 * `data-cta`. Honors Global Privacy Control and Do Not Track (inside `track`),
 * sends no personal data. Apollo visitor tracking is loaded separately by
 * `ApolloTracker` in the site layout.
 */
export function SiteAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    track('page_view');
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-cta]') : null;
      if (!target) return;
      track('cta_click', {
        cta: target.dataset.cta?.slice(0, 40) ?? '',
        placement: target.dataset.placement?.slice(0, 40) ?? '',
      });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
