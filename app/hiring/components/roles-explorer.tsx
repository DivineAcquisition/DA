'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { RecruitmentStatus } from '@/lib/careers/positions';
import { btnSecondary, btnSm, panel } from './tokens';

/*
 * The careers homepage's role list, laid out as it was before the redesign:
 * department switcher, status chips, a seniority sort, the featured role
 * first and the rest as rows. The cards are rendered on the server and passed
 * in; this module only filters and orders them.
 */

export type ExplorerItem = {
  key: string;
  number: string;
  department: string;
  status: RecruitmentStatus;
  statusLabel: string;
  levelRank: number;
  featured: boolean;
  card: ReactNode;
};

type Sort = 'level-high' | 'level-low';

export function RolesExplorer({ items }: { items: ExplorerItem[] }) {
  const departments = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.department, (counts.get(item.department) ?? 0) + 1);
    return [...counts.entries()].map(([name, count]) => ({ name, count }));
  }, [items]);

  const statuses = useMemo(() => {
    const seen = new Map<RecruitmentStatus, string>();
    for (const item of items) if (!seen.has(item.status)) seen.set(item.status, item.statusLabel);
    return [...seen.entries()].map(([id, label]) => ({ id, label }));
  }, [items]);

  const [department, setDepartment] = useState<string>('all');
  const [shown, setShown] = useState<RecruitmentStatus[]>(() => statuses.map((status) => status.id));
  const [sort, setSort] = useState<Sort>('level-high');

  const toggleStatus = (id: RecruitmentStatus) => setShown((previous) => (previous.includes(id) ? previous.filter((value) => value !== id) : [...previous, id]));
  const reset = () => {
    setDepartment('all');
    setShown(statuses.map((status) => status.id));
  };

  const visible = useMemo(() => {
    const matches = items.filter((item) => (department === 'all' || item.department === department) && shown.includes(item.status));
    return [...matches].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      const byLevel = sort === 'level-low' ? a.levelRank - b.levelRank : b.levelRank - a.levelRank;
      return byLevel || a.number.localeCompare(b.number);
    });
  }, [items, department, shown, sort]);

  return (
    <div>
      <div role="group" aria-label="Department" className="mb-4 flex gap-1 overflow-x-auto rounded-[10px] border border-c-line bg-c-soft p-1">
        {[{ name: 'all', count: items.length }, ...departments].map((option) => {
          const active = department === option.name;
          return (
            <button
              key={option.name}
              type="button"
              aria-pressed={active}
              onClick={() => setDepartment(option.name)}
              className={cn(
                'flex flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]/60',
                active ? 'bg-c-card text-c-ink shadow-[0_1px_2px_rgba(0,0,0,0.5)]' : 'text-c-muted hover:text-c-ink',
              )}
            >
              {option.name === 'all' ? 'All roles' : option.name}
              <span className="text-xs tabular-nums text-c-muted">{option.count}</span>
            </button>
          );
        })}
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Recruitment status" className="flex flex-wrap items-center gap-2">
          {statuses.map((status) => {
            const on = shown.includes(status.id);
            return (
              <button
                key={status.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleStatus(status.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]/60',
                  on ? 'border-c-tint-line bg-c-tint text-c-ink' : 'border-c-line bg-c-card text-c-muted hover:text-c-ink',
                )}
              >
                <span aria-hidden className={cn('size-1.5 rounded-full', on ? 'bg-[#9a88fc]' : 'bg-white/25')} />
                {status.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-sm text-c-muted" aria-live="polite">
            Showing <span className="font-semibold text-c-ink">{visible.length}</span> of {items.length} roles
          </p>
          <label className="flex items-center gap-2 text-sm text-c-muted">
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="h-9 rounded-lg border border-c-line bg-c-card px-3 text-sm text-c-ink outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]/50"
            >
              <option value="level-high">Seniority: high to low</option>
              <option value="level-low">Seniority: low to high</option>
            </select>
          </label>
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className="space-y-3.5">
          {visible.map((item) => (
            <li key={item.key}>{item.card}</li>
          ))}
        </ul>
      ) : (
        <div className={cn(panel, 'px-6 py-16 text-center')}>
          <p className="text-c-muted">No roles match these filters.</p>
          <button type="button" onClick={reset} className={cn(btnSecondary, btnSm, 'mt-5')}>
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
