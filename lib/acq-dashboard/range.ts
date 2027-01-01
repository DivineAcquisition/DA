import type { DateRange } from './types';

/**
 * The date-range filter. Presets are whole days counted back from "now";
 * a custom range comes from ?from=YYYY-MM-DD&to=YYYY-MM-DD and is clamped to
 * whole UTC days so a phone and a laptop in different timezones read the same
 * numbers.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export const RANGE_PRESETS = [
  { preset: '7d', days: 7, label: 'Last 7 days' },
  { preset: '30d', days: 30, label: 'Last 30 days' },
  { preset: '90d', days: 90, label: 'Last 90 days' },
] as const;

function dayStart(iso: string): number {
  return Date.parse(`${iso}T00:00:00.000Z`);
}

export function resolveRange(
  query: { range?: string; from?: string; to?: string },
  nowMs = Date.now(),
): DateRange {
  if (query.range === 'custom' || (query.from && query.to)) {
    const fromMs = query.from && ISO_DAY.test(query.from) ? dayStart(query.from) : NaN;
    const toMs = query.to && ISO_DAY.test(query.to) ? dayStart(query.to) + DAY_MS - 1 : NaN;
    if (Number.isFinite(fromMs) && Number.isFinite(toMs) && fromMs <= toMs) {
      return {
        from: new Date(fromMs).toISOString(),
        to: new Date(Math.min(toMs, nowMs)).toISOString(),
        preset: 'custom',
        label: `${query.from} to ${query.to}`,
      };
    }
  }
  const picked = RANGE_PRESETS.find((candidate) => candidate.preset === query.range) ?? RANGE_PRESETS[1];
  return {
    from: new Date(nowMs - picked.days * DAY_MS).toISOString(),
    to: new Date(nowMs).toISOString(),
    preset: picked.preset,
    label: picked.label,
  };
}

export function inRange(iso: string, range: DateRange): boolean {
  const at = Date.parse(iso);
  return Number.isFinite(at) && at >= Date.parse(range.from) && at <= Date.parse(range.to);
}
