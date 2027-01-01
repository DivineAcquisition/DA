/**
 * Copy for the careers homepage, its header and its footer. Position copy lives
 * in positions.ts. The page is drawn with the company site's kit, in
 * outlined cards: a hiring page is scanned and compared more than it is read.
 */

export const CAREERS_ORIGIN = 'https://hiring.divineacquisition.io';

/** Four homepage sections; role pages link back to them. */
export const CAREERS_NAV = [
  { label: 'Roles', section: 'opportunities' },
  { label: 'How we work', section: 'philosophy' },
  { label: 'How we hire', section: 'process' },
  { label: 'Questions', section: 'faq' },
] as const;

export const CAREERS_FOOTER = [
  { label: 'Roles', href: '/hiring#opportunities' },
  { label: 'How we hire', href: '/hiring#process' },
  { label: 'Questions', href: '/hiring#faq' },
  { label: 'Image credits', href: '/hiring/credits' },
  { label: 'Divine Acquisition', href: 'https://divineacquisition.io' },
] as const;

/** Drawn for this page by scripts/site-art/engrave.py. Sources: docs/site-image-manifest.md. */
export const CAREERS_ART = {
  dialogue: {
    src: '/site/art/the-dialogue.webp',
    width: 1400,
    height: 789,
    alt: 'Engraving of a bearded marble philosopher and a marble youth face to face, one violet band bound around both their heads.',
    caption: 'The philosopher and the student, joined by one line of thought.',
  },
} as const;

export const HERO = {
  headline: 'The pursuit of intelligence requires exceptional minds.',
  lead: 'Join a new generation of thinkers, engineers and strategists devoted to advancing enterprise through artificial intelligence.',
  primary: { href: '#opportunities', label: 'See the Roles' },
  secondary: { href: '#process', label: 'How We Hire' },
} as const;

export const PHILOSOPHY = {
  headline: 'We seek thinkers who build.',
  lead: 'We design and implement custom AI applications, agentic systems and the infrastructure they run on. The work asks for people who can reason about a problem and then make something that solves it.',
  theses: [
    {
      name: 'Intellectual curiosity',
      body: 'You want to know how a business actually works before deciding what it needs. Questions come before answers.',
    },
    {
      name: 'Independent reasoning',
      body: 'You think from first principles, form your own view, and can defend it with evidence or change it when the evidence does.',
    },
    {
      name: 'Disciplined execution',
      body: 'Ideas are cheap. You finish, test, document and own what you ship, including the parts nobody sees.',
    },
    {
      name: 'Meaningful value',
      body: 'You measure your work by what it makes possible for the people who depend on it, not by its novelty.',
    },
  ],
  link: { label: 'Read our philosophy', href: 'https://divineacquisition.io/philosophy' },
} as const;

export const ARCHITECTURE_COPY = {
  headline: 'Three disciplines. One system.',
  lead: 'Every engagement moves from understanding to implementation. Each position owns part of that path. Choose a stage, or a role, to see who does what.',
} as const;

export const OPPORTUNITIES_COPY = {
  headline: 'A small number of positions, deliberately.',
  lead: 'Each one shows its real status. “Hiring” is an active vacancy. “Talent Network” means you can register interest in a role we are not hiring for today.',
  payNote: 'Where pay is not yet published, it is agreed with each candidate and confirmed in writing before any offer. When a role opens as a vacancy, its good-faith pay range is published with it.',
} as const;

export const STANDARDS = {
  headline: 'How we expect the work to be done.',
  lead: 'These standards apply to every position, commercial and technical.',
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
  headline: 'Six steps, each one considered.',
  lead: 'The same order for every position. We do not publish a fixed timeline, because the pace depends on the role and the conversations involved. We tell you where you stand.',
} as const;

export const FAQS = [
  {
    q: 'What does “Talent Network” mean?',
    a: 'A Talent Network position is one we have defined but are not actively hiring for today. You can register your interest; it is recorded against the position and read by a person. If the position is authorized for recruitment, we contact people in the network first. It is not an offer or a commitment to hire.',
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
    q: 'Is the work remote, and is it full-time?',
    a: 'It is remote, with working overlap in U.S. Eastern business hours. We consider full-time, part-time and project-based arrangements for the engineering and consulting roles. The arrangement, hours and start date are agreed with each candidate and confirmed in writing before any work begins. Nothing on this site is an offer of employment.',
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
