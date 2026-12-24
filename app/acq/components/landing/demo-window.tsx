'use client';

import { RotateCcw } from 'lucide-react';
import { useInView, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

import { cn } from '@/lib/utils';

/**
 * Plays a demonstration once when it scrolls into view, then rests on the
 * finished state. Nothing loops, so there is nothing to pause. Visitors who
 * prefer reduced motion get the finished state straight away.
 */
export function usePlayOnce(steps: number, stepMs = 520): { ref: RefObject<HTMLDivElement | null>; step: number; done: boolean; replay: () => void } {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      const now = setTimeout(() => setStep(steps), 0);
      return () => clearTimeout(now);
    }
    const timers = Array.from({ length: steps }, (_, i) => setTimeout(() => setStep(i + 1), 280 + i * stepMs));
    return () => timers.forEach(clearTimeout);
  }, [inView, reduced, run, steps, stepMs]);

  const replay = useCallback(() => {
    setStep(0);
    setRun((n) => n + 1);
  }, []);

  return { ref, step, done: step >= steps, replay };
}

/** Entrance used inside demonstrations. */
export const reveal = (on: boolean) =>
  cn('transition-[opacity,transform,filter] duration-500 ease-out', on ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-2 opacity-0 blur-[3px]');

/** Product window around a demonstration. */
export function DemoWindow({
  title,
  done,
  replay,
  children,
  className,
}: {
  title: string;
  done: boolean;
  replay: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('da-panel overflow-hidden rounded-3xl text-left', className)}>
      <div className="flex min-h-14 items-center justify-between gap-3 border-b border-[#9a88fc]/12 py-2 pr-2 pl-5 sm:pl-6">
        <p className="da-display min-w-0 text-[15px] font-semibold text-white">{title}</p>
        <div className="flex shrink-0 items-center gap-1">
          <span className="text-xs text-[#aaa4c4]">Illustrative example</span>
          <button
            type="button"
            onClick={replay}
            aria-label={`Replay: ${title}`}
            className={cn(
              'flex size-10 items-center justify-center rounded-xl text-[#c3b6fe] transition-[opacity,background-color,color] outline-none hover:bg-[#9a88fc]/12 hover:text-white focus-visible:ring-2 focus-visible:ring-[#9a88fc]',
              done ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
          >
            <RotateCcw className="size-4" aria-hidden />
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
