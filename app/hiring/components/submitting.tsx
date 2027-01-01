import type { ReactNode } from 'react';

/** The live state of a submitting application. */
export function SubmittingLine({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className="live-pulse size-2 rounded-full bg-[#5140a9]" />
      <span className="live-shimmer-text">{children}</span>
    </span>
  );
}
