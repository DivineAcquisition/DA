import { ABOUT } from '@/lib/site/content';

/**
 * Copy for the careers homepage. Position copy lives in positions.ts; the four
 * founding principles are the company site's own (lib/site/content.ts), so the
 * two sites cannot describe them differently.
 */

export const CAREERS_ORIGIN = 'https://hiring.divineacquisition.io';

export const HERO = {
  eyebrow: 'Intelligence · Engineering · Enterprise',
  headline: 'The pursuit of intelligence requires exceptional minds.',
  lead: 'Join a new generation of thinkers, engineers and strategists devoted to advancing enterprise through artificial intelligence.',
  primary: { href: '#opportunities', label: 'Explore Opportunities' },
  secondary: { href: '#philosophy', label: 'Our Philosophy' },
} as const;

export const PHILOSOPHY = {
  eyebrow: 'Philosophy',
  headline: 'We seek thinkers who build.',
  lead: 'Divine Acquisition works at the intersection of artificial intelligence, business strategy, systems engineering and enterprise value creation. We design and implement custom intelligent applications, agentic systems and connected business infrastructure. The work asks for people who can reason about a problem and then make something that solves it.',
  theses: [
    {
      numeral: 'i',
      name: 'Intellectual curiosity',
      body: 'You want to know how a business actually works before deciding what it needs. Questions come before answers.',
    },
    {
      numeral: 'ii',
      name: 'Independent reasoning',
      body: 'You think from first principles, form your own view, and can defend it with evidence or change it when the evidence does.',
    },
    {
      numeral: 'iii',
      name: 'Disciplined execution',
      body: 'Ideas are cheap. You finish, test, document and own what you ship, including the parts nobody sees.',
    },
    {
      numeral: 'iv',
      name: 'Meaningful value',
      body: 'You measure your work by what it makes possible for the people who depend on it, not by its novelty.',
    },
  ],
  principlesLabel: 'Four foundational principles',
  principles: ABOUT.principles,
} as const;

export const ARCHITECTURE_COPY = {
  eyebrow: 'Organizational architecture',
  headline: 'Three disciplines. One system.',
  lead: 'Every engagement moves from understanding to implementation. Each position owns part of that path and hands the next stage something it can trust. Choose a stage, or a role, to see who does what.',
} as const;

export const OPPORTUNITIES_COPY = {
  eyebrow: 'Opportunities',
  headline: 'A small number of positions, deliberately.',
  lead: 'Three engineering and consulting positions and the SDR Placement program, side by side: what each one is, what it pays as far as it has been set, and its genuine recruitment status.',
} as const;

export const STANDARDS = {
  eyebrow: 'Engineering standards',
  headline: 'How we expect the work to be done.',
  lead: 'These standards apply to every position, commercial and technical. They are what we hold ourselves to, and what we look for in the people we work with.',
  items: [
    { name: 'Understand before building.', body: 'Learn the business, the people and the constraint before proposing a system.' },
    { name: 'Think from first principles.', body: 'Reason from what is true about the problem, not from what is fashionable.' },
    { name: 'Engineer for reliability.', body: 'Design for the malformed input, the failed call and the edge case, not only the demo.' },
    { name: 'Use AI development tools responsibly.', body: 'Use them to go further, never as a substitute for understanding what you ship.' },
    { name: 'Maintain independent technical judgment.', body: 'Say what you believe is right, with reasons, even when it is inconvenient.' },
    { name: 'Protect confidential information.', body: 'Client data, credentials and internal knowledge stay where they belong.' },
    { name: 'Document architectural decisions.', body: 'Write down what was decided and why, so the next person does not have to guess.' },
    { name: 'Evaluate outcomes.', body: 'Measure whether the system did what it was meant to do, and say so when it did not.' },
    { name: 'Take ownership of commitments.', body: 'Meet them, or renegotiate early and in the open.' },
  ],
} as const;

export const PROCESS_COPY = {
  eyebrow: 'Selection process',
  headline: 'Six steps, each one considered.',
  lead: 'The same order for every position, with an evaluation designed for the role. We do not publish a fixed timeline: the pace depends on the position’s status and the conversations involved, and we tell you where you stand.',
} as const;

export const FAQS = [
  {
    q: 'What does Divine Acquisition do?',
    a: 'We design and implement custom AI engineering for businesses: intelligent applications, agentic systems and the connected infrastructure they run on, from discovery and architecture through validation and implementation.',
  },
  {
    q: 'What does “Talent Network” mean?',
    a: 'A Talent Network position is one we have defined but are not actively hiring for today. You can register your interest; it is recorded against the position and read by a person. If the position is authorized for recruitment, we contact people in the network first. It is not an offer or a commitment to hire.',
  },
  {
    q: 'Are these positions open right now?',
    a: 'Each position shows its genuine status: Talent Network, Hiring, Paused or Closed. Only a position marked Hiring is an active vacancy. The status on the role page is always the current one.',
  },
  {
    q: 'Is the AI Solutions Consultant an SDR or appointment-setting role?',
    a: 'No. Opportunities reach the consultant from our acquisition infrastructure. The role is consultative: discovery, qualification, scoping with engineering, proposals and closing. Final pricing, scope and contractual commitments are approved by the founder.',
  },
  {
    q: 'Do I need experience with every technology listed?',
    a: 'No. The competencies describe the work. Equivalent experience with comparable languages, frameworks and platforms is sufficient. For the Applied AI Engineer, we look for understanding that goes beyond prompt engineering and basic automation tools.',
  },
  {
    q: 'What does the role-specific evaluation involve?',
    a: 'It is a practical exercise designed for the position: a discovery scenario for the consultant, a system design and technical review for the engineers. It is built for assessment, and we explain its scope before it starts.',
  },
  {
    q: 'Are engagements full-time, part-time or project-based?',
    a: 'We consider each of these. The arrangement, hours and start date are agreed with each candidate and confirmed in writing before any work begins. Nothing on this site is an offer of employment.',
  },
  {
    q: 'Is the work remote?',
    a: 'Yes. We collaborate remotely, with working overlap in U.S. Eastern business hours. Confidential client work is covered by a written confidentiality agreement.',
  },
  {
    q: 'Why is no salary listed?',
    a: 'Compensation has not been set for positions that are not yet open. When a position opens as a vacancy, its good-faith pay range is published on the role page, as pay-transparency laws require. Tell us the arrangement you expect in the application.',
  },
  {
    q: 'Is AI used to review applications?',
    a: 'AI may help summarize and organize what you send so reviewers can read it carefully. It does not score, rank, advance or decline anyone. Every recruitment decision is made by an authorized person.',
  },
  {
    q: 'I applied for a role you used to advertise. What happens to my application?',
    a: 'It stays on record and remains visible to our team. You are welcome to submit for one of the current positions as well.',
  },
] as const;

export const CLOSING = {
  headline: 'If you think before you build, we would like to hear from you.',
  lead: 'Read the positions, choose the one that fits, and tell us about the work you have done. A person reads every submission.',
} as const;
