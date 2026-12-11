/**
 * Copy for the corporate website (divineacquisition.io): Divine Acquisition
 * as a custom AI engineering, implementation and value-creation firm.
 *
 * Rules this copy follows:
 * - No prices, price ranges, budgets or payment terms.
 * - No clients, case studies, testimonials, partnerships or results.
 * - No named products or other companies of the founder.
 * - Industry-agnostic: relevance is shown by function and process.
 */

export const DISCUSS_PATH = '/discuss';
export const CAPABILITIES_PATH = '/capabilities';
export const APPLICATIONS_PATH = '/applications';
export const APPROACH_PATH = '/approach';
export const ABOUT_PATH = '/about';
export const INSIGHTS_PATH = '/insights';

export const CORPORATE = {
  title: 'Divine Acquisition™ | Custom AI Engineering & Implementation',
  description:
    'Divine Acquisition designs and implements custom AI applications, agentic systems and intelligent infrastructure that advance how established organizations operate, grow and create value.',
  positioning: 'Custom AI Engineering & Implementation',
  primaryCta: 'Discuss Your Project',
  secondaryCta: 'Explore Our Capabilities',
} as const;

export const HOME_HERO = {
  eyebrow: 'Strategy · Intelligence · Engineering',
  headline: 'Engineering intelligence into enterprise.',
  lead: 'We design and implement custom AI applications, agentic systems and intelligent infrastructure that advance how organizations operate, grow and create value.',
} as const;

export const PERSPECTIVE = {
  id: 'perspective',
  index: '02',
  eyebrow: 'Our perspective',
  headline: 'Intelligence without application is unrealized potential.',
  body: [
    'Artificial intelligence is not inherently valuable simply because it exists. Its value emerges through the systems, decisions and processes into which it is applied.',
    'We begin by understanding how organizations function before determining where intelligence can create meaningful improvement.',
  ],
  relation: [
    { name: 'Understanding', detail: 'How the organization actually works: its people, systems, decisions and constraints.' },
    { name: 'Engineering', detail: 'Systems designed around that reality, with intelligence placed where it serves a purpose.' },
    { name: 'Value Creation', detail: 'Capability the organization can operate, measure and build upon.' },
  ],
} as const;

export const CHALLENGE = {
  id: 'challenge',
  index: '03',
  eyebrow: 'The organizational challenge',
  headline: 'The limitations of a business often exist between its systems.',
  body: [
    'Organizations rarely become complex all at once. Each new tool, team and process solves a problem of its own. Over time, information, software, people and decisions drift apart.',
    'The work that holds them together—re-entering data, chasing approvals, reconciling records, remembering what happened last time—falls to people. It is rarely visible, and it rarely scales.',
  ],
  problems: [
    'Fragmented business infrastructure',
    'Repetitive administrative work',
    'Underutilized organizational data',
    'Operational bottlenecks',
    'Inconsistent execution',
    'Limited institutional knowledge',
    'Growth constrained by manual coordination',
  ],
} as const;

export const CAPABILITIES_SECTION = {
  id: 'capabilities',
  index: '04',
  eyebrow: 'Engineering capabilities',
  headline: 'Purpose-built intelligence.',
  lead: 'Four disciplines, engineered together. Each is designed around the organization it serves rather than adapted from a generic product.',
} as const;

export const FUNCTIONS_SECTION = {
  id: 'applications',
  index: '05',
  eyebrow: 'Intelligence across the organization',
  headline: 'Every function presents an opportunity.',
  lead: 'Opportunities are found in the processes, decisions and handoffs inside each function. Select a function to see the problems executives tend to recognize, and what can be engineered around them.',
} as const;

export const ARCHITECTURE_SECTION = {
  id: 'architecture',
  index: '06',
  eyebrow: 'The architecture of intelligence',
  headline: 'A model is not a system.',
  body: [
    'Access to a language model is the beginning of a system, not the system itself. A model reasons over what it is given. It does not, on its own, know your business, remember prior work, follow your permissions or act inside your software.',
    'Reliable intelligent infrastructure coordinates many functions—context, state, planning, tools, approvals and evaluation—so the behavior of the whole is dependable even when individual parts are probabilistic. Understanding how those parts relate is the core of our engineering.',
  ],
} as const;

export const LAB_SECTION = {
  id: 'lab',
  index: '07',
  eyebrow: 'Intelligence lab',
  headline: 'Engineering, demonstrated.',
  lead: 'Three illustrative simulations of how intelligent systems behave inside real operations: step by step, with exceptions, approvals and an execution trace. They run in your browser on synthetic data. They are not connected to any customer system.',
} as const;

export const APPROACH_SECTION = {
  id: 'approach',
  index: '08',
  eyebrow: 'Our approach · The Applied Intelligence Framework',
  headline: 'Understanding precedes implementation.',
  body: [
    'Every engagement follows one connected process. It begins with the organization, not the technology, and continues after deployment.',
    'Scope is disciplined and written down. People stay in control of consequential decisions. Security and permissions are designed in from the first architecture review, and each system is accepted against criteria agreed before engineering begins.',
  ],
} as const;

export type Principle = {
  numeral: string;
  name: 'Devotion' | 'Innovation' | 'Value' | 'Exclusivity';
  interpretation: string;
  body: string;
  image: 'marcusAurelius' | 'melencolia' | 'carceriWheel' | 'sangallo';
};

export const PHILOSOPHY_SECTION = {
  id: 'philosophy',
  index: '09',
  eyebrow: 'Philosophy',
  headline: 'The pursuit of value through intelligence.',
  lead: 'Four founding principles guide what we build and how we build it. They predate our work in artificial intelligence and remain unchanged by it.',
  principles: [
    {
      numeral: 'I',
      name: 'Devotion',
      interpretation: 'Commitment to understanding and solving the underlying problem.',
      body: 'We stay with a problem until its causes are understood, not only its symptoms. Our responsibility extends past the system to the people who depend on it.',
      image: 'marcusAurelius',
    },
    {
      numeral: 'II',
      name: 'Innovation',
      interpretation: 'The disciplined pursuit of better methods, structures and possibilities.',
      body: 'Innovation is not technology for its own sake. It is careful inquiry into how work could be structured better—and the discipline to test it before we build it.',
      image: 'melencolia',
    },
    {
      numeral: 'III',
      name: 'Value',
      interpretation: 'The transformation of technical capability into meaningful organizational outcomes.',
      body: 'Capability matters when it changes how an organization operates. We measure our work by what it makes possible: systems that are used, understood and sustained.',
      image: 'carceriWheel',
    },
    {
      numeral: 'IV',
      name: 'Exclusivity',
      interpretation: 'Solutions shaped around the specific requirements of the organization rather than imposed through generic frameworks.',
      body: 'Every organization has its own structure, constraints and ambitions. We design for those, deliberately and selectively, rather than fitting the business to a template.',
      image: 'sangallo',
    },
  ] satisfies Principle[],
} as const;

export const FOUNDER_SECTION = {
  id: 'founder',
  index: '10',
  eyebrow: 'Founder',
  headline: 'To create is a gift. To create value is a responsibility.',
  body: [
    'Divine Acquisition was founded by Malik Sannie on the conviction that innovation should be guided by something greater than novelty.',
    'His work brings systems thinking, business strategy and engineering together with a first-principles view of how organizations create value—informed by a long study of philosophy, particularly the writings of Marcus Aurelius on duty, discipline and judgment.',
  ],
  disciplines: ['Systems thinking', 'Business strategy', 'Artificial intelligence', 'Engineering', 'First-principles reasoning', 'Enterprise value creation'],
} as const;

export const INSIGHTS_SECTION = {
  id: 'insights',
  index: '11',
  eyebrow: 'Insights',
  headline: 'Ideas at the intersection of intelligence and enterprise.',
  lead: 'Essays, technical explanations, architecture notes and videos on how intelligent systems are designed, and what they change inside organizations.',
} as const;

export const ENGAGEMENT = {
  id: 'engage',
  index: '12',
  eyebrow: 'Engagement',
  headline: 'What could we engineer for your organization?',
  lead: 'Whether you have a defined AI initiative or a complex operational challenge, we begin by understanding the problem, evaluating the opportunity and determining an appropriate path forward.',
  steps: [
    { index: '01', name: 'Share your business context', body: 'A short application about your organization and the challenge or initiative in front of you.' },
    { index: '02', name: 'Discuss the opportunity', body: 'A focused conversation about how the work happens today and what would need to change.' },
    { index: '03', name: 'Evaluate technical feasibility', body: 'We test the critical assumptions—data, systems, permissions, risk—before proposing anything.' },
    { index: '04', name: 'Establish the implementation scope', body: 'A written scope with deliverables and acceptance criteria, if there is a sound path forward.' },
  ],
} as const;

export const AUDIENCE = {
  industries: [
    'Professional services',
    'Accounting & advisory',
    'Insurance',
    'Recruitment & staffing',
    'Distribution & logistics',
    'Manufacturing',
    'Other operationally complex organizations',
  ],
  roles: ['Founders', 'CEOs', 'COOs', 'Managing Partners', 'Presidents', 'Operational executives', 'Transformation leaders'],
} as const;

export const ABOUT_PAGE = {
  headline: 'An engineering firm built on the study of how organizations work.',
  body: [
    'Divine Acquisition™ designs, engineers and implements purpose-built AI applications, agentic systems and intelligent infrastructure for established organizations.',
    'We work at the intersection of artificial intelligence, business strategy, systems engineering and organizational design. Our engagements begin with the operation itself—its people, processes, information and decisions—and end with systems the organization can run, understand and extend.',
    'We are not an automation agency, a chatbot vendor or a subscription software company. We do not resell a platform. Each system is engineered around the requirements of the organization it serves, with human oversight, security and measurable acceptance criteria designed in from the start.',
  ],
  notList: ['A generic AI automation agency', 'A chatbot provider', 'A marketing agency', 'A freelance development shop', 'A subscription software platform'],
} as const;
