/**
 * The roofing qualification form, /roofing/apply on the acq host: its questions,
 * its copy, and the rule that decides who gets to book. The form and the server
 * both read this file, so an answer the form offers is always one the server knows.
 */

export type RoofingQuestionId = 'estimates' | 'jobValue' | 'crm' | 'afterEstimate' | 'role' | 'timing';

export type RoofingAnswers = Partial<Record<RoofingQuestionId, string>>;

type Option = {
  label: string;
  /** Lowest number the answer stands for. Missing means the owner is not sure. */
  minimum?: number;
  /** Something to settle on the call. It never blocks booking. */
  check?: string;
};

type Question = {
  id: RoofingQuestionId;
  /** Label in the alert email, the CRM note and the lead notes. */
  label: string;
  title: string;
  hint?: string;
  /** Short answers sit two across on a phone, so they all fit on the first screen. */
  pairs?: boolean;
  options: readonly Option[];
};

/**
 * Who gets to book. The promise is at least 5 qualified opportunities in 60 days,
 * so 25 unsold estimates means about 1 in 5 has to come back. Below that, or on
 * small repair tickets, the promise is hard to keep.
 */
export const ROOFING_MINIMUMS = { estimates: 25, jobValue: 5000 } as const;

export const ROOFING_FORM_QUESTIONS: readonly Question[] = [
  {
    id: 'estimates',
    label: 'Unsold estimates, last 90 days',
    title: 'How many of your estimates from the last 90 days never got signed?',
    hint: 'Your best guess is fine.',
    pairs: true,
    options: [
      { label: 'Under 10', minimum: 0 },
      { label: '10 to 24', minimum: 10 },
      { label: '25 to 49', minimum: 25 },
      { label: '50 to 99', minimum: 50 },
      { label: '100 or more', minimum: 100 },
      { label: 'I’m not sure', check: 'Does not know how many unsold estimates they have' },
    ],
  },
  {
    id: 'jobValue',
    label: 'Average contract',
    title: 'What’s your average roofing contract worth?',
    options: [
      { label: 'Under $5,000', minimum: 0 },
      { label: '$5,000 to $10,000', minimum: 5000 },
      { label: '$10,000 to $20,000', minimum: 10000 },
      { label: '$20,000 or more', minimum: 20000 },
    ],
  },
  {
    id: 'crm',
    label: 'Keeps estimates in',
    title: 'Where do you keep your estimates today?',
    hint: 'We build around what you already use.',
    options: [
      { label: 'JobNimbus' },
      { label: 'AccuLynx' },
      { label: 'Jobber' },
      { label: 'GoHighLevel' },
      { label: 'Another CRM', check: 'Ask which CRM they use' },
      { label: 'Spreadsheets, email or paper', check: 'No CRM yet' },
    ],
  },
  {
    id: 'afterEstimate',
    label: 'After an estimate goes out',
    title: 'What usually happens after an estimate goes out?',
    options: [
      { label: 'We follow up until we get an answer' },
      { label: 'We follow up once or twice' },
      { label: 'It depends how busy we are' },
      { label: 'We wait for the homeowner to call' },
    ],
  },
  {
    id: 'role',
    label: 'Role',
    title: 'What’s your role in the company?',
    options: [
      { label: 'I own it' },
      { label: 'I co-own it' },
      { label: 'Sales or office manager', check: 'Not the owner. Ask who else should join the call' },
      { label: 'Something else', check: 'Not the owner. Ask who else should join the call' },
    ],
  },
  {
    id: 'timing',
    label: 'Wants it working',
    title: 'If it makes sense, when would you want this working?',
    options: [
      { label: 'As soon as possible' },
      { label: 'In the next 30 days' },
      { label: 'In 1 to 3 months' },
      { label: 'I’m only looking for now', check: 'Only looking for now' },
    ],
  },
];

export const ROOFING_FORM = {
  offer: 'Revenue opportunity assessment',
  title: 'Let’s see if it’s a fit',
  lead: 'Six quick questions. About a minute.',
  back: 'Back',
  contact: {
    title: 'Last step. Where can we reach you?',
    name: 'Your name',
    company: 'Company name',
    phone: 'Mobile phone',
    email: 'Email',
    area: 'City and state you work in',
    note: 'If it looks like a fit, you’ll pick a time next.',
    submit: 'Send my answers',
    pending: 'Sending…',
  },
} as const;

const optionFor = (question: Question, answers: RoofingAnswers) =>
  question.options.find((option) => option.label === answers[question.id]);

const chosen = (id: RoofingQuestionId, answers: RoofingAnswers) =>
  optionFor(ROOFING_FORM_QUESTIONS.find((question) => question.id === id)!, answers);

/** The first question without a valid answer, if any. */
export function firstUnanswered(answers: RoofingAnswers): RoofingQuestionId | null {
  return ROOFING_FORM_QUESTIONS.find((question) => !optionFor(question, answers))?.id ?? null;
}

/** An owner who is not sure of the count still books: finding it is part of the assessment. */
export function roofingQualifies(answers: RoofingAnswers): boolean {
  const estimates = chosen('estimates', answers);
  const jobValue = chosen('jobValue', answers);
  if (!estimates || !jobValue) return false;
  return (
    (estimates.minimum ?? ROOFING_MINIMUMS.estimates) >= ROOFING_MINIMUMS.estimates &&
    (jobValue.minimum ?? 0) >= ROOFING_MINIMUMS.jobValue
  );
}

/** Unsold estimates times contract value, at the low end of both answers. Null when that is not a real number. */
export function unsoldWork(answers: RoofingAnswers): { estimates: number; jobValue: number; total: number } | null {
  const estimates = chosen('estimates', answers)?.minimum;
  const jobValue = chosen('jobValue', answers)?.minimum;
  if (!estimates || !jobValue) return null;
  return { estimates, jobValue, total: estimates * jobValue };
}

export const dollars = (value: number) => `$${value.toLocaleString('en-US')}`;

/** Every answer as a labelled line, then what Malik should settle on the call. */
export function roofingAnswerLines(answers: RoofingAnswers, area: string): { label: string; value: string }[] {
  const lines = ROOFING_FORM_QUESTIONS.flatMap((question) => {
    const option = optionFor(question, answers);
    return option ? [{ label: question.label, value: option.label }] : [];
  });
  const work = unsoldWork(answers);
  if (work) lines.push({ label: 'Unsold work, low end', value: dollars(work.total) });
  lines.push({ label: 'Works in', value: area });
  const checks = ROOFING_FORM_QUESTIONS.flatMap((question) => optionFor(question, answers)?.check ?? []);
  if (checks.length) lines.push({ label: 'Settle on the call', value: checks.join('. ') });
  return lines;
}

/** GoHighLevel tags for the two answers that decide fit, and timing. */
export function roofingAnswerTags(answers: RoofingAnswers): string[] {
  const plain = (text: string) => text.toLowerCase().replace(/[$,’]/g, '');
  return [
    `estimates - ${plain(answers.estimates ?? '')}`,
    `job - ${plain(answers.jobValue ?? '')}`,
    `timing - ${plain(answers.timing ?? '')}`,
  ];
}
