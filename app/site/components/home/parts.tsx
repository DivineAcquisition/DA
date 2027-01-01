import type { ReactNode } from 'react';

import { OLD_ANCHORS } from '@/lib/site/home';

import { PageSection } from '../page-parts';

/** A homepage section. Its empty anchors keep the previous homepage's hash links landing on what replaced them. */
export function HomeSection({ id, ...props }: { id: keyof typeof OLD_ANCHORS; labelledBy?: string; className?: string; children: ReactNode }) {
  return <PageSection id={id} anchors={OLD_ANCHORS[id]} {...props} />;
}
