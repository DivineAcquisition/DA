import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { recordPlanRequest, type Destinations } from '@/lib/site/inquiry';

import { parsePlanRequest, type PlanRequest } from './plan';
import { planEmail } from './plan-email';

const request = (): PlanRequest => {
  const parsed = parsePlanRequest({
    answers: { industry: 'legal', motion: 'appointments', volume: '50', rate: '4', value: '2500', after: 'nothing', drains: 'noshows', systems: 'split' },
    fullName: 'Dana <b>Reyes</b>', company: 'Reyes Law', email: 'dana@reyes.test', phone: '',
  });
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.value;
};
const destinations = () => ({ store: vi.fn(async () => 'lead'), crm: vi.fn(async () => 'contact'), alert: vi.fn(async () => true), logFailure: vi.fn(async () => undefined) }) satisfies Destinations;

describe('a plan request', () => {
  it('reaches the pipeline, the CRM and the team, and is not marked qualified', async () => {
    const to = destinations();
    expect(await recordPlanRequest(request(), to, async () => true)).toEqual({ ok: true, emailed: true });
    expect(to.store).toHaveBeenCalledWith(expect.objectContaining({ kind: 'sales_review', email: 'dana@reyes.test' }));
    expect(to.crm).toHaveBeenCalledWith(expect.objectContaining({ tags: ['source - build buy skip plan', 'industry - legal'] }));
    expect(to.alert).toHaveBeenCalledWith(expect.objectContaining({ subject: 'New plan request: Reyes Law (Law firm, $45,000 a year potential)' }));
  });

  it('still counts when the email fails, and says it was not sent', async () => {
    const to = destinations();
    expect(await recordPlanRequest(request(), to, async () => { throw new Error('mail down'); })).toEqual({ ok: true, emailed: false });
    expect(to.logFailure).toHaveBeenCalledWith('plan-email', 'dana@reyes.test', expect.any(Error));
  });

  it('fails when nobody received it', async () => {
    const down = async () => { throw new Error('down'); };
    const to = { ...destinations(), store: down, crm: down, alert: down };
    expect((await recordPlanRequest(request(), to, async () => true)).ok).toBe(false);
  });
});

describe('the plan email', () => {
  it('carries the same plan and a working link, with names escaped', () => {
    const mail = planEmail(request());
    expect(mail.text).toContain('You could win back about $45,000 a year in gross profit from consultations that never turn into cases.');
    expect(mail.text).toContain('BUILD: Follow up after every consultation');
    expect(mail.text).toContain('https://acq.divineacquisition.io/plan/result?i=legal&m=appointments&n=50&w=4&v=2500&f=nothing&t=noshows&s=split');
    expect(mail.html).toContain('/plan/result?i=legal&amp;m=appointments');
    expect(mail.html).not.toContain('<b>Reyes');
  });
});
