import Link from 'next/link';
import type { ReactNode } from 'react';
import { Pill, Section, Stat, type Tone } from '../components/desk';
import { RANGE_PRESETS } from '@/lib/acq-dashboard/range';
import type {
  ChannelRow,
  DashboardData,
  FunnelStep,
  JourneyRow,
  StatusBreakdown,
  UpcomingRow,
  VideoRow,
} from '@/lib/acq-dashboard/types';

/** Presentation only: every number is computed in lib/acq-dashboard. */

const usd = (value: number) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const pct = (value: number | null) => (value === null ? '—' : `${Math.round(value * 100)}%`);
const whenAt = (iso: string) =>
  new Date(iso).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    timeZoneName: 'short',
  });

export function RangePicker({
  preset,
  from,
  to,
  basePath = '/workspace/acquisition',
}: {
  preset: string;
  from: string;
  to: string;
  basePath?: string;
}) {
  const input =
    'h-9 rounded-lg border border-white/[0.12] bg-[#100f18] px-2.5 text-sm text-white focus:border-brand-400/60 focus:outline-none';
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      <nav aria-label="Date range" className="flex gap-1 text-sm">
        {RANGE_PRESETS.map((candidate) => (
          <Link
            key={candidate.preset}
            href={`${basePath}?range=${candidate.preset}`}
            aria-current={preset === candidate.preset ? 'page' : undefined}
            className={`rounded-lg px-3 py-1.5 ${preset === candidate.preset ? 'bg-brand-500/20 text-white' : 'text-neutral-400 hover:text-white'}`}
          >
            {candidate.label.replace('Last ', '')}
          </Link>
        ))}
      </nav>
      <form method="GET" action={basePath} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="range" value="custom" />
        <label className="flex items-center gap-1.5 text-xs text-neutral-500">
          From
          <input type="date" name="from" defaultValue={from.slice(0, 10)} className={input} />
        </label>
        <label className="flex items-center gap-1.5 text-xs text-neutral-500">
          To
          <input type="date" name="to" defaultValue={to.slice(0, 10)} className={input} />
        </label>
        <button
          type="submit"
          className={`rounded-lg border border-white/[0.12] px-3 py-1.5 text-sm transition-colors hover:text-white ${preset === 'custom' ? 'bg-brand-500/20 text-white' : 'text-neutral-400'}`}
        >
          Apply
        </button>
      </form>
    </div>
  );
}

export function KpiRow({ data }: { data: DashboardData }) {
  const { kpis } = data;
  return (
    <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Stat label="New leads" value={kpis.newLeads} hint={`${kpis.formSubmissions} assessment forms`} />
      <Stat label="Assessments booked" value={kpis.assessmentsBooked} />
      <Stat label="Show rate" value={pct(kpis.showRate)} hint="showed vs no-show" />
      <Stat label="Demos booked" value={kpis.demosBooked} />
      <Stat label="Proposals sent" value={kpis.proposalsSent} />
      <Stat label="Won deals" value={kpis.wonDeals} />
      <Stat label="Won revenue" value={usd(kpis.wonRevenue)} hint="signed values only" />
      <Stat label="Cash collected" value={usd(kpis.cashCollected)} hint="net collected" />
    </div>
  );
}

export function Funnel({ steps }: { steps: FunnelStep[] }) {
  const max = Math.max(1, ...steps.map((step) => step.count));
  return (
    <ol className="space-y-2.5">
      {steps.map((step) => (
        <li key={step.label}>
          <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
            <span className="text-neutral-300">{step.label}</span>
            <span className="tabular-nums text-white">
              {step.count}
              {step.fromPrevious !== null ? (
                <span className="ml-2 text-xs text-neutral-500">{pct(step.fromPrevious)} of previous</span>
              ) : null}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.05]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500/80 to-brand-300/80"
              style={{ width: `${Math.max(step.count > 0 ? 4 : 0, (step.count / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-[0.08em] text-neutral-500">
            {head.map((label, index) => (
              <th key={label} className={`pb-2 font-medium ${index === 0 ? '' : 'pl-3 text-right'}`}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">{children}</tbody>
      </table>
    </div>
  );
}

const cell = 'py-2 pl-3 text-right tabular-nums text-neutral-300';

export function ChannelTable({ rows }: { rows: ChannelRow[] }) {
  return (
    <Table head={['Channel', 'Leads', 'Assessments', 'Showed', 'Won', 'Revenue']}>
      {rows.map((row) => (
        <tr key={row.channel}>
          <td className="py-2 text-white">{row.channel}</td>
          <td className={cell}>{row.leads}</td>
          <td className={cell}>{row.assessments}</td>
          <td className={cell}>{row.showed}</td>
          <td className={cell}>{row.won}</td>
          <td className={cell}>{row.revenue ? usd(row.revenue) : '—'}</td>
        </tr>
      ))}
    </Table>
  );
}

export function VideoTable({ rows }: { rows: VideoRow[] }) {
  return (
    <Table head={['Video', 'Views', 'Leads', 'Assessments', 'Showed', 'Won', 'Revenue']}>
      {rows.map((row) => (
        <tr key={row.videoId}>
          <td className="max-w-[260px] py-2 pr-2">
            <a
              href={`https://www.youtube.com/watch?v=${row.videoId}`}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-white underline-offset-2 hover:underline"
              title={row.title}
            >
              {row.title}
            </a>
          </td>
          <td className={cell}>{row.views === null ? '—' : row.views.toLocaleString('en-US')}</td>
          <td className={cell}>{row.leads}</td>
          <td className={cell}>{row.assessments}</td>
          <td className={cell}>{row.showed}</td>
          <td className={cell}>{row.won}</td>
          <td className={cell}>{row.revenue ? usd(row.revenue) : '—'}</td>
        </tr>
      ))}
    </Table>
  );
}

const OUTCOME_TONE: Record<string, Tone> = {
  Won: 'good',
  Lost: 'bad',
  'Proposal sent': 'brand',
  'Demo booked': 'brand',
  'Assessment showed': 'neutral',
  'Assessment booked': 'neutral',
};

export function JourneyList({ rows }: { rows: JourneyRow[] }) {
  return (
    <ul className="space-y-3">
      {rows.map((row, index) => (
        <li key={`${row.contactName}-${index}`} className="rounded-xl border border-white/[0.08] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-white">{row.contactName}</span>
            <Pill tone={OUTCOME_TONE[row.outcome] ?? 'neutral'}>{row.outcome}</Pill>
          </div>
          <ol className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-neutral-400">
            {row.videos.map((video, step) => (
              <li key={`${video.videoId}-${step}`} className="flex items-center gap-1.5">
                {step > 0 ? <span aria-hidden className="text-neutral-600">→</span> : null}
                <a
                  href={`https://www.youtube.com/watch?v=${video.videoId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 hover:text-white"
                >
                  {video.title}
                </a>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ul>
  );
}

export function StageValues({ rows }: { rows: DashboardData['stageValues'] }) {
  const max = Math.max(1, ...rows.map((row) => row.proposalValue));
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => (
        <li key={row.stage}>
          <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
            <span className="text-neutral-300">
              {row.stage} <span className="text-xs text-neutral-500">({row.open} open)</span>
            </span>
            <span className="tabular-nums text-white">{row.proposalValue ? usd(row.proposalValue) : '—'}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/[0.05]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500/70 to-emerald-300/70"
              style={{ width: `${(row.proposalValue / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function LossReasons({ rows }: { rows: DashboardData['lossReasons'] }) {
  if (!rows.length) return <p className="text-sm text-neutral-500">No lost deals in this range.</p>;
  return (
    <ul className="space-y-2">
      {rows.map((row) => (
        <li key={row.reason} className="flex items-center justify-between gap-2 text-sm">
          <span className="text-neutral-300">{row.reason}</span>
          <span className="tabular-nums text-white">{row.count}</span>
        </li>
      ))}
    </ul>
  );
}

const STATUS_TONE: Record<string, Tone> = {
  booked: 'neutral',
  confirmed: 'brand',
  showed: 'good',
  noshow: 'bad',
  cancelled: 'warn',
};

const STATUS_LABEL: Record<string, string> = {
  booked: 'Booked',
  confirmed: 'Confirmed',
  showed: 'Showed',
  noshow: 'No-show',
  cancelled: 'Cancelled',
};

export function StatusPills({ breakdown }: { breakdown: StatusBreakdown }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {(['booked', 'confirmed', 'showed', 'noshow', 'cancelled'] as const).map((status) => (
        <Pill key={status} tone={STATUS_TONE[status]}>
          {STATUS_LABEL[status]} {breakdown[status]}
        </Pill>
      ))}
    </div>
  );
}

export function UpcomingList({ rows }: { rows: UpcomingRow[] }) {
  if (!rows.length) return <p className="text-sm text-neutral-500">Nothing on the calendars yet.</p>;
  return (
    <ul className="divide-y divide-white/[0.05]">
      {rows.map((row, index) => (
        <li key={`${row.contactName}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm text-white">{row.contactName}</p>
            <p className="text-xs text-neutral-500">{whenAt(row.startTime)}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Pill tone={row.calendar === 'assessment' ? 'brand' : 'good'}>
              {row.calendar === 'assessment' ? 'Assessment' : 'Demo'}
            </Pill>
            {row.status === 'confirmed' ? <Pill tone="neutral">Confirmed</Pill> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

export { Section };
