'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/** Honour the visitor's reduced-motion setting for every motion component on the careers site. */
export function CareersMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
