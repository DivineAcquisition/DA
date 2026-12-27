/**
 * The free Build, Buy or Skip plan (acq.divineacquisition.io/plan): its industries,
 * its questions, and the rules that turn answers into a plan. The form, the API, the
 * result page and the email all read this file.
 *
 * Industry sets the words and which ways of selling come first. How customers buy
 * (the "motion") sets the questions, because not every business sends estimates.
 * To add an industry, add one entry to PLAN_INDUSTRIES.
 */

export type MotionId = 'estimates' | 'proposals' | 'calls' | 'appointments' | 'inquiries' | 'orders';

type Noun = { one: string; many: string };
/** What a yes becomes. `average` completes "gross profit on ...". */
type Sale = Noun & { average: string };

export type PlanIndustry = {
  id: string;
  label: string;
  /** Usual way of selling first. The rest stay available under these. */
  motions: readonly MotionId[];
  sale: Sale;
  /** This trade's own word for a motion: a demo, a quote, a showing. */
  words?: Partial<Record<MotionId, Noun>>;
  /** Size of a typical sale. Sets the gross profit choices. */
  ticket?: 'small' | 'standard' | 'large';
};

const JOB: Sale = { one: 'job', many: 'jobs', average: 'an average job' };
const CLIENT: Sale = { one: 'client', many: 'clients', average: 'an average new client' };
const SALE: Sale = { one: 'sale', many: 'sales', average: 'an average sale' };
const CONSULTATION: Noun = { one: 'consultation', many: 'consultations' };

export const PLAN_INDUSTRIES: readonly PlanIndustry[] = [
  { id: 'roofing', label: 'Roofing & exteriors', motions: ['estimates', 'inquiries'], sale: JOB },
  { id: 'home-services', label: 'HVAC, plumbing & electrical', motions: ['estimates', 'appointments', 'inquiries'], sale: JOB, words: { appointments: { one: 'service visit', many: 'service visits' } } },
  { id: 'construction', label: 'Construction & remodeling', motions: ['estimates', 'proposals', 'appointments'], sale: { one: 'project', many: 'projects', average: 'an average project' }, words: { proposals: { one: 'bid', many: 'bids' } }, ticket: 'large' },
  { id: 'cleaning', label: 'Cleaning & facilities', motions: ['estimates', 'appointments', 'inquiries'], sale: CLIENT, words: { appointments: { one: 'walkthrough', many: 'walkthroughs' } } },
  { id: 'legal', label: 'Law firm', motions: ['appointments', 'calls', 'inquiries'], sale: { one: 'case', many: 'cases', average: 'an average case' } },
  { id: 'health', label: 'Medical, dental & med spa', motions: ['appointments', 'inquiries', 'calls'], sale: { one: 'patient', many: 'patients', average: 'an average new patient' } },
  { id: 'finance', label: 'Accounting & financial', motions: ['calls', 'appointments', 'proposals'], sale: CLIENT },
  { id: 'insurance', label: 'Insurance', motions: ['estimates', 'calls', 'inquiries'], sale: { one: 'policy', many: 'policies', average: 'an average policy' }, words: { estimates: { one: 'quote', many: 'quotes' } } },
  { id: 'agency', label: 'Agency & consulting', motions: ['calls', 'proposals', 'inquiries'], sale: CLIENT },
  { id: 'coaching', label: 'Coaching & training', motions: ['calls', 'inquiries', 'orders'], sale: CLIENT },
  { id: 'software', label: 'Software & IT', motions: ['calls', 'proposals', 'orders'], sale: { one: 'customer', many: 'customers', average: 'an average new customer' }, words: { calls: { one: 'demo', many: 'demos' } } },
  { id: 'real-estate', label: 'Real estate & property', motions: ['appointments', 'inquiries', 'calls'], sale: { one: 'deal', many: 'deals', average: 'an average deal' }, words: { appointments: { one: 'showing', many: 'showings' } } },
  { id: 'auto', label: 'Auto repair & dealers', motions: ['estimates', 'appointments', 'inquiries'], sale: SALE, words: { appointments: { one: 'appointment', many: 'appointments' } } },
  { id: 'fitness', label: 'Fitness & wellness', motions: ['appointments', 'inquiries', 'orders'], sale: { one: 'member', many: 'members', average: 'a new member in their first year' }, words: { appointments: { one: 'intro visit', many: 'intro visits' } } },
  { id: 'retail', label: 'Retail, food & online stores', motions: ['orders', 'inquiries'], sale: SALE, ticket: 'small' },
  { id: 'manufacturing', label: 'Manufacturing & wholesale', motions: ['estimates', 'proposals', 'calls'], sale: { one: 'order', many: 'orders', average: 'an average order' }, words: { estimates: { one: 'quote', many: 'quotes' } }, ticket: 'large' },
  { id: 'other', label: 'Something else', motions: ['inquiries', 'calls', 'estimates', 'appointments', 'proposals', 'orders'], sale: SALE },
];

const MOTION_ORDER: readonly MotionId[] = ['estimates', 'proposals', 'calls', 'appointments', 'inquiries', 'orders'];

const MOTION_WORDS: Record<MotionId, Noun> = {
  estimates: { one: 'estimate', many: 'estimates' },
  proposals: { one: 'proposal', many: 'proposals' },
  calls: { one: 'sales call', many: 'sales calls' },
  appointments: CONSULTATION,
  inquiries: { one: 'inquiry', many: 'inquiries' },
  orders: { one: 'customer', many: 'customers' },
};

export const withArticle = (word: string) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;

export type PlanStepId = 'industry' | 'motion' | 'volume' | 'rate' | 'value' | 'after' | 'drains' | 'systems';
export const PLAN_STEPS: readonly PlanStepId[] = ['industry', 'motion', 'volume', 'rate', 'value', 'after', 'drains', 'systems'];

/** Every answer as the short code that travels in the result link. No personal details. */
export type PlanAnswers = Partial<Record<PlanStepId, string>>;
export type CompletePlanAnswers = Record<PlanStepId, string>;

export type PlanOption = { id: string; label: string; detail?: string };
export type PlanQuestion = {
  id: PlanStepId;
  title: string;
  hint?: string;
  /** rate: ten squares to tap. many: up to PLAN_MAX_DRAINS choices. */
  kind: 'one' | 'many' | 'rate';
  /** Short answers sit two across on a phone. */
  pairs?: boolean;
  options: readonly PlanOption[];
};

export const PLAN_MAX_DRAINS = 3;
export const NOT_SURE = 'x';
const notSure: PlanOption = { id: NOT_SURE, label: 'Not sure' };

const bands = (steps: readonly number[], money: boolean): PlanOption[] => {
  const show = (n: number) => `${money ? '$' : ''}${n.toLocaleString('en-US')}`;
  return [
    { id: '0', label: `Under ${show(steps[0])}` },
    ...steps.map((from, i) => ({ id: String(from), label: i + 1 < steps.length ? `${show(from)} to ${show(steps[i + 1] - 1)}` : `${show(from)} or more` })),
    notSure,
  ];
};

const VOLUMES = bands([5, 10, 25, 50, 100, 250], false);
const ORDER_VOLUMES = bands([100, 250, 500, 1000, 2500, 5000], false);
const PROFITS = {
  small: bands([10, 25, 50, 100, 250, 500], true),
  standard: bands([250, 1000, 2500, 5000, 10000, 25000], true),
  large: bands([1000, 5000, 10000, 25000, 50000, 100000], true),
} as const;

export function planIndustry(id: string | undefined): PlanIndustry | undefined {
  return PLAN_INDUSTRIES.find((item) => item.id === id);
}

/** The words this business uses for what it sells through and what a yes becomes. */
export function planWords(industry: PlanIndustry, motion: MotionId): { unit: Noun; sale: Sale } {
  return { unit: industry.words?.[motion] ?? MOTION_WORDS[motion], sale: motion === 'orders' ? { one: 'sale', many: 'sales', average: 'an average sale' } : industry.sale };
}

function motionOption(industry: PlanIndustry, motion: MotionId): PlanOption {
  const { unit } = planWords(industry, motion);
  const text: Record<MotionId, [string, string]> = {
    estimates: [`We send ${withArticle(unit.one)}`, 'You price the work, then they decide'],
    proposals: [`We send ${withArticle(unit.one)}`, 'You put together a scope and a price'],
    calls: [`They book ${withArticle(unit.one)}`, 'You talk first, then they sign up'],
    appointments: [`They book ${withArticle(unit.one)}`, 'You meet, then they decide'],
    inquiries: ['They call, message or fill out a form', 'Your team takes it from there'],
    orders: ['They buy online or walk in', 'No sales conversation needed'],
  };
  return { id: motion, label: text[motion][0], detail: text[motion][1] };
}

const FOLLOW_UP: PlanOption[] = [
  { id: 'always', label: 'We follow up until we get an answer' },
  { id: 'twice', label: 'We follow up once or twice' },
  { id: 'depends', label: 'It depends how busy we are' },
  { id: 'nothing', label: 'Usually nothing' },
];

const AFTER: Record<MotionId, (unit: Noun) => { title: string; options: PlanOption[] }> = {
  estimates: (unit) => ({ title: `What usually happens when ${withArticle(unit.one)} goes quiet?`, options: FOLLOW_UP }),
  proposals: (unit) => ({ title: `What usually happens when ${withArticle(unit.one)} goes quiet?`, options: FOLLOW_UP }),
  calls: (unit) => ({ title: `What usually happens when a ${unit.one} ends without a yes?`, options: FOLLOW_UP }),
  appointments: (unit) => ({ title: `What usually happens when ${withArticle(unit.one)} ends without a decision?`, options: FOLLOW_UP }),
  inquiries: () => ({
    title: 'How fast does someone answer a new inquiry?',
    options: [
      { id: 'always', label: 'Within a few minutes, every time' },
      { id: 'twice', label: 'Within a few hours' },
      { id: 'depends', label: 'It depends how busy we are' },
      { id: 'nothing', label: 'The next day or later' },
    ],
  }),
  orders: () => ({
    title: 'What happens after someone buys from you?',
    options: [
      { id: 'always', label: 'We stay in touch based on what they bought' },
      { id: 'twice', label: 'They get the same emails as everyone' },
      { id: 'depends', label: 'We reach out now and then' },
      { id: 'nothing', label: 'Usually nothing' },
    ],
  }),
};

function drainOptions(motion: MotionId, unit: Noun): PlanOption[] {
  const all: Record<string, PlanOption> = {
    leads: { id: 'leads', label: 'Answering new leads' },
    chasing: { id: 'chasing', label: motion === 'orders' ? 'Getting past customers to buy again' : 'Chasing people who haven’t decided' },
    writing: { id: 'writing', label: `Writing ${unit.many}` },
    noshows: { id: 'noshows', label: 'No-shows and rescheduling' },
    scheduling: { id: 'scheduling', label: 'Scheduling people and jobs' },
    questions: { id: 'questions', label: 'Answering the same questions' },
    copying: { id: 'copying', label: 'Copying information between tools' },
    reports: { id: 'reports', label: 'Putting reports together' },
  };
  const order: Record<MotionId, string[]> = {
    estimates: ['writing', 'chasing', 'leads', 'scheduling', 'copying', 'reports'],
    proposals: ['writing', 'chasing', 'leads', 'questions', 'copying', 'reports'],
    calls: ['noshows', 'chasing', 'leads', 'questions', 'copying', 'reports'],
    appointments: ['noshows', 'chasing', 'leads', 'questions', 'copying', 'reports'],
    inquiries: ['leads', 'chasing', 'questions', 'scheduling', 'copying', 'reports'],
    orders: ['questions', 'chasing', 'scheduling', 'copying', 'reports'],
  };
  return order[motion].map((id) => all[id]);
}

const SYSTEMS: PlanOption[] = [
  { id: 'one', label: 'One system runs almost everything' },
  { id: 'shared', label: 'A few tools that share information' },
  { id: 'split', label: 'Several tools that don’t talk to each other' },
  { id: 'paper', label: 'Mostly spreadsheets, email or paper' },
];

/** The question for a step, in this business's words. Null until the answers before it are in. */
export function planQuestion(step: PlanStepId, answers: PlanAnswers): PlanQuestion | null {
  if (step === 'industry') {
    return { id: step, kind: 'one', title: 'What kind of business do you run?', options: PLAN_INDUSTRIES.map(({ id, label }) => ({ id, label })) };
  }
  const industry = planIndustry(answers.industry);
  if (!industry) return null;
  if (step === 'motion') {
    const order = [...industry.motions, ...MOTION_ORDER.filter((id) => !industry.motions.includes(id))];
    return { id: step, kind: 'one', title: 'How do most customers start buying from you?', hint: 'Pick the main one. The rest of the questions follow it.', options: order.map((id) => motionOption(industry, id)) };
  }
  const motion = MOTION_ORDER.find((id) => id === answers.motion);
  if (!motion) return null;
  const { unit, sale } = planWords(industry, motion);
  switch (step) {
    case 'volume': {
      const verb: Record<MotionId, string> = {
        estimates: `How many ${unit.many} do you send in a typical month?`,
        proposals: `How many ${unit.many} do you send in a typical month?`,
        calls: `How many ${unit.many} get booked in a typical month?`,
        appointments: `How many ${unit.many} get booked in a typical month?`,
        inquiries: 'How many new inquiries come in during a typical month?',
        orders: 'How many customers buy from you in a typical month?',
      };
      return { id: step, kind: 'one', pairs: true, title: verb[motion], hint: 'Your best guess is fine.', options: motion === 'orders' ? ORDER_VOLUMES : VOLUMES };
    }
    case 'rate':
      return {
        id: step,
        kind: 'rate',
        title: motion === 'orders' ? 'Out of every 10 customers, how many come back and buy again?' : `Out of every 10 ${unit.many}, how many turn into ${sale.many}?`,
        options: [...Array.from({ length: 11 }, (_, n) => ({ id: String(n), label: `${n} out of 10` })), notSure],
      };
    case 'value':
      return { id: step, kind: 'one', pairs: true, title: `What’s your gross profit on ${sale.average}?`, hint: 'What’s left after the direct costs, before overhead. A rough number is fine.', options: PROFITS[motion === 'orders' && industry.id !== 'software' ? 'small' : (industry.ticket ?? 'standard')] };
    case 'after':
      return { id: step, kind: 'one', ...AFTER[motion](unit) };
    case 'drains':
      return { id: step, kind: 'many', title: 'Where does your team lose the most time?', hint: `Pick up to ${PLAN_MAX_DRAINS}.`, options: drainOptions(motion, unit) };
    case 'systems':
      return { id: step, kind: 'one', title: 'How do your tools work together today?', options: SYSTEMS };
  }
}

const drainIds = (value: string | undefined) => (value ?? '').split('.').filter(Boolean);

/** Whether an answer is one this question offers. */
export function answerFits(question: PlanQuestion | null, value: string | undefined): boolean {
  if (!question || !value) return false;
  const known = (id: string) => question.options.some((option) => option.id === id);
  if (question.kind !== 'many') return known(value);
  const ids = drainIds(value);
  return ids.length > 0 && ids.length <= PLAN_MAX_DRAINS && new Set(ids).size === ids.length && ids.every(known);
}

/** The first step still to answer. PLAN_STEPS.length when all are in. */
export function firstOpenStep(answers: PlanAnswers): number {
  const open = PLAN_STEPS.findIndex((step) => !answerFits(planQuestion(step, answers), answers[step]));
  return open === -1 ? PLAN_STEPS.length : open;
}

/** Keeps an answer, and drops later ones that no longer fit the new industry or way of selling. */
export function withAnswer(answers: PlanAnswers, step: PlanStepId, value: string): PlanAnswers {
  const next: PlanAnswers = { ...answers, [step]: value };
  if (step === 'industry' && answers.industry !== value) delete next.motion;
  if (step === 'motion' && answers.motion !== value) for (const id of ['volume', 'rate', 'value', 'after', 'drains'] as const) delete next[id];
  for (const id of PLAN_STEPS) if (next[id] !== undefined && !answerFits(planQuestion(id, next), next[id]) && id !== step) delete next[id];
  return next;
}

/** Short names for the result link. */
const CODES: Record<PlanStepId, string> = { industry: 'i', motion: 'm', volume: 'n', rate: 'w', value: 'v', after: 'f', drains: 't', systems: 's' };

export function planQuery(answers: CompletePlanAnswers): string {
  return PLAN_STEPS.map((step) => `${CODES[step]}=${encodeURIComponent(answers[step])}`).join('&');
}

/** Reads answers from a link or a request. Null unless every one is an answer the form offers. */
export function readPlanAnswers(read: (key: string) => unknown): CompletePlanAnswers | null {
  const answers: PlanAnswers = {};
  for (const step of PLAN_STEPS) {
    const value = read(CODES[step]);
    if (typeof value !== 'string' || value.length > 60) return null;
    answers[step] = value;
  }
  return firstOpenStep(answers) === PLAN_STEPS.length ? (answers as CompletePlanAnswers) : null;
}

/* ───────── the estimate ───────── */

/** The assumption behind every dollar figure: 1 in 20 of the ones that said no comes back. */
export const PLAN_RECOVERY = 1 / 20;

export type PlanEstimate = {
  perMonth: number;
  winRate: number;
  profitEach: number;
  /** Extra sales in a year. */
  extraSales: number;
  /** Extra gross profit in a year, before implementation and operating costs. */
  annual: number;
};

/** Uses the low end of each answer. Null when an answer is missing or too small to say anything honest. */
export function planEstimate(answers: CompletePlanAnswers): PlanEstimate | null {
  const [perMonth, wins, profitEach] = [answers.volume, answers.rate, answers.value].map(Number);
  if (![perMonth, wins, profitEach].every(Number.isFinite) || perMonth <= 0 || profitEach <= 0 || wins >= 10) return null;
  // Whole numbers first: 100 a month at 2 in 10 is exactly 48 a year.
  const extraSales = Math.floor((perMonth * (10 - wins) * 12) / (10 / PLAN_RECOVERY) + 1e-9);
  if (extraSales < 1) return null;
  return { perMonth, winRate: wins / 10, profitEach, extraSales, annual: extraSales * profitEach };
}

export const planDollars = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`;

/* ───────── the plan ───────── */

export type Verdict = 'Build' | 'Buy' | 'Skip';
export type PlanItem = { id: string; verdict: Verdict; title: string; why: string; what: string };
export type Plan = {
  industry: PlanIndustry;
  motion: MotionId;
  unit: Noun;
  sale: Sale;
  estimate: PlanEstimate | null;
  /** What the figure is made of: "estimates that never turned into jobs". */
  leak: string;
  items: PlanItem[];
  first: string;
};

/** A custom system has to have enough at stake to pay for itself. Below this, buy a tool. */
export const BUILD_AT = 50_000;
/** Less is enough when no single tool can see the whole picture. */
export const BUILD_AT_SPLIT = 25_000;

export function buildPlan(answers: CompletePlanAnswers): Plan {
  const industry = planIndustry(answers.industry)!;
  const motion = answers.motion as MotionId;
  const { unit, sale } = planWords(industry, motion);
  const estimate = planEstimate(answers);
  const annual = estimate?.annual ?? 0;
  const perMonth = Number(answers.volume) || 0;
  const drains = drainIds(answers.drains);
  const { after, systems } = answers;
  const weak = { always: 0, twice: 1, depends: 2, nothing: 3 }[after] ?? 1;
  const split = systems === 'split';
  const worthBuilding = annual >= BUILD_AT || (split && annual >= BUILD_AT_SPLIT);

  type Candidate = PlanItem & { score: number; first: string };
  const found: Candidate[] = [];
  const add = (score: number, item: Omit<Candidate, 'score'>) => found.push({ ...item, score });

  // The sales that slip away
  if (motion === 'inquiries') {
    if (weak > 0 || drains.includes('leads')) {
      const custom = perMonth >= 100 && worthBuilding;
      add(4 + weak * 2, {
        id: 'answer',
        verdict: custom ? 'Build' : 'Buy',
        title: 'Answer every inquiry in minutes',
        why: weak > 0 ? 'Right now, how fast someone hears back depends on the day. People often go with whoever answers first.' : 'You answer fast, but it’s taking your team’s time.',
        what: custom ? 'An assistant that replies right away, checks the customer’s history across your tools, and hands your team the ones ready to buy.' : 'A ready-made text and call assistant handles this well. You don’t need anything custom.',
        first: 'For one week, write down when each inquiry came in and when someone replied. The gap will show you what to fix.',
      });
    }
  } else if (weak > 0 || drains.includes('chasing')) {
    const orders = motion === 'orders';
    const written = motion === 'estimates' || motion === 'proposals';
    add(4 + weak * 2 + (worthBuilding ? 2 : 0), {
      id: 'followup',
      verdict: worthBuilding ? 'Build' : 'Buy',
      title: orders ? 'Bring past customers back' : written ? `Follow up on every open ${unit.one}` : `Follow up after every ${unit.one}`,
      why: orders
        ? weak > 1 ? 'Most people who buy once don’t hear from you again.' : 'Everyone gets the same message, whatever they bought.'
        : weak === 0 ? 'You do follow up, and it’s one of the biggest drains on your team.' : weak === 1 ? 'Once or twice is easy to miss. Many people need more than that before they decide.' : weak === 2 ? 'Follow-up depends on who has time, so some people never hear from you again.' : `When ${withArticle(unit.one)} doesn’t lead to a yes right away, nobody goes back to it.`,
      what: worthBuilding
        ? orders ? 'A system that reads what each customer bought, picks the right moment, and writes a message that fits. Your team approves it.' : `A system that ${written ? `reads each ${unit.one}` : `picks up from the notes of each ${unit.one}`}, checks whether they already bought, writes a message that fits, and brings the interested ones back to your team.`
        : orders ? 'The email and text tool built into most online stores and registers can do this.' : 'The follow-up reminders in a standard CRM will cover this at your size.',
      first: orders ? 'List everyone who bought once in the last 6 months. Send the 20 best ones a personal message this week.' : written ? `List every ${unit.one} from the last 90 days that never got a clear yes or no. Contact the ten biggest this week.` : `List everyone from the last 90 days whose ${unit.one} ended without a clear yes or no. Contact the ten most promising this week.`,
    });
  }

  if (motion !== 'inquiries' && drains.includes('leads')) {
    add(5, { id: 'leads', verdict: 'Buy', title: 'Answer new leads right away', why: 'You said new leads take up a lot of your team’s time.', what: 'Ready-made assistants already answer calls and texts, ask the basics and book a time. Try one before building anything.', first: 'Call your own business after hours, as a customer would. See what happens.' });
  }

  // How the tools fit together
  if (split) {
    add(6 + (drains.includes('copying') ? 3 : 0), { id: 'connect', verdict: worthBuilding ? 'Build' : 'Buy', title: 'Connect the tools you already use', why: 'Your tools don’t share information, so your team does it by hand and nobody sees the whole picture.', what: worthBuilding ? 'A connection built around your tools, so each customer has one up-to-date record. You keep the software you have.' : 'Start with a ready-made connector between your two most used tools.', first: 'Follow one customer through your business. Write down every place their details get typed in again.' });
  } else if (systems === 'paper') {
    add(7, { id: 'one-place', verdict: 'Buy', title: 'Put every customer in one place', why: 'With spreadsheets, email and paper, details get lost, and AI has nothing reliable to work from.', what: `A standard CRM made for ${industry.id === 'other' ? 'your trade' : 'your industry'}. This comes before any AI.`, first: 'Pick one place for customer information. Move everyone from the last 90 days into it first.' });
  } else if (drains.includes('copying')) {
    add(5, { id: 'copying', verdict: 'Buy', title: 'Stop retyping information', why: 'Your tools share some information, but your team still copies the rest.', what: 'A ready-made connector can usually close a gap like this.', first: 'Ask your team which detail they type more than once a day. Fix that one first.' });
  }

  // Where the time goes
  if (drains.includes('writing')) {
    const custom = perMonth >= 50 && worthBuilding;
    add(5 + (perMonth >= 50 ? 2 : 0), { id: 'writing', verdict: custom ? 'Build' : 'Buy', title: `Draft ${unit.many} faster`, why: perMonth >= 50 ? `At ${perMonth.toLocaleString('en-US')} or more a month, a few minutes saved on each one adds up.` : `Writing ${unit.many} is taking time your team could spend selling.`, what: custom ? `A system that drafts each ${unit.one} from your notes, your prices and your past work. A person checks it before it goes out.` : 'A good template and a general AI assistant will get you most of the way.', first: `Pull your last ten ${unit.many}. Mark what was the same in every one. That part shouldn’t be written twice.` });
  }
  if (drains.includes('noshows')) add(6, { id: 'noshows', verdict: 'Buy', title: 'Cut no-shows', why: 'You said no-shows and rescheduling cost your team time.', what: 'Most calendar tools send reminders and let people reschedule themselves. Turn that on before paying for anything new.', first: `Turn on a text reminder the day before and an hour before each ${unit.one}.` });
  if (drains.includes('questions')) add(4, { id: 'questions', verdict: 'Buy', title: 'Answer common questions automatically', why: 'Your team keeps answering the same questions.', what: 'A ready-made assistant can answer from your own documents and pass the rest to a person.', first: 'Write down the ten questions you hear most, with your best answer to each.' });
  if (drains.includes('scheduling')) add(4, { id: 'scheduling', verdict: 'Buy', title: 'Make scheduling easier', why: 'You said scheduling eats into your team’s week.', what: 'Good scheduling software already exists for almost every trade. A custom one rarely pays off.', first: 'Count how many messages it takes to schedule one job. Aim for one.' });
  if (drains.includes('reports')) add(3, { id: 'reports', verdict: 'Buy', title: 'Get your numbers without the work', why: 'Someone on your team is building reports by hand.', what: split ? 'Connect your tools first. After that, reports are mostly a setting.' : 'The reports built into your current system probably cover most of it.', first: 'Pick the three numbers you look at every week. Drop the rest.' });

  if (found.length < 2) {
    add(1, { id: 'visibility', verdict: 'Buy', title: motion === 'orders' ? 'See who’s due to buy again' : 'See everything that’s still open', why: motion === 'orders' ? 'It’s easier to win back a customer you can see on a list.' : 'When everyone can see who’s still deciding, fewer people get forgotten.', what: 'The tools you have can probably do this already. It’s a setup job, not a build.', first: motion === 'orders' ? 'List the customers you haven’t seen in 90 days.' : 'Make one list of everyone who’s still deciding, with a next step beside each name.' });
  }
  found.sort((a, b) => b.score - a.score);
  const chosen = found.slice(0, 3);

  const skip: Omit<PlanItem, 'verdict'> =
    systems === 'one'
      ? { id: 'skip-replace', title: 'Replacing the system you have', why: 'One system already runs most of your business. That’s rare, and it’s worth keeping.', what: 'Add to it instead. Starting over would mean moving everything for little gain.' }
      : systems === 'paper'
        ? { id: 'skip-custom', title: 'A custom app, for now', why: 'A custom app needs clean information to work with, and yours isn’t in one place yet.', what: 'Come back to this once your customers are in one system.' }
        : Number(answers.value) >= 10_000
          ? { id: 'skip-closer', title: 'An AI that closes sales for you', why: 'At this size, people want to deal with a person before they say yes.', what: 'Let AI prepare and follow up. Keep your team in the conversation.' }
          : motion !== 'orders' && answers.volume !== NOT_SURE && perMonth < 25
            ? { id: 'skip-agent', title: 'An AI agent for every lead', why: `With fewer than 25 ${unit.many} a month, a person can handle each one well.`, what: 'Look at it again when your volume grows.' }
            : { id: 'skip-rebuild', title: 'Replacing your software with a custom app', why: 'You’d also take on the hosting, security, updates and repairs.', what: 'Fix one costly process first. Keep the tools that already work.' };

  const leak: Record<MotionId, string> = {
    estimates: `${unit.many} that never turn into ${sale.many}`,
    proposals: `${unit.many} that never turn into ${sale.many}`,
    calls: `${unit.many} that never turn into ${sale.many}`,
    appointments: `${unit.many} that never turn into ${sale.many}`,
    inquiries: `inquiries that never turn into ${sale.many}`,
    orders: 'customers who only buy once',
  };

  return {
    industry,
    motion,
    unit,
    sale,
    estimate,
    leak: leak[motion],
    items: [...chosen.map(({ id, verdict, title, why, what }) => ({ id, verdict, title, why, what })), { verdict: 'Skip', ...skip }],
    first: chosen[0]?.first ?? `Track how many ${unit.many} turn into ${sale.many} each month. You can’t improve a number you don’t see.`,
  };
}

/** How the dollar figure was worked out, in one paragraph. */
export function estimateExplained(plan: Plan): string {
  const e = plan.estimate;
  if (!e) return '';
  const lost = 10 - e.winRate * 10;
  const start = plan.motion === 'orders'
    ? `About ${e.perMonth.toLocaleString('en-US')} customers a month, and ${lost} in 10 don’t come back.`
    : `About ${e.perMonth.toLocaleString('en-US')} ${plan.unit.many} a month, and ${lost} in 10 don’t turn into ${plan.sale.many}.`;
  return `${start} If 1 in 20 of those did, that’s about ${e.extraSales.toLocaleString('en-US')} more ${e.extraSales === 1 ? plan.sale.one : plan.sale.many} a year at ${planDollars(e.profitEach)} each.`;
}

export const ESTIMATE_NOTE = 'This uses the low end of your answers. It’s potential gross profit, before implementation and operating costs, and not a promise.';

export const VERDICT_MEANING: Record<Verdict, string> = {
  Build: 'Worth building around your business',
  Buy: 'An existing tool does this well',
  Skip: 'Not worth your money right now',
};

/* ───────── the request ───────── */

export type PlanContact = { fullName: string; company: string; email: string; phone: string };
export type PlanRequest = PlanContact & { answers: CompletePlanAnswers; otherIndustry: string };

export function checkPlanContact(contact: PlanContact): Partial<Record<keyof PlanContact, string>> {
  const errors: Partial<Record<keyof PlanContact, string>> = {};
  if (contact.fullName.trim().length < 2) errors.fullName = 'Enter your name.';
  if (contact.company.trim().length < 2) errors.company = 'Enter your business name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) errors.email = 'Enter a valid email.';
  if (contact.phone.trim() && (contact.phone.match(/\d/g)?.length ?? 0) < 10) errors.phone = 'Enter a full phone number, or leave it blank.';
  return errors;
}

export function parsePlanRequest(body: unknown): { ok: true; value: PlanRequest } | { ok: false; error: string; field?: string } {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Invalid request.' };
  const record = body as Record<string, unknown>;
  const text = (key: string, max: number) => (typeof record[key] === 'string' ? (record[key] as string).trim().slice(0, max) : '');
  if (text('website', 200)) return { ok: false, error: 'honeypot' };
  const given = record.answers && typeof record.answers === 'object' ? (record.answers as Record<string, unknown>) : {};
  const answers = readPlanAnswers((key) => given[PLAN_STEPS.find((step) => CODES[step] === key)!]);
  if (!answers) return { ok: false, error: 'Some answers are missing. Please go through the questions again.', field: 'answers' };
  const contact: PlanContact = { fullName: text('fullName', 120), company: text('company', 160), email: text('email', 320).toLowerCase(), phone: text('phone', 40) };
  const [field, error] = Object.entries(checkPlanContact(contact))[0] ?? [];
  if (field) return { ok: false, error: error!, field };
  return { ok: true, value: { ...contact, answers, otherIndustry: answers.industry === 'other' ? text('otherIndustry', 80) : '' } };
}

/** Answers and plan as label and value rows, for the alert, the CRM note and the lead. */
export function planSummary(request: PlanRequest): Array<[string, string]> {
  const { answers } = request;
  const plan = buildPlan(answers);
  const label = (step: PlanStepId) => {
    const options = planQuestion(step, answers)!.options;
    return (step === 'drains' ? drainIds(answers[step]) : [answers[step]]).map((id) => options.find((option) => option.id === id)?.label ?? id).join(', ');
  };
  return [
    ['Form', 'Build, Buy or Skip plan'],
    ['Industry', request.otherIndustry ? `${plan.industry.label}: ${request.otherIndustry}` : plan.industry.label],
    ['How customers buy', label('motion')],
    [`${plan.unit.many[0].toUpperCase()}${plan.unit.many.slice(1)} a month`, label('volume')],
    [plan.motion === 'orders' ? 'Come back and buy again' : `Turn into ${plan.sale.many}`, label('rate')],
    [`Gross profit on ${plan.sale.average}`, label('value')],
    [planQuestion('after', answers)!.title, label('after')],
    ['Loses time on', label('drains')],
    ['Tools', label('systems')],
    ['Potential a year', plan.estimate ? `${planDollars(plan.estimate.annual)} gross profit (low end, 1 in 20 recovered)` : 'Not enough to estimate'],
    ...plan.items.map((item): [string, string] => [item.verdict, item.title]),
  ];
}
