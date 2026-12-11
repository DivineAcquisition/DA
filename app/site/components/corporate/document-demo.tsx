'use client';

import { FileText, ScanText, Tag } from 'lucide-react';

import { cn } from '@/lib/utils';

import { DemoShell, finished, reached, useDemoEngine, useDemoVisibility, type DemoStep, type EngineState } from './demo-engine';
import { ConfidenceMeter, MonoLabel, StateChip, type ChipState } from './parts';

/*
 * Demonstration A: intelligent document processing. A synthetic supplier
 * invoice is read, checked against business context, flagged when its PO
 * reference does not match, and resolved by a human reviewer.
 */

const STEPS: readonly DemoStep[] = [
  {
    id: 'intake',
    label: 'Document intake',
    detail: 'The invoice arrives in the accounts payable inbox. The file is received, its type is checked and a processing record is opened.',
    duration: 1100,
    trace: 'Document received · INV-20418.pdf · 2 pages',
  },
  {
    id: 'context',
    label: 'Business context retrieval',
    detail: 'The system retrieves the supplier record, open purchase orders and payment terms it is permitted to read, so extraction can be checked against known facts.',
    duration: 1300,
    trace: 'Context retrieved · supplier record, open POs, payment terms',
  },
  {
    id: 'extract',
    label: 'Information extraction',
    detail: 'Fields are read from the document, each with a confidence indicator. Low-confidence values are never silently accepted.',
    duration: 1700,
    trace: 'Fields extracted · 6 of 6 with confidence indicators',
  },
  {
    id: 'classify',
    label: 'Classification',
    detail: 'The document is classified (supplier invoice, accounts payable) to select the right validation rules and workflow.',
    duration: 1000,
    trace: 'Classified · supplier invoice · accounts payable',
  },
  {
    id: 'validate',
    label: 'Validation',
    detail: 'Extracted values are checked against business rules and records. Here the PO reference does not match any open purchase order for this supplier.',
    duration: 1300,
    trace: 'Validation passed',
    exception: { trace: 'Exception · PO reference PO-7731 not found · closest open PO-7713' },
  },
  {
    id: 'review',
    label: 'Human review',
    detail: 'The exception is routed to an accountable reviewer with the evidence. Nothing proceeds until a person decides.',
    duration: 2400,
    trace: 'Reviewed',
    approval: {
      actor: 'Accounts payable reviewer',
      prompt: 'Confirm PO-7713 as the correct reference?',
      detail: 'Digits appear transposed: invoice shows PO-7731; the open PO for this supplier and amount is PO-7713.',
      approveLabel: 'Confirm correction',
      rejectLabel: 'Return to supplier',
      approveTrace: 'Reviewer confirmed PO-7713 · correction recorded',
      rejectTrace: 'Returned to supplier with note · corrected PO reference requested',
    },
  },
  {
    id: 'record',
    label: 'Structured record preparation',
    detail: 'A structured record is prepared from the validated fields, linked to the purchase order and to the review decision.',
    duration: 1200,
    trace: 'Record prepared · linked to PO-7713 and review decision',
  },
  {
    id: 'complete',
    label: 'Workflow completion',
    detail: 'The record is routed to the payment approval queue. Every step, value and decision stays in the audit trail.',
    duration: 1000,
    trace: 'Routed to payment approval queue · audit logged',
  },
];

type Field = { label: string; value: string; level: 'high' | 'medium' | 'low' };

const FIELDS: Field[] = [
  { label: 'Supplier', value: 'Northwind Supply Co.', level: 'high' },
  { label: 'Invoice no.', value: 'INV-20418', level: 'high' },
  { label: 'Invoice date', value: '04 Mar', level: 'high' },
  { label: 'PO reference', value: 'PO-7731', level: 'medium' },
  { label: 'Amount due', value: '4,860.00', level: 'high' },
  { label: 'Terms', value: 'Net 30', level: 'medium' },
];

const CHECKS = ['Supplier on file', 'Totals reconcile', 'PO reference matches', 'Duplicate check'];

function SyntheticInvoice({ state }: { state: EngineState }) {
  const scanning = state.statuses[2] === 'active';
  const received = reached(state, 0);
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border bg-[#f4f2fb] p-3.5 text-[#1b1830] transition-opacity duration-500',
        received ? 'border-[#9a88fc]/30 opacity-100' : 'border-transparent opacity-50',
      )}
    >
      {scanning ? (
        <span aria-hidden className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-[#5a23fc]/0 via-[#5a23fc]/15 to-[#5a23fc]/0" />
      ) : null}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold">Northwind Supply Co.</p>
          <p className="text-[9.5px] text-[#1b1830]/55">Synthetic supplier · sample document</p>
        </div>
        <p className="da-mono shrink-0 text-[10px] font-semibold tracking-[0.1em]">INVOICE</p>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
        <dt className="text-[#1b1830]/55">Invoice no.</dt>
        <dd className="da-mono text-right">INV-20418</dd>
        <dt className="text-[#1b1830]/55">PO reference</dt>
        <dd className={cn('da-mono text-right', state.statuses[4] === 'exception' && 'rounded bg-[#f0b45c]/40')}>PO-7731</dd>
        <dt className="text-[#1b1830]/55">Terms</dt>
        <dd className="da-mono text-right">Net 30</dd>
      </dl>
      <div aria-hidden className="mt-3 space-y-1.5 border-t border-[#1b1830]/10 pt-2.5">
        {[0.82, 0.64, 0.74].map((w) => (
          <div key={w} className="flex items-center justify-between gap-3">
            <span className="h-1.5 rounded-full bg-[#1b1830]/15" style={{ width: `${w * 60}%` }} />
            <span className="h-1.5 w-10 rounded-full bg-[#1b1830]/15" />
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-between border-t border-[#1b1830]/10 pt-2 text-[10.5px] font-semibold">
        <span>Amount due</span>
        <span className="da-mono">4,860.00</span>
      </div>
    </div>
  );
}

function checkState(state: EngineState, index: number): ChipState {
  if (!finished(state, 4)) return state.statuses[4] === 'active' ? 'running' : 'queued';
  if (index !== 2) return 'passed';
  return state.statuses[4] === 'resolved' ? 'resolved' : state.decisions.review === 'rejected' ? 'rejected' : 'exception';
}

function DocumentVisual({ state }: { state: EngineState }) {
  const extracting = state.statuses[2] === 'active';
  const extracted = finished(state, 2);
  const corrected = state.decisions.review === 'approved';
  const returned = state.decisions.review === 'rejected';

  return (
    <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="min-w-0 space-y-3">
        <MonoLabel className="flex items-center gap-1.5">
          <FileText className="size-3" aria-hidden /> Source document
        </MonoLabel>
        <SyntheticInvoice state={state} />
        <div className="flex flex-wrap items-center gap-2">
          <span className="da-mono inline-flex items-center gap-1 text-[10px] tracking-[0.1em] text-white/45 uppercase">
            <Tag className="size-3" aria-hidden /> Class
          </span>
          {finished(state, 3) ? (
            <span className="da-enter rounded-md border border-[#9a88fc]/25 bg-[#1c1828] px-2 py-0.5 text-[11.5px] text-white/80">
              Supplier invoice · Accounts payable
            </span>
          ) : (
            <span className="text-[11.5px] text-white/35">{state.statuses[3] === 'active' ? 'Classifying…' : 'Pending'}</span>
          )}
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        <MonoLabel className="flex items-center gap-1.5">
          <ScanText className="size-3" aria-hidden /> Extracted fields
        </MonoLabel>
        <ul className="divide-y divide-[#9a88fc]/10 rounded-xl border border-[#9a88fc]/12 bg-[#110f19]">
          {FIELDS.map((field, index) => {
            const shown = extracted || (extracting && index < 3);
            const isPo = field.label === 'PO reference';
            const flagged = isPo && (state.statuses[4] === 'exception' || returned);
            return (
              <li key={field.label} className={cn('flex min-w-0 items-center gap-2 px-3 py-2', flagged && 'bg-[#f0b45c]/[0.07]')}>
                <span className="w-[74px] shrink-0 text-[11px] text-white/45">{field.label}</span>
                <span className="da-mono min-w-0 flex-1 truncate text-[11.5px] text-white/90">
                  {shown ? (
                    isPo && corrected ? (
                      <>
                        <s className="text-white/35">PO-7731</s> PO-7713
                      </>
                    ) : (
                      field.value
                    )
                  ) : (
                    <span aria-hidden className={cn('inline-block h-2 w-16 rounded-full', extracting ? 'da-skeleton' : 'bg-white/8')} />
                  )}
                  {!shown ? <span className="sr-only">Not yet extracted</span> : null}
                </span>
                {shown ? isPo && corrected ? <StateChip state="resolved" label="Confirmed" /> : <ConfidenceMeter level={field.level} /> : null}
              </li>
            );
          })}
        </ul>
        <div>
          <MonoLabel className="mb-1.5">Validation</MonoLabel>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {CHECKS.map((check, index) => (
              <li key={check} className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[#15131f] px-2.5 py-1.5">
                <span className="min-w-0 truncate text-[11.5px] text-white/70">{check}</span>
                <StateChip state={checkState(state, index)} label={checkState(state, index) === 'resolved' ? 'Resolved' : undefined} />
              </li>
            ))}
          </ul>
        </div>
        {finished(state, 6) ? (
          <p className="da-enter rounded-lg border border-[#52d6a4]/25 bg-[#52d6a4]/[0.06] px-3 py-2 text-[12px] text-[#d1fae5]">
            Structured record ready · linked to PO-7713 and the reviewer’s decision
          </p>
        ) : returned ? (
          <p className="da-enter rounded-lg border border-[#f87171]/25 bg-[#f87171]/[0.06] px-3 py-2 text-[12px] text-[#fecaca]">
            Not processed · returned to supplier with a request for the correct PO reference
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function DocumentDemo() {
  const { ref, inView } = useDemoVisibility();
  const engine = useDemoEngine({ id: 'document', steps: STEPS, active: inView });
  return (
    <div ref={ref}>
      <DemoShell
        title="Document processing · Invoice INV-20418"
        engine={engine}
        label="Illustrative simulation of intelligent document processing with synthetic data"
      >
        <DocumentVisual state={engine.state} />
      </DemoShell>
    </div>
  );
}
