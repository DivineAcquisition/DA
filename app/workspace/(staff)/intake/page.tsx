import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Database, Inbox } from 'lucide-react';
import { loadIntake } from '@/lib/intake/data';
import { INTAKE_SOURCES, SOURCE_META, countBySource, easternTime, isIntakeSource, type IntakeRow } from '@/lib/intake/sources';
import { DeskHeader, Empty, Pill, Problem, Section, Stat } from '../components/desk';

export const metadata: Metadata = { title: 'Intake' };
export const dynamic = 'force-dynamic';

const HOUR = 60 * 60 * 1000;

function since(rows: IntakeRow[], hours: number, now: number) {
  return rows.filter((row) => now - Date.parse(row.receivedAt) <= hours * HOUR).length;
}

function IntakeItem({ row }: { row: IntakeRow }) {
  const meta = SOURCE_META[row.source];
  return (
    <li>
      <details className="panel group rounded-2xl">
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-medium text-white">{row.name}</span>
              {row.status ? <Pill tone="brand">{row.status.replace(/_/g, ' ')}</Pill> : null}
            </span>
            <span className="mt-0.5 block text-[13px] text-neutral-400">
              {row.form}
              {row.email ? <> · {row.email}</> : null}
              {row.company ? <> · {row.company}</> : null}
            </span>
          </span>
          <span className="grid justify-items-end text-right">
            <span className="text-[13px] tabular-nums text-neutral-300">{easternTime(row.receivedAt)}</span>
            <span className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-neutral-500">
              <Database className="size-3" aria-hidden />
              {row.storedIn}
            </span>
          </span>
        </summary>
        <div className="border-t border-white/[0.07] px-5 py-4">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {row.email ? (
              <div>
                <dt className="text-[11px] uppercase tracking-wide text-neutral-500">Email</dt>
                <dd className="mt-1 text-sm text-white">
                  <a href={`mailto:${row.email}`} className="underline-offset-2 hover:underline">
                    {row.email}
                  </a>
                </dd>
              </div>
            ) : null}
            {row.phone ? (
              <div>
                <dt className="text-[11px] uppercase tracking-wide text-neutral-500">Phone</dt>
                <dd className="mt-1 text-sm text-white">{row.phone}</dd>
              </div>
            ) : null}
            {row.details.map((detail, index) => (
              <div key={`${detail.label}-${index}`} className={detail.value.length > 80 ? 'sm:col-span-2' : undefined}>
                <dt className="text-[11px] uppercase tracking-wide text-neutral-500">{detail.label}</dt>
                <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-neutral-200">{detail.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3 text-[13px] text-neutral-400">
            <span>
              Stored in <span className="font-mono text-neutral-300">{row.storedIn}</span>
            </span>
            {row.href && meta.desk ? (
              <Link href={row.href} className="inline-flex items-center gap-1 text-brand-200 hover:text-white">
                Work it on {meta.desk.label}
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            ) : (
              <span>No desk works this form yet; it is kept here for reference.</span>
            )}
          </div>
        </div>
      </details>
    </li>
  );
}

export default async function IntakePage({ searchParams }: { searchParams: Promise<{ source?: string }> }) {
  const params = await searchParams;
  const source = isIntakeSource(params.source) ? params.source : null;
  const { data, partial, error } = await loadIntake();
  if (!data) return <Problem>{error}</Problem>;

  const counts = countBySource(data);
  const shown = source ? data.filter((row) => row.source === source) : data;
  // Rendered per request (force-dynamic), so the clock is read at request time.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  return (
    <div>
      <DeskHeader
        title="Intake"
        description="Every form filled out on the public sites, newest first, with the table it is stored in and the desk that works it. Nothing is copied: each submission stays in its own store, and decisions are still made on its desk."
      />

      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Last 24 hours" value={since(data, 24, now)} />
        <Stat label="Last 7 days" value={since(data, 24 * 7, now)} />
        <Stat label="Last 30 days" value={since(data, 24 * 30, now)} />
        <Stat label="On record" value={data.length} hint="Latest 200 per store" />
      </div>

      <nav aria-label="Form" className="mb-5 flex flex-wrap gap-1 text-sm">
        <Link
          href="/workspace/intake"
          aria-current={source === null ? 'page' : undefined}
          className={`rounded-lg px-3 py-1.5 ${source === null ? 'bg-brand-500/20 text-white' : 'text-neutral-400 hover:text-white'}`}
        >
          All <span className="tabular-nums text-neutral-500">{data.length}</span>
        </Link>
        {INTAKE_SOURCES.map((id) => (
          <Link
            key={id}
            href={`/workspace/intake?source=${id}`}
            aria-current={source === id ? 'page' : undefined}
            className={`rounded-lg px-3 py-1.5 ${source === id ? 'bg-brand-500/20 text-white' : 'text-neutral-400 hover:text-white'}`}
          >
            {SOURCE_META[id].label} <span className="tabular-nums text-neutral-500">{counts[id]}</span>
          </Link>
        ))}
      </nav>

      {partial.length > 0 ? (
        <p className="mb-4 rounded-xl border border-flag-warning/30 bg-flag-warning/10 px-4 py-3 text-sm text-flag-warning">
          Some stores did not load, so this list is incomplete: {partial.join(', ')}.
        </p>
      ) : null}

      {shown.length === 0 ? (
        <Empty>{source ? `No ${SOURCE_META[source].label.toLowerCase()} yet.` : 'No submissions yet. They appear here the moment a form is sent.'}</Empty>
      ) : (
        <ul className="grid gap-2">
          {shown.map((row) => (
            <IntakeItem key={row.key} row={row} />
          ))}
        </ul>
      )}

      <div className="mt-8">
        <Section title="Where each form is stored" icon={Inbox} hint="The public forms, the table that keeps their submissions, and the desk that works them.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wide text-neutral-500">
                <tr>
                  <th scope="col" className="pb-2 pr-4 font-normal">Form</th>
                  <th scope="col" className="pb-2 pr-4 font-normal">Stored in</th>
                  <th scope="col" className="pb-2 font-normal">Worked on</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {INTAKE_SOURCES.map((id) => {
                  const meta = SOURCE_META[id];
                  return (
                    <tr key={id} className="align-top">
                      <td className="py-2.5 pr-4">
                        <p className="text-white">{meta.label}</p>
                        <p className="text-[13px] text-neutral-500">{meta.forms}</p>
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-[12px] text-neutral-300">{meta.table}</td>
                      <td className="py-2.5 text-neutral-300">
                        {meta.desk ? (
                          <Link href={meta.desk.href} className="text-brand-200 hover:text-white">
                            {meta.desk.label}
                          </Link>
                        ) : (
                          'Intake only'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
    </div>
  );
}
