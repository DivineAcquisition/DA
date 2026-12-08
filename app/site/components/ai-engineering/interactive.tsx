"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  CircleDashed,
  Clock,
  Eye,
  Loader2,
  Play,
  Plus,
} from "lucide-react";

import {
  AI_CAPABILITIES,
  AI_CONCEPTS,
  AI_FAQ,
  AI_FUNCTIONS,
  AI_VSL,
  APPLY_ANCHOR,
  type Concept,
  type ConceptDemo,
} from "@/lib/site/ai-engineering";
import { cn } from "@/lib/utils";

import { useCycle, useInViewOnce, useSequence } from "../motion";

/*
 * The moving parts of the AI engineering page: the presentation frame, the
 * operations workspace, the business-function explorer, the concept gallery
 * and the FAQ. Every interface here runs on synthetic data and says so.
 */

/* ------------------------------------------------------------------------ */
/* Shared                                                                    */
/* ------------------------------------------------------------------------ */

type Status = ConceptDemo["rows"][number]["status"];

const STATUS: Record<
  Status,
  { label: string; className: string; icon: React.ReactNode }
> = {
  done: {
    label: "Done",
    className: "border-[#52d6a4]/30 bg-[#52d6a4]/10 text-[#a7f3d0]",
    icon: <Check className="size-3" aria-hidden />,
  },
  running: {
    label: "Running",
    className: "border-[#9a88fc]/35 bg-[#5a23fc]/15 text-[#d9d0ff]",
    icon: (
      <Loader2
        className="size-3 animate-spin motion-reduce:animate-none"
        aria-hidden
      />
    ),
  },
  review: {
    label: "In review",
    className: "border-[#f0b45c]/30 bg-[#f0b45c]/10 text-[#fcd9a4]",
    icon: <Eye className="size-3" aria-hidden />,
  },
  queued: {
    label: "Queued",
    className: "border-white/15 bg-white/5 text-white/60",
    icon: <Clock className="size-3" aria-hidden />,
  },
};

function StatusChip({ status }: { status: Status }) {
  const s = STATUS[status];
  return (
    <span
      className={cn(
        "da-mono inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] tracking-[0.08em] uppercase",
        s.className,
      )}
    >
      {s.icon}
      {s.label}
    </span>
  );
}

/** A window frame for the illustrative interfaces: three dots, a title and a live marker. */
function AppWindow({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("da-panel relative overflow-hidden rounded-2xl", className)}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#9a88fc]/15 bg-[#120f1b] px-4 py-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
          </span>
          <span className="text-[13px] font-medium text-white/85">{title}</span>
        </div>
        <span className="da-mono inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-white/45 uppercase">
          <span aria-hidden className="relative flex size-1.5">
            <span className="da-pulse-dot absolute inset-0 rounded-full bg-[#52d6a4]" />
            <span className="relative size-1.5 rounded-full bg-[#52d6a4]" />
          </span>
          Sample data
        </span>
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* 01 · The presentation                                                     */
/* ------------------------------------------------------------------------ */

/**
 * The founder presentation. With a player URL it plays inline after a click
 * (nothing loads before then). Without one it shows the chapters and says the
 * recording is coming, rather than a play button that does nothing.
 */
export function PresentationFrame({ videoUrl }: { videoUrl: string | null }) {
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);
  const auto = useCycle(AI_VSL.chapters.length, 2600, !videoUrl, 0);
  const active = videoUrl ? chapter : auto;

  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute inset-x-8 -bottom-8 top-10 rounded-[2rem] bg-[#5a23fc]/25 blur-3xl"
      />
      <div className="da-panel-violet relative overflow-hidden rounded-[24px] p-1.5 sm:p-2">
        <div
          className={cn(
            "relative overflow-hidden rounded-[18px] bg-[#0b0a11]",
            videoUrl && playing
              ? "aspect-video"
              : "aspect-[4/3] sm:aspect-video",
          )}
        >
          {videoUrl && playing ? (
            <iframe
              src={videoUrl}
              title={AI_VSL.title}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          ) : (
            <>
              <div
                aria-hidden
                className="da-grid absolute inset-0 opacity-70"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_45%,rgba(90,35,252,0.35)_0%,transparent_70%)]"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-8 text-center">
                <p className="da-mono text-[10px] tracking-[0.22em] text-[#c3b6fe]/80 uppercase">
                  {AI_VSL.eyebrow}
                </p>
                <p className="da-display da-gradient-text mt-3 text-2xl font-semibold sm:text-4xl">
                  Engineering Intelligence Into Business
                </p>
                {videoUrl ? (
                  <button
                    type="button"
                    onClick={() => setPlaying(true)}
                    className="da-btn-primary mt-6 inline-flex size-16 items-center justify-center rounded-full text-white outline-none focus-visible:ring-2 focus-visible:ring-[#c3b6fe] sm:size-20"
                    aria-label={`Play: ${AI_VSL.title}`}
                  >
                    <Play
                      className="relative z-[1] ml-1 size-6 fill-current sm:size-7"
                      aria-hidden
                    />
                  </button>
                ) : (
                  <p className="mt-5 max-w-md text-[13px] leading-relaxed text-white/60 sm:text-sm">
                    {AI_VSL.pending}
                  </p>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/70 to-transparent px-4 pt-10 pb-3 sm:px-5">
                <span className="da-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                  {AI_VSL.meta}
                </span>
                <span className="da-mono text-[10px] tracking-[0.16em] text-white/60">
                  {AI_VSL.runtime}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <ol className="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {AI_VSL.chapters.map((item, index) => (
          <li key={item.at}>
            <button
              type="button"
              onClick={() => setChapter(index)}
              aria-current={active === index ? "step" : undefined}
              className={cn(
                "h-full w-full rounded-xl border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]",
                active === index
                  ? "border-[#9a88fc]/45 bg-[#1e1930]"
                  : "border-[#9a88fc]/12 bg-[#13111b] hover:border-[#9a88fc]/30",
              )}
            >
              <span className="da-mono block text-[10px] tracking-[0.1em] text-[#9a88fc]">
                {item.at}
              </span>
              <span className="mt-1 block text-[13px] leading-snug font-medium text-white/85">
                {item.title}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p
        aria-live="polite"
        className="relative mt-3 min-h-[1.5rem] text-center text-[13px] text-white/55"
      >
        {AI_VSL.chapters[active]?.body}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* 03 · The operations workspace                                             */
/* ------------------------------------------------------------------------ */

function laneStatus(state: string): Status {
  if (state === "Delivered") return "done";
  if (state === "Running") return "running";
  return "review";
}

/** Counts up and fills its progress bars the first time it scrolls into view. */
export function OperationsWorkspace() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInViewOnce(ref, 0.35);
  const step = useSequence(seen, 20, 60);
  const ratio = step / 20;
  const { workspace } = AI_CAPABILITIES;

  return (
    <div ref={ref}>
      <AppWindow title={workspace.title}>
        <div className="grid grid-cols-3 divide-x divide-[#9a88fc]/12 border-b border-[#9a88fc]/12">
          {workspace.metrics.map((metric) => (
            <div key={metric.label} className="px-4 py-4 sm:px-5">
              <p className="da-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">
                {metric.label}
              </p>
              <p className="da-display mt-1.5 text-2xl font-semibold text-white tabular-nums sm:text-3xl">
                {String(Math.round(metric.value * ratio)).padStart(2, "0")}
              </p>
            </div>
          ))}
        </div>
        <ul className="space-y-2.5 p-4 sm:p-5">
          {workspace.lanes.map((lane) => (
            <li
              key={lane.name}
              className="rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">{lane.name}</p>
                  <p className="mt-0.5 truncate text-[12px] text-white/45">
                    {lane.detail}
                  </p>
                </div>
                <StatusChip status={laneStatus(lane.state)} />
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5a23fc] to-[#c3b6fe] transition-[width] duration-700 ease-out"
                  style={{ width: `${Math.round(lane.progress * ratio)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </AppWindow>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* 04 · Business functions                                                   */
/* ------------------------------------------------------------------------ */

/** Arrow keys move between tabs, as the WAI-ARIA tabs pattern expects. */
function onTabKeys(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  count: number,
  select: (next: number) => void,
) {
  const keys: Record<string, number> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
  };
  let next: number | null = null;
  if (event.key in keys) next = (index + keys[event.key] + count) % count;
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = count - 1;
  if (next === null) return;
  event.preventDefault();
  select(next);
  const list = event.currentTarget.parentElement;
  list?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
}

export function FunctionExplorer() {
  const [index, setIndex] = useState(3);
  const base = useId();
  const { functions } = AI_FUNCTIONS;
  const current = functions[index];

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      <div
        role="tablist"
        aria-label="Business functions"
        aria-orientation="vertical"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:flex-col"
      >
        {functions.map((fn, i) => (
          <button
            key={fn.key}
            id={`${base}-tab-${fn.key}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls={`${base}-panel`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
            onKeyDown={(event) =>
              onTabKeys(event, i, functions.length, setIndex)
            }
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[15px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc] lg:w-full",
              i === index
                ? "border-[#9a88fc]/45 bg-[#1e1930] text-white shadow-[0_0_40px_-18px_rgba(154,136,252,0.9)]"
                : "border-[#9a88fc]/12 bg-[#13111b] text-white/60 hover:border-[#9a88fc]/30 hover:text-white",
            )}
          >
            <span className="flex items-center gap-3">
              <span className="da-mono text-[11px] text-[#9a88fc]">
                0{i + 1}
              </span>
              {fn.label}
            </span>
            <span
              aria-hidden
              className={cn(
                "hidden size-1.5 rounded-full lg:block",
                i === index ? "bg-[#c3b6fe]" : "bg-transparent",
              )}
            />
          </button>
        ))}
      </div>

      <div
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${current.key}`}
        className="da-panel-violet relative min-h-[340px] overflow-hidden rounded-[24px] p-6 sm:p-9"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <p className="da-mono text-[11px] tracking-[0.18em] text-[#c3b6fe]/80 uppercase">
              {current.label}
            </p>
            <h3 className="da-display da-gradient-text-soft mt-3 max-w-xl text-2xl leading-tight font-semibold sm:text-[2rem]">
              {current.headline}
            </h3>
            <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
              {current.items.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 rounded-xl border border-[#9a88fc]/15 bg-[#15121f] px-4 py-3.5"
                >
                  <span className="da-icon-tile flex size-7 shrink-0 items-center justify-center rounded-lg">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  <span className="text-[15px] text-white/90">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
        <p className="mt-8 border-t border-[#9a88fc]/15 pt-5 text-sm text-white/55">
          {AI_FUNCTIONS.note}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* 07 · Concept gallery                                                      */
/* ------------------------------------------------------------------------ */

function ConceptPreview({ concept }: { concept: Concept }) {
  const { demo } = concept;
  const logStep = useCycle(demo.log.length, 2200, true, demo.log.length - 1);
  return (
    <AppWindow title={demo.app} className="h-full">
      <div className="grid grid-cols-3 divide-x divide-[#9a88fc]/12 border-b border-[#9a88fc]/12">
        {demo.metrics.map((metric) => (
          <div key={metric.label} className="px-3 py-3.5 sm:px-4">
            <p className="da-mono truncate text-[9px] tracking-[0.12em] text-white/45 uppercase sm:text-[10px]">
              {metric.label}
            </p>
            <p className="da-display mt-1 text-xl font-semibold text-white tabular-nums sm:text-2xl">
              {metric.value}
            </p>
          </div>
        ))}
      </div>
      <ul className="divide-y divide-[#9a88fc]/10">
        {demo.rows.map((row) => (
          <li
            key={row.name}
            className="flex items-center justify-between gap-3 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white/90">
                {row.name}
              </p>
              <p className="truncate text-[12px] text-white/45">{row.meta}</p>
            </div>
            <StatusChip status={row.status} />
          </li>
        ))}
      </ul>
      <div className="border-t border-[#9a88fc]/12 bg-[#0f0d16] px-4 py-3">
        <p className="da-mono text-[10px] tracking-[0.14em] text-white/40 uppercase">
          Activity
        </p>
        <ul className="mt-2 space-y-1.5" aria-live="off">
          {demo.log.map((entry, index) => (
            <li
              key={entry}
              className={cn(
                "flex items-center gap-2 text-[12px] transition-opacity duration-300",
                index <= logStep
                  ? "text-white/70 opacity-100"
                  : "text-white/30 opacity-60",
              )}
            >
              {index <= logStep ? (
                <Check className="size-3 shrink-0 text-[#52d6a4]" aria-hidden />
              ) : (
                <CircleDashed
                  className="size-3 shrink-0 text-white/30"
                  aria-hidden
                />
              )}
              <span className="truncate">{entry}</span>
            </li>
          ))}
        </ul>
      </div>
    </AppWindow>
  );
}

export function ConceptExplorer() {
  const [index, setIndex] = useState(0);
  const base = useId();
  const { concepts } = AI_CONCEPTS;
  const current = concepts[index];

  return (
    <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch">
      <div
        role="tablist"
        aria-label="Project concepts"
        aria-orientation="vertical"
        className="space-y-2.5"
      >
        {concepts
          .map((concept, i) => (
            <button
              key={concept.key}
              id={`${base}-tab-${concept.key}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls={`${base}-panel`}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              onKeyDown={(event) =>
                onTabKeys(event, i, concepts.length, setIndex)
              }
              className={cn(
                "group w-full rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc] sm:p-5",
                i === index
                  ? "border-[#9a88fc]/45 bg-[#1b1729] shadow-[0_0_50px_-24px_rgba(154,136,252,0.9)]"
                  : "border-[#9a88fc]/12 bg-[#13111b] hover:border-[#9a88fc]/30",
              )}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="da-mono text-[10px] tracking-[0.18em] text-[#9a88fc] uppercase">
                  Project concept {concept.index}
                </span>
                <span className="da-mono text-[11px] text-white/55">
                  <span className="text-white/35">Indicative </span>
                  <span
                    className={cn(
                      i === index ? "text-[#d9d0ff]" : "text-white/70",
                    )}
                  >
                    {concept.investment}
                  </span>
                </span>
              </div>
              <p
                className={cn(
                  "da-display mt-2 text-lg font-semibold tracking-tight",
                  i === index ? "text-white" : "text-white/80",
                )}
              >
                {concept.name}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-white/55">
                {concept.summary}
              </p>
            </button>
          ))
          .flatMap((button, i) =>
            // On phones the preview opens right under the chosen concept; the
            // column beside the list takes over from lg up.
            i === index
              ? [
                  button,
                  <div
                    key={`${concepts[i].key}-inline`}
                    className="pb-2 lg:hidden"
                  >
                    <ConceptPreview concept={concepts[i]} />
                  </div>,
                ]
              : [button],
          )}
      </div>
      <div
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${current.key}`}
        className="lg:sticky lg:top-28 lg:self-start"
      >
        <div className="hidden lg:block">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.key}
              initial={{ opacity: 0, y: 10, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <ConceptPreview concept={current} />
            </motion.div>
          </AnimatePresence>
        </div>
        <a
          href={APPLY_ANCHOR}
          className="da-btn-ghost mt-4 flex h-12 items-center justify-center gap-2 rounded-xl text-[15px] font-medium text-white"
        >
          Discuss a project like this
        </a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* 10 · FAQ                                                                  */
/* ------------------------------------------------------------------------ */

export function FaqList() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <ul className="divide-y divide-[#9a88fc]/15 rounded-2xl border border-[#9a88fc]/15 bg-[#13111b]">
      {AI_FAQ.items.map((item, index) => {
        const expanded = open === index;
        return (
          <li key={item.q}>
            <h3>
              <button
                type="button"
                id={`${base}-q-${index}`}
                aria-expanded={expanded}
                aria-controls={`${base}-a-${index}`}
                onClick={() => setOpen(expanded ? null : index)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left outline-none focus-visible:bg-[#1b1729] sm:px-6"
              >
                <span className="da-display text-base font-medium text-white sm:text-lg">
                  {item.q}
                </span>
                <Plus
                  className={cn(
                    "size-5 shrink-0 text-[#c3b6fe] transition-transform duration-200",
                    expanded && "rotate-45",
                  )}
                  aria-hidden
                />
              </button>
            </h3>
            <div
              id={`${base}-a-${index}`}
              role="region"
              aria-labelledby={`${base}-q-${index}`}
              hidden={!expanded}
            >
              <p className="px-5 pb-5 text-[15px] leading-relaxed text-[#aaa4c4] sm:px-6">
                {item.a}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
