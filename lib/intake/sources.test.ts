import { describe, expect, it } from 'vitest';
import { INTAKE_SOURCES, SOURCE_META, answerDetails, byNewest, countBySource, details, easternTime, isIntakeSource, readableValue, type IntakeRow } from './sources';

const row = (source: IntakeRow['source'], receivedAt: string): IntakeRow => ({
  key: `${source}:${receivedAt}`,
  source,
  form: 'Form',
  name: 'Person',
  email: null,
  phone: null,
  company: null,
  receivedAt,
  status: null,
  storedIn: SOURCE_META[source].table,
  href: null,
  details: [],
});

describe('intake sources', () => {
  it('names a table for every form, and a desk where one exists', () => {
    for (const source of INTAKE_SOURCES) {
      expect(SOURCE_META[source].table.length).toBeGreaterThan(3);
      expect(SOURCE_META[source].forms.length).toBeGreaterThan(10);
    }
    expect(SOURCE_META.careers.desk?.href).toBe('/workspace/talent');
    expect(SOURCE_META.sdr.desk?.href).toBe('/workspace/operators/applicants');
    expect(SOURCE_META.strategy.desk).toBeNull();
    expect(isIntakeSource('site')).toBe(true);
    expect(isIntakeSource('nope')).toBe(false);
    expect(isIntakeSource(undefined)).toBe(false);
  });

  it('reads careers answers by their prompt and other answers by their key', () => {
    expect(answerDetails({ q1: { prompt: 'What have you built?', answer: 'An agent.' } })).toEqual([{ label: 'What have you built?', value: 'An agent.' }]);
    expect(answerDetails({ team_size: '4-10', tools: ['Jobber', 'Stripe'], empty: '' })).toEqual([
      { label: 'Team size', value: '4-10' },
      { label: 'Tools', value: 'Jobber, Stripe' },
    ]);
    expect(answerDetails(null)).toEqual([]);
    expect(answerDetails(['not', 'an', 'object'])).toEqual([]);
  });

  it('keeps values short and readable', () => {
    expect(readableValue(true)).toBe('Yes');
    expect(readableValue('')).toBeNull();
    expect(readableValue('x'.repeat(700))?.length).toBe(600);
    expect(readableValue('2026-12-11T20:05:00Z')).toBe(easternTime('2026-12-11T20:05:00Z'));
    expect(easternTime('2026-12-11T20:05:00Z')).toMatch(/Dec 11, 2026.*3:05.*PM ET/);
    expect(details([['A', null], ['B', 2]])).toEqual([{ label: 'B', value: '2' }]);
  });

  it('orders newest first and counts by form', () => {
    const rows = [row('site', '2026-12-01T00:00:00Z'), row('careers', '2026-12-10T00:00:00Z'), row('site', '2026-12-05T00:00:00Z')];
    expect(byNewest(rows).map((item) => item.receivedAt)).toEqual(['2026-12-10T00:00:00Z', '2026-12-05T00:00:00Z', '2026-12-01T00:00:00Z']);
    expect(countBySource(rows)).toMatchObject({ site: 2, careers: 1, sdr: 0 });
  });
});
