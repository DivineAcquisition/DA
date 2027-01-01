/**
 * Copy for the company site's inner pages (divineacquisition.io/…). The
 * homepage's copy is in ./home; the header, footer, call to action and closing
 * invitation every page shares are in ./chrome.
 *
 * Rules this copy follows:
 * - No prices, price ranges, budgets or payment terms.
 * - No clients, case studies, testimonials, partnerships or results.
 * - No named products or other companies of the founder.
 * - One idea per section, and no section that repeats another page.
 */

export const DISCUSS_PATH = '/discuss';
export const CAPABILITIES_PATH = '/capabilities';
export const APPLICATIONS_PATH = '/applications';
export const APPROACH_PATH = '/approach';
export const ABOUT_PATH = '/about';
export const INSIGHTS_PATH = '/insights';

export const ABOUT_PAGE = {
  title: 'About | Divine Acquisition™',
  description:
    'Divine Acquisition™ designs, engineers and implements purpose-built AI applications, agentic systems and intelligent infrastructure for established organizations.',
  headline: 'An engineering firm built on the study of how organizations work.',
  lead: 'We design, build and implement custom AI systems for established organizations. Every engagement begins with the operation itself: its people, processes, information and decisions.',
  how: {
    headline: 'Intelligence without application is unrealized potential.',
    rows: [
      { name: 'Understanding', body: 'How the organization actually works: its people, systems, decisions and constraints.' },
      { name: 'Engineering', body: 'Systems designed around that reality, with intelligence placed where it serves a purpose.' },
      { name: 'Value creation', body: 'Capability the organization can operate, measure and build upon.' },
    ],
  },
  position: {
    headline: 'We are not an automation agency, a chatbot vendor or a software subscription.',
    body: 'We do not resell a platform. Each system is engineered around the organization it serves, with human oversight, security and measurable acceptance criteria designed in from the start.',
  },
  links: [
    { label: 'Read the founder’s letter', href: '/founder' },
    { label: 'Read our philosophy', href: '/philosophy' },
    { label: 'See how we work', href: APPROACH_PATH },
  ],
} as const;

export const APPROACH_PAGE = {
  title: 'Our Approach | Divine Acquisition™',
  description:
    'The Applied Intelligence Framework: Discover, Architect, Validate, Engineer, Implement and Evolve. One connected process that begins with the organization, not the technology.',
  headline: 'Understanding precedes implementation.',
  lead: 'Every engagement follows one connected process. It begins with the organization, not the technology, and continues after deployment.',
  stagesHeadline: 'Six stages, in order.',
  artCaption: 'The measure is drawn before the stone is cut.',
  principlesHeadline: 'Discipline is designed in.',
  principles: [
    { name: 'Disciplined scoping', body: 'Every engagement is bounded in writing: what is in scope, what is not, and what has to be true for the work to proceed.' },
    { name: 'Human oversight', body: 'People remain accountable for consequential decisions. Systems have explicit approval points and escalation paths.' },
    { name: 'Security', body: 'Permissions, data handling and audit logging are part of the architecture from the first review.' },
    { name: 'Measurable acceptance', body: 'Each system is accepted against criteria agreed before engineering begins, so “done” is defined in advance.' },
  ],
} as const;

export const CAPABILITIES_PAGE = {
  title: 'Capabilities | Divine Acquisition™',
  description:
    'Custom AI applications, agentic systems, intelligent infrastructure and business intelligence: four disciplines Divine Acquisition engineers together, around the organization they serve.',
  headline: 'Purpose-built intelligence.',
  lead: 'Four disciplines, engineered together and designed around the organization they serve.',
  lab: {
    id: 'lab',
    headline: 'Engineering, demonstrated.',
    lead: 'Run a system step by step and make the approval decisions yourself. Everything here uses sample data and runs in your browser.',
  },
  technical: {
    headline: 'For technical readers',
    layers: { id: 'how-they-work-together', label: 'A model is not a system: the layers around it' },
    map: { id: 'intelligence-map', label: 'How business data becomes finished work' },
  },
} as const;

export const APPLICATIONS_PAGE = {
  title: 'Applications | Divine Acquisition™',
  description:
    'Where intelligent systems apply across an organization: revenue operations, business operations, workforce intelligence, customer experience and organizational intelligence.',
  headline: 'Every function presents an opportunity.',
  lead: 'Choose a part of the business to see the problems leaders tend to recognize and what can be built around them.',
  problemsLabel: 'Problems leaders recognize',
  applicationsLabel: 'What can be built',
  selectLabel: 'Choose a function',
  close: {
    headline: 'Relevance is found in the process, not the sector.',
    body: 'We work with established, operationally complex organizations, including professional services, accounting and advisory, insurance, recruitment and staffing, distribution and logistics, and manufacturing.',
  },
} as const;

export type Principle = { name: 'Devotion' | 'Innovation' | 'Value' | 'Exclusivity'; interpretation: string; body: string };

export const PHILOSOPHY_PAGE = {
  title: 'Our Philosophy | Divine Acquisition™',
  description: 'The pursuit of value through intelligence. Four founding principles guide what we build and how we build it.',
  headline: 'We believe the greatest creations are built to endure.',
  lead: 'Divine Acquisition was founded on a conviction: innovation should create value beyond the moment of its creation.',
  central: 'Understanding before intervention. Stewardship after implementation.',
  artCaption: 'Antoninus Pius, the adoptive father Marcus Aurelius thanks in the first book of the Meditations.',
  principlesHeadline: 'The pursuit of value through intelligence.',
  principles: [
    {
      name: 'Devotion',
      interpretation: 'Commitment to understanding and solving the underlying problem.',
      body: 'We stay with a problem until its causes are understood, not only its symptoms. Our responsibility extends past the system to the people who depend on it.',
    },
    {
      name: 'Innovation',
      interpretation: 'The disciplined pursuit of better methods, structures and possibilities.',
      body: 'Innovation is careful inquiry into how work could be structured better, and the discipline to test it before we build it.',
    },
    {
      name: 'Value',
      interpretation: 'The transformation of technical capability into meaningful organizational outcomes.',
      body: 'Capability matters when it changes how an organization operates. We measure our work by what it makes possible: systems that are used, understood and sustained.',
    },
    {
      name: 'Exclusivity',
      interpretation: 'Solutions shaped around the organization rather than imposed through generic frameworks.',
      body: 'Every organization has its own structure, constraints and ambitions. We design for those, deliberately and selectively, rather than fitting the business to a template.',
    },
  ] satisfies Principle[],
} as const;

export const INSIGHTS_PAGE = {
  title: 'Insights | Divine Acquisition™',
  headline: 'Ideas at the intersection of intelligence and enterprise.',
  lead: 'Essays, technical explanations and videos on how intelligent systems are designed, and what they change inside organizations.',
} as const;

/** Original plates drawn for these pages by scripts/site-art/engrave.py. Sources: docs/site-image-manifest.md. */
export const PAGE_ART = {
  measure: {
    src: '/site/art/the-measure.webp',
    width: 1120,
    height: 1161,
    alt: 'Engraving of a marble youth in profile, framed by one brushed violet arc.',
  },
  teacher: {
    src: '/site/art/the-teacher.webp',
    width: 1040,
    height: 1084,
    alt: 'Engraving of a marble portrait of the emperor Antoninus Pius, bearded, with a violet band around his brow.',
  },
} as const;
