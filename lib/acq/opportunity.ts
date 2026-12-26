/**
 * The Opportunity Calculator on acq.divineacquisition.io. It estimates gross
 * profit from a higher conversion rate, before implementation and operating
 * costs, so it is deliberately not called an ROI calculator.
 */

export type OpportunityInputs = {
  /** Sales opportunities per month. */
  opportunities: number;
  /** Share of opportunities won today, in percent. */
  currentRate: number;
  /** Share of opportunities won after the improvement, in percent. */
  targetRate: number;
  /** Gross profit per customer, in dollars. */
  profitPerCustomer: number;
};

export type OpportunityField = keyof OpportunityInputs;

export const OPPORTUNITY_DEFAULTS: OpportunityInputs = {
  opportunities: 100,
  currentRate: 20,
  targetRate: 23,
  profitPerCustomer: 2000,
};

export const OPPORTUNITY_LIMITS: Record<OpportunityField, { min: number; max: number; step: number }> = {
  opportunities: { min: 10, max: 1000, step: 10 },
  currentRate: { min: 1, max: 99, step: 1 },
  targetRate: { min: 1, max: 100, step: 1 },
  profitPerCustomer: { min: 100, max: 20000, step: 100 },
};

export function clampField(field: OpportunityField, value: number): number {
  const { min, max } = OPPORTUNITY_LIMITS[field];
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

/**
 * Changes one input. The target rate moves with the current rate and keeps its
 * distance, so entering your own win rate still shows what the same improvement
 * is worth. The target rate never sits below the current rate.
 */
export function setField(inputs: OpportunityInputs, field: OpportunityField, value: number): OpportunityInputs {
  const next = { ...inputs, [field]: clampField(field, value) };
  if (field === 'currentRate') next.targetRate = clampField('targetRate', next.currentRate + inputs.targetRate - inputs.currentRate);
  if (field === 'targetRate' && next.targetRate < next.currentRate) next.targetRate = next.currentRate;
  return next;
}

export function opportunityImpact(inputs: OpportunityInputs) {
  const lift = Math.max(0, inputs.targetRate - inputs.currentRate);
  const customers = (inputs.opportunities * lift) / 100;
  const monthlyProfit = Math.round(customers * inputs.profitPerCustomer);
  return { customers, monthlyProfit, annualProfit: monthlyProfit * 12 };
}

export const formatCustomers = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
export const formatDollars = (value: number) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
