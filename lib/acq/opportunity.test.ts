import { describe, expect, it } from 'vitest';

import { clampField, formatCustomers, formatDollars, OPPORTUNITY_DEFAULTS, opportunityImpact, setField } from './opportunity';

describe('opportunity calculator', () => {
  it('matches the scenario in the video: 3 customers, $6,000 a month, $72,000 a year', () => {
    expect(opportunityImpact(OPPORTUNITY_DEFAULTS)).toEqual({ customers: 3, monthlyProfit: 6000, annualProfit: 72000 });
  });

  it('keeps fractions of a customer in the profit', () => {
    const impact = opportunityImpact({ opportunities: 50, currentRate: 20, targetRate: 23, profitPerCustomer: 2000 });
    expect(impact).toEqual({ customers: 1.5, monthlyProfit: 3000, annualProfit: 36000 });
    expect(formatCustomers(impact.customers)).toBe('1.5');
  });

  it('is zero when nothing improves, and never negative', () => {
    expect(opportunityImpact({ ...OPPORTUNITY_DEFAULTS, targetRate: 20 }).annualProfit).toBe(0);
    expect(opportunityImpact({ ...OPPORTUNITY_DEFAULTS, targetRate: 5 }).annualProfit).toBe(0);
  });

  it('keeps the target rate at or above the current rate', () => {
    expect(setField(OPPORTUNITY_DEFAULTS, 'currentRate', 40).targetRate).toBe(40);
    expect(setField(OPPORTUNITY_DEFAULTS, 'targetRate', 5).targetRate).toBe(20);
    expect(setField(OPPORTUNITY_DEFAULTS, 'currentRate', 10).targetRate).toBe(23);
  });

  it('clamps typed values and formats dollars', () => {
    expect(clampField('opportunities', 5000)).toBe(1000);
    expect(clampField('profitPerCustomer', Number.NaN)).toBe(100);
    expect(formatDollars(72000)).toBe('$72,000');
  });
});
