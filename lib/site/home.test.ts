import { describe, expect, it } from 'vitest';

import * as chrome from './chrome';
import * as home from './home';

/** Every visitor-facing string in the module, flattened. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

describe('homepage content', () => {
  it('has no prices, percentages or multiples', () => {
    for (const text of strings(home)) expect(text).not.toMatch(/\$\s?\d|\d+\s?%|\b\d+x\b/i);
  });

  it('gives both services the same shape', () => {
    expect(home.SOLUTIONS.items.map((item) => item.id)).toEqual(['acquisition', 'operations']);
    for (const item of home.SOLUTIONS.items) expect(item.example).toHaveLength(3);
  });

  it('opens on accounting and covers six industries on both sides', () => {
    expect(home.INDUSTRY_EXAMPLES).toHaveLength(6);
    expect(home.INDUSTRY_EXAMPLES[0].id).toBe('accounting');
    for (const industry of home.INDUSTRY_EXAMPLES) {
      expect(industry.acquisition).toBeTruthy();
      expect(industry.operations).toBeTruthy();
    }
  });

  it('asks to request a call, because the destination is an application', () => {
    expect(chrome.SITE_CTA.href).toBe('/discuss');
    expect([...strings(home), ...strings(chrome)].filter((text) => /schedule a discovery call/i.test(text))).toEqual([]);
  });
});
