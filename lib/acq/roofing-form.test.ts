import { describe, expect, it } from 'vitest';

import { buildApplicationAlertEmail } from './application-email';
import { parseRoofingLead } from './niche-lead';
import {
  firstUnanswered,
  ROOFING_FORM_QUESTIONS,
  roofingAnswerLines,
  roofingAnswerTags,
  roofingQualifies,
  unsoldWork,
  type RoofingAnswers,
} from './roofing-form';

const good: RoofingAnswers = {
  estimates: '25 to 49',
  jobValue: '$5,000 to $10,000',
  crm: 'AccuLynx',
  afterEstimate: 'It depends how busy we are',
  role: 'I own it',
  timing: 'As soon as possible',
};
const lead = {
  niche: 'roofing',
  fullName: 'Dana Reed',
  email: 'dana@roof.example',
  phone: '555-201-8890',
  companyName: 'Dana Roofing',
  serviceArea: 'Columbus, Ohio',
  answers: good,
  smsConsent: true,
  emailConsent: true,
};

describe('who qualifies', () => {
  it('books at 25 unsold estimates and $5,000 contracts, and not below either', () => {
    expect(roofingQualifies(good)).toBe(true);
    expect(roofingQualifies({ ...good, estimates: '10 to 24' })).toBe(false);
    expect(roofingQualifies({ ...good, jobValue: 'Under $5,000' })).toBe(false);
    expect(roofingQualifies({})).toBe(false);
  });

  it('lets an owner who does not know their count book, and flags it for the call', () => {
    const unsure = { ...good, estimates: 'I’m not sure' };
    expect(roofingQualifies(unsure)).toBe(true);
    expect(unsoldWork(unsure)).toBeNull();
    expect(roofingAnswerLines(unsure, 'Ohio').at(-1)).toEqual({
      label: 'Settle on the call',
      value: 'Does not know how many unsold estimates they have',
    });
  });

  it('never blocks booking on role, timing, CRM or follow-up', () => {
    for (const question of ROOFING_FORM_QUESTIONS.slice(2)) {
      for (const option of question.options) expect(roofingQualifies({ ...good, [question.id]: option.label })).toBe(true);
    }
  });

  it('counts unsold work at the low end of both answers', () => {
    expect(unsoldWork(good)).toEqual({ estimates: 25, jobValue: 5000, total: 125000 });
  });
});

describe('answers', () => {
  it('rejects a missing or made-up answer and names the question', () => {
    expect(firstUnanswered(good)).toBeNull();
    expect(firstUnanswered({ ...good, crm: 'Something we never offered' })).toBe('crm');
    expect(() => parseRoofingLead({ ...lead, answers: { ...good, timing: undefined } })).toThrow(/working\?/);
    expect(() => parseRoofingLead({ ...lead, answers: undefined })).toThrow(/never got signed/);
    expect(() => parseRoofingLead({ ...lead, serviceArea: ' ' })).toThrow(/city and state/);
  });

  it('writes tags GoHighLevel can match', () => {
    for (const question of ROOFING_FORM_QUESTIONS) {
      for (const option of question.options) {
        for (const tag of roofingAnswerTags({ ...good, [question.id]: option.label })) {
          expect(tag).toMatch(/^[a-z]+ - [a-z0-9][a-z0-9 ]*$/);
        }
      }
    }
  });

  it('puts every answer in the alert email and says whether they qualified', () => {
    const mail = buildApplicationAlertEmail({ payload: parseRoofingLead(lead) });
    for (const answer of Object.values(good)) expect(mail.text).toContain(answer);
    expect(mail.text).toContain('Columbus, Ohio');
    expect(mail.text).toContain('A roofing company qualified');
    const low = buildApplicationAlertEmail({ payload: parseRoofingLead({ ...lead, answers: { ...good, estimates: 'Under 10' } }) });
    expect(low.text).toContain('not a fit yet');
    expect(`${mail.text}${low.text}`).not.toContain('Lead Leak');
  });
});
