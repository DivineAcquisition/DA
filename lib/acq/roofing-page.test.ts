import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { config } from '@/proxy';

import { ROOFING } from './niche-content';
import { ROOFING_FORM, ROOFING_FORM_QUESTIONS } from './roofing-form';
import { ROOFING_CLOSE, ROOFING_HERO, ROOFING_PROMISES, ROOFING_QUESTIONS, ROOFING_STEPS, ROOFING_SYSTEM, ROOFING_VIDEO } from './roofing-page';

const page = JSON.stringify([ROOFING_HERO, ROOFING_STEPS, ROOFING_SYSTEM, ROOFING_PROMISES, ROOFING_QUESTIONS, ROOFING_CLOSE]);

describe('roofing landing page', () => {
  it('says the three promises exactly as the video does', () => {
    const script = readFileSync('video/roofing/script-vsl.txt', 'utf8');
    for (const item of ROOFING_PROMISES.items) expect(script).toContain(item.body);
  });

  it('uses one name for the offer from the page to the booking step', () => {
    const steps = JSON.stringify([ROOFING.meta, ROOFING.apply, ROOFING.bookingLead, ROOFING.notYet, ROOFING_FORM, ROOFING_FORM_QUESTIONS]);
    expect(`${page}${steps}`).not.toMatch(/lead leak|\baudit\b/i);
    expect(ROOFING_CLOSE.lead).toContain('revenue opportunity assessment');
    expect(ROOFING_FORM.offer).toBe('Revenue opportunity assessment');
  });

  it('never promises jobs, and points to the refund terms', () => {
    expect(ROOFING_QUESTIONS.items.find((item) => item.question === 'Do you guarantee signed jobs?')?.answer).toMatch(/^No\./);
    expect(page).not.toMatch(/guaranteed (results|jobs|revenue)/i);
    expect(ROOFING_PROMISES.terms).toContain('qualification criteria');
  });
});

describe('roofing video', () => {
  it('is in public/, and the host lock lets it through', () => {
    for (const path of [ROOFING_VIDEO.src, ROOFING_VIDEO.captions, ROOFING_VIDEO.poster]) {
      expect(existsSync(`public${path}`)).toBe(true);
      expect(new RegExp(`^${config.matcher[0]}$`).test(path)).toBe(false);
    }
    expect(new RegExp(`^${config.matcher[0]}$`).test('/roofing')).toBe(true);
  });
});
