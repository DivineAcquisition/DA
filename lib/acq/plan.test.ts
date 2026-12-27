import { describe, expect, it } from 'vitest';

import {
  BUILD_AT,
  BUILD_AT_SPLIT,
  buildPlan,
  checkPlanContact,
  estimateExplained,
  firstOpenStep,
  parsePlanRequest,
  PLAN_INDUSTRIES,
  PLAN_STEPS,
  planEstimate,
  planQuery,
  planQuestion,
  planSummary,
  readPlanAnswers,
  withAnswer,
  withArticle,
  type CompletePlanAnswers,
  type PlanAnswers,
} from './plan';

const answers = (over: Partial<CompletePlanAnswers> = {}): CompletePlanAnswers => ({
  industry: 'roofing', motion: 'estimates', volume: '100', rate: '2', value: '1000', after: 'depends', drains: 'writing.copying', systems: 'split', ...over,
});
const read = (query: string) => { const p = new URLSearchParams(query); return readPlanAnswers((key) => p.get(key)); };

describe('questions follow the industry', () => {
  it('asks each business in its own words', () => {
    const title = (industry: string, motion: string, step: 'volume' | 'rate' | 'after' | 'value') => planQuestion(step, { industry, motion })!.title;
    expect(title('roofing', 'estimates', 'volume')).toBe('How many estimates do you send in a typical month?');
    expect(title('coaching', 'calls', 'volume')).toBe('How many sales calls get booked in a typical month?');
    expect(title('software', 'calls', 'rate')).toBe('Out of every 10 demos, how many turn into customers?');
    expect(title('health', 'appointments', 'rate')).toBe('Out of every 10 consultations, how many turn into patients?');
    expect(title('retail', 'orders', 'rate')).toBe('Out of every 10 customers, how many come back and buy again?');
    expect(title('legal', 'appointments', 'value')).toBe('What’s your gross profit on an average case?');
    expect(title('insurance', 'estimates', 'after')).toBe('What usually happens when a quote goes quiet?');
    expect(title('fitness', 'appointments', 'after')).toBe('What usually happens when an intro visit ends without a decision?');
  });

  it('puts the usual way of selling first and still offers the rest', () => {
    for (const industry of PLAN_INDUSTRIES) {
      const options = planQuestion('motion', { industry: industry.id })!.options.map((o) => o.id);
      expect(options[0]).toBe(industry.motions[0]);
      expect([...options].sort()).toEqual(['appointments', 'calls', 'estimates', 'inquiries', 'orders', 'proposals']);
    }
  });

  it('never mentions estimates to a business that books calls', () => {
    for (const step of PLAN_STEPS.slice(2)) expect(JSON.stringify(planQuestion(step, { industry: 'agency', motion: 'calls' }))).not.toMatch(/estimate/i);
  });

  it('uses a or an correctly', () => {
    expect([withArticle('estimate'), withArticle('intro visit'), withArticle('sales call')]).toEqual(['an estimate', 'an intro visit', 'a sales call']);
  });
});

describe('answers', () => {
  it('drops answers that stop fitting when the business changes', () => {
    const changed = withAnswer(answers(), 'industry', 'retail');
    expect(changed.motion).toBeUndefined();
    expect(changed.volume).toBeUndefined();
    expect(firstOpenStep(changed)).toBe(1);
    const same = withAnswer(answers(), 'industry', 'roofing');
    expect(same).toEqual(answers());
    expect(withAnswer(answers(), 'motion', 'calls')).toEqual({ industry: 'roofing', motion: 'calls', systems: 'split' });
  });

  it('survives the trip through a link, and rejects anything the form does not offer', () => {
    expect(read(planQuery(answers()))).toEqual(answers());
    expect(read(planQuery(answers({ volume: '7' })))).toBeNull();
    expect(read(planQuery(answers({ drains: 'noshows' })))).toBeNull();
    expect(read(planQuery(answers({ drains: 'writing.writing' })))).toBeNull();
    expect(read(planQuery(answers({ industry: '<script>' })))).toBeNull();
    expect(read('i=roofing')).toBeNull();
  });
});

describe('the estimate', () => {
  it('matches the arithmetic it shows', () => {
    const plan = buildPlan(answers());
    expect(plan.estimate).toMatchObject({ extraSales: 48, annual: 48_000 });
    expect(estimateExplained(plan)).toBe('About 100 estimates a month, and 8 in 10 don’t turn into jobs. If 1 in 20 of those did, that’s about 48 more jobs a year at $1,000 each.');
  });

  it('says nothing when there is nothing honest to say', () => {
    for (const over of [{ volume: 'x' }, { volume: '0' }, { rate: 'x' }, { rate: '10' }, { value: 'x' }, { value: '0' }]) expect(planEstimate(answers(over))).toBeNull();
  });
});

describe('the plan', () => {
  const every: CompletePlanAnswers[] = [];
  for (const industry of PLAN_INDUSTRIES) {
    for (const motion of planQuestion('motion', { industry: industry.id })!.options) {
      const base: PlanAnswers = { industry: industry.id, motion: motion.id };
      const drains = planQuestion('drains', base)!.options.map((o) => o.id);
      const profit = planQuestion('value', base)!.options;
      const volume = planQuestion('volume', base)!.options;
      for (const after of ['always', 'twice', 'depends', 'nothing']) {
        for (const systems of ['one', 'shared', 'split', 'paper']) {
          for (const [n, picked] of [[2, drains.slice(0, 1)], [5, drains.slice(1, 4)], [7, drains.slice(-2)]] as const) {
            every.push({ ...base, volume: volume[n].id, rate: '3', value: profit[n].id, after, drains: picked.join('.'), systems } as CompletePlanAnswers);
          }
        }
      }
    }
  }

  it('gives every business something to do and something to skip', () => {
    expect(every.length).toBeGreaterThan(4000);
    for (const item of every) {
      expect(readPlanAnswers((key) => new URLSearchParams(planQuery(item)).get(key))).toEqual(item);
      const plan = buildPlan(item);
      expect(plan.items.length).toBeGreaterThanOrEqual(2);
      expect(plan.items.filter((i) => i.verdict === 'Skip')).toHaveLength(1);
      expect(plan.items.at(-1)!.verdict).toBe('Skip');
      expect(new Set(plan.items.map((i) => i.id)).size).toBe(plan.items.length);
      expect(JSON.stringify(plan)).not.toMatch(/undefined|NaN|\ba [aeiou](?!n)[a-z]+ (?:visit|estimate|order)/);
      if (item.motion !== 'estimates') expect(JSON.stringify([plan.items, plan.first, plan.leak])).not.toMatch(/\bestimate/);
    }
  });

  it('only says build when enough is at stake', () => {
    for (const item of every) {
      const plan = buildPlan(item);
      if (plan.items.some((i) => i.verdict === 'Build')) expect(plan.estimate!.annual).toBeGreaterThanOrEqual(item.systems === 'split' ? BUILD_AT_SPLIT : BUILD_AT);
    }
    const small = buildPlan(answers({ volume: '10', value: '250', systems: 'one', drains: 'chasing' }));
    expect(small.items.map((i) => i.verdict)).toEqual(['Buy', 'Buy', 'Skip']);
  });
});

describe('the request', () => {
  const body = { answers: answers(), fullName: 'Dana Reyes', company: 'Ridge Roofing', email: 'Dana@Ridge.example', phone: '' };

  it('accepts a good one and explains a bad one', () => {
    expect(parsePlanRequest(body)).toMatchObject({ ok: true, value: { email: 'dana@ridge.example', otherIndustry: '' } });
    expect(parsePlanRequest({ ...body, email: 'nope' })).toEqual({ ok: false, error: 'Enter a valid email.', field: 'email' });
    expect(parsePlanRequest({ ...body, website: 'spam' })).toEqual({ ok: false, error: 'honeypot' });
    expect(parsePlanRequest({ ...body, answers: { ...answers(), systems: 'nope' } })).toMatchObject({ ok: false, field: 'answers' });
    expect(parsePlanRequest(null)).toMatchObject({ ok: false });
    expect(checkPlanContact({ ...body, phone: '123' }).phone).toMatch(/full phone number/);
  });

  it('tells the team what was answered and what the plan said', () => {
    const parsed = parsePlanRequest({ ...body, answers: answers({ industry: 'other' }), otherIndustry: 'Boat repair' });
    if (!parsed.ok) throw new Error(parsed.error);
    const rows = Object.fromEntries(planSummary(parsed.value));
    expect(rows).toMatchObject({ Form: 'Build, Buy or Skip plan', Industry: 'Something else: Boat repair', 'Estimates a month': '100 to 249', 'Loses time on': 'Writing estimates, Copying information between tools', 'Potential a year': '$48,000 gross profit (low end, 1 in 20 recovered)' });
    expect(rows.Skip).toBeTruthy();
  });
});
