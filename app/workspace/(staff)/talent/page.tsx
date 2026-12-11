import type { Metadata } from 'next';
import Link from 'next/link';
import { listTalent } from '@/lib/careers/desk';
import { LEGACY_ROLES } from '@/lib/careers/legacy';
import { STAGE_META, TALENT_STAGES, isTalentStage } from '@/lib/careers/pipeline';
import { POSITIONS } from '@/lib/careers/positions';
import { DeskHeader, Empty, Pill, Problem, field, secondary, when } from '../components/desk';

export const metadata: Metadata = { title: 'Talent' };
export const dynamic = 'force-dynamic';

type Search = { role?: string; stage?: string; kind?: string; view?: string };

const ROLE_OPTIONS = [
  ...POSITIONS.map((position) => ({ slug: position.slug, title: position.title })),
  ...LEGACY_ROLES.filter((role) => role.slug !== 'sdr-placement' && role.slug !== 'setter').map((role) => ({
    slug: role.slug,
    title: `${role.title} (retired)`,
  })),
];

export default async function TalentPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const view = params.view === 'all' ? 'all' : 'open';
  const { data, error } = await listTalent({ role: params.role, stage: params.stage, kind: params.kind, view });
  if (!data) return <Problem>{error}</Problem>;
  const filtered = Boolean(params.role || params.stage || params.kind || view === 'all');

  return (
    <div>
      <DeskHeader
        title="Talent"
        description="Applications and expressions of interest for the careers positions, and applications for roles the site used to advertise. Read each one, keep notes and evaluations, and move it through the selection stages. Every decision here is a person's; nothing advances on its own."
      />

      <form method="get" className="mb-5 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-xs text-neutral-400">
          Position
          <select name="role" defaultValue={params.role ?? ''} className={field}>
            <option value="">All positions</option>
            {ROLE_OPTIONS.map((role) => (
              <option key={role.slug} value={role.slug}>
                {role.title}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs text-neutral-400">
          Stage
          <select name="stage" defaultValue={params.stage && isTalentStage(params.stage) ? params.stage : ''} className={field}>
            <option value="">Any open stage</option>
            {TALENT_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {STAGE_META[stage].label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs text-neutral-400">
          Kind
          <select name="kind" defaultValue={params.kind ?? ''} className={field}>
            <option value="">Applications and interest</option>
            <option value="application">Applications</option>
            <option value="expression_of_interest">Expressions of interest</option>
          </select>
        </label>
        <label className="flex items-center gap-2 pb-2 text-xs text-neutral-400">
          <input type="checkbox" name="view" value="all" defaultChecked={view === 'all'} />
          Include closed
        </label>
        <button type="submit" className={secondary}>
          Filter
        </button>
        {filtered ? (
          <Link href="/workspace/talent" className="pb-2 text-sm text-neutral-400 hover:text-white">
            Clear
          </Link>
        ) : null}
      </form>

      {data.length === 0 ? (
        <Empty>{filtered ? 'Nothing matches these filters.' : 'No open submissions. New ones from the careers site land here.'}</Empty>
      ) : (
        <ul className="space-y-2">
          {data.map((row) => {
            const stage = isTalentStage(row.stage) ? STAGE_META[row.stage] : null;
            return (
              <li key={row.id}>
                <Link href={`/workspace/talent/${row.id}`} className="panel flex flex-wrap items-center gap-3 rounded-2xl px-5 py-4 hover:border-white/20">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-white">{row.full_name}</span>
                      {stage ? <Pill tone={stage.tone}>{stage.label}</Pill> : null}
                      <Pill tone={row.submission_kind === 'application' ? 'brand' : 'neutral'}>
                        {row.submission_kind === 'application' ? 'Application' : 'Interest'}
                      </Pill>
                    </span>
                    <span className="mt-1 block truncate text-sm text-neutral-400">
                      {row.role_title} · {row.email}
                      {row.location ? ` · ${row.location}` : ''} · received {when(row.received_at)}
                    </span>
                  </span>
                  <span className="text-sm text-brand-200">Open</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
