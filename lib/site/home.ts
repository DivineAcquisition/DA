/**
 * Copy and data for the company homepage (divineacquisition.io). Only the
 * homepage reads this file, so a change here never alters another page.
 *
 * Rules: customer acquisition and business operations carry equal weight; no
 * prices, metrics, client stories or performance promises; every example is
 * fictional; medical examples stay administrative.
 */

import { CAREERS_URL, FOUNDER_PATH, PHILOSOPHY_PATH } from './content';
import { ABOUT_PATH, APPLICATIONS_PATH, APPROACH_PATH, CAPABILITIES_PATH, DISCUSS_PATH, INSIGHTS_PATH } from './corporate';

/**
 * The one primary action. /discuss is a two-step application, and a calendar
 * is offered only after it, so the label asks to request a call, not to book one.
 */
export const HOME_CTA = {
  label: 'Request a Discovery Call',
  href: DISCUSS_PATH,
  note: 'Starts with a short application. We review it and follow up with the next step.',
} as const;

export const HOME_META = {
  title: 'Divine Acquisition™ | Custom AI Systems for Customer Acquisition & Operations',
  description:
    'Divine Acquisition designs, builds and integrates custom AI systems that help established service businesses find new clients, follow up on open opportunities and manage the work that comes after the sale.',
  ogImage: '/site/og-home.jpg',
} as const;

export const HOME_NAV = [
  { label: 'Solutions', href: '#solutions', section: 'solutions' },
  { label: 'Industries', href: '#industries', section: 'industries' },
  { label: 'Our Process', href: '#process', section: 'process' },
  { label: 'About', href: ABOUT_PATH },
] as const;

export const HOME_INTRO = {
  eyebrow: 'For established service businesses &\u00a0professional firms',
  headline: 'Custom AI Systems for Customer Acquisition & Business Operations',
  lead: 'We build AI systems that help your team find new clients, follow up on open opportunities and manage the work that comes after the sale.',
  secondary: { label: 'See How It Works', href: '#how-it-works' },
} as const;

/**
 * The founder video in the hero. It stays off until someone has watched the
 * hosted file and confirmed it suits both services: the film in the repository
 * (video/vsl) works through an acquisition example with an illustrative dollar
 * figure and tells viewers to schedule "below". With `enabled: false` the hero
 * renders without a player. The media id, poster and runtime come from
 * LANDING_VIDEO in lib/acq/landing-content.ts.
 */
export const HOME_VIDEO = { enabled: false } as const;

/* ------------------------------------------------------------------------ */
/* Solutions                                                                 */
/* ------------------------------------------------------------------------ */

export type Solution = {
  id: 'acquisition' | 'operations';
  name: string;
  reason: string;
  capability: string;
  example: [string, string, string];
  measure: string;
};

export const SOLUTIONS = {
  id: 'solutions',
  headline: 'Where does your team lose time or business?',
  artCaption: 'Janus, the Roman god of doorways, looked both ways: toward whoever was arriving, and toward the work inside.',
  items: [
    {
      id: 'acquisition',
      name: 'Customer acquisition',
      reason: 'When inquiries sit in an inbox or proposals go unanswered, your team can miss work it already had a chance to win.',
      capability: 'We build systems that identify potential customers, qualify inquiries, schedule consultations and follow up on outstanding proposals.',
      example: [
        'A prospect asks for an estimate.',
        'The system collects the missing details.',
        'The request goes to the right person with a follow-up date.',
      ],
      measure: 'Time to first response and qualified appointments booked.',
    },
    {
      id: 'operations',
      name: 'Business operations',
      reason: 'Once a client signs, your team may spend hours requesting documents, updating records and checking who owns the next step.',
      capability: 'We connect your existing software so the system can collect information, update records and flag exceptions for your team.',
      example: [
        'A signed agreement starts onboarding.',
        'The system requests missing documents.',
        'The next task is assigned once the file is complete.',
      ],
      measure: 'Staff time per onboarding and time to completion.',
    },
  ] satisfies Solution[],
} as const;

/* ------------------------------------------------------------------------ */
/* Industries                                                                */
/* ------------------------------------------------------------------------ */

export type IndustryExample = { id: string; label: string; acquisition: string; operations: string };

export const INDUSTRY_SECTION = {
  id: 'industries',
  headline: 'What could this look like in your business?',
  selectLabel: 'Choose your industry',
  close: 'Have a different workflow in mind? Bring it to the discovery call.',
} as const;

/** The first entry is what the page shows before anyone chooses. */
export const INDUSTRY_EXAMPLES: [IndustryExample, ...IndustryExample[]] = [
  {
    id: 'accounting',
    label: 'Accounting & CPA firms',
    acquisition: 'Ask new inquiries which services they need and book a consultation with the right advisor.',
    operations: 'Compare received documents with the client checklist and draft a request for missing items.',
  },
  {
    id: 'medical',
    label: 'Medical practices',
    acquisition: 'Route appointment requests to scheduling staff and flag unanswered inquiries.',
    operations: 'Check intake forms for missing administrative details before the visit.',
  },
  {
    id: 'contractors',
    label: 'High-end general contractors',
    acquisition: 'Collect project location, budget range, plans and timeline before a site visit.',
    operations: 'Log change requests and route proposed cost or schedule changes for approval.',
  },
  {
    id: 'home-services',
    label: 'Home services',
    acquisition: 'Follow up on open estimates and book callbacks with interested homeowners.',
    operations: 'Turn approved estimates into work orders and flag scheduling conflicts.',
  },
  {
    id: 'staffing',
    label: 'Staffing firms',
    acquisition: 'Identify employers with relevant openings and prepare tailored outreach for review.',
    operations: 'Track onboarding paperwork and notify the coordinator when items are missing.',
  },
  {
    id: 'med-spas',
    label: 'Med spas',
    acquisition: 'Follow up on consultation inquiries and offer available appointment times.',
    operations: 'Coordinate reminders, rescheduling and front-desk tasks.',
  },
];

/* ------------------------------------------------------------------------ */
/* Demonstration                                                             */
/* ------------------------------------------------------------------------ */

export type KickoffMode = 'today' | 'system';
/** How a field on the sample project record stands at a step. */
export type FieldState = 'good' | 'warn' | 'idle';
export type KickoffStep = {
  title: string;
  owner: string;
  body: string;
  /** The sample record after this step. */
  record: { startDate: [string, FieldState]; project: [string, FieldState]; kickoff: [string, FieldState] };
};

export const KICKOFF = {
  id: 'how-it-works',
  headline: 'Follow an inquiry from first contact to project kickoff.',
  lead: 'A homeowner requests a kitchen renovation and attaches plans. The desired start date is missing.',
  label: 'Illustrative example · Sample data',
  modes: [
    {
      key: 'today',
      label: 'Today',
      end: 'The project starts after the same details have been typed in twice.',
      steps: [
        {
          title: 'An email arrives',
          owner: 'nobody yet',
          body: 'The inquiry waits in a shared inbox.',
          record: { startDate: ['Missing', 'warn'], project: ['In an email', 'warn'], kickoff: ['Not started', 'idle'] },
        },
        {
          title: 'Details are copied',
          owner: 'Office staff',
          body: 'Someone copies the details into the CRM.',
          record: { startDate: ['Missing', 'warn'], project: ['Typed into the CRM', 'warn'], kickoff: ['Not started', 'idle'] },
        },
        {
          title: 'The gap turns up',
          owner: 'Estimator',
          body: 'The estimator has to ask for the missing date.',
          record: { startDate: ['Asked for by hand', 'warn'], project: ['Typed into the CRM', 'warn'], kickoff: ['Not started', 'idle'] },
        },
        {
          title: 'Typed in again',
          owner: 'Project manager',
          body: 'After approval, the project manager re-enters the same information.',
          record: { startDate: ['First week of May', 'good'], project: ['Typed in a second time', 'warn'], kickoff: ['Set up by hand', 'warn'] },
        },
      ],
    },
    {
      key: 'system',
      label: 'With the system',
      end: 'The kickoff checklist is ready, built from details that were entered once.',
      steps: [
        {
          title: 'The gap is caught',
          owner: 'System',
          body: 'The system recognizes the missing date and prepares a question.',
          record: { startDate: ['Question prepared', 'warn'], project: ['Read from the inquiry', 'good'], kickoff: ['Not started', 'idle'] },
        },
        {
          title: 'The homeowner replies',
          owner: 'Estimator',
          body: 'The estimator receives the project summary and a site visit request.',
          record: { startDate: ['First week of May', 'good'], project: ['Summary with the estimator', 'good'], kickoff: ['Not started', 'idle'] },
        },
        {
          title: 'People approve',
          owner: 'Homeowner & project lead',
          body: 'The customer accepts the estimate and the project lead approves the handoff.',
          record: { startDate: ['First week of May', 'good'], project: ['Estimate accepted', 'good'], kickoff: ['Approved by project lead', 'good'] },
        },
        {
          title: 'Kickoff is ready',
          owner: 'Project manager',
          body: 'The system creates the kickoff checklist from the confirmed details.',
          record: { startDate: ['First week of May', 'good'], project: ['Estimate accepted', 'good'], kickoff: ['Checklist ready', 'good'] },
        },
      ],
    },
  ] satisfies { key: KickoffMode; label: string; end: string; steps: [KickoffStep, KickoffStep, KickoffStep, KickoffStep] }[],
} as const;

/* ------------------------------------------------------------------------ */
/* Process                                                                   */
/* ------------------------------------------------------------------------ */

export const PROCESS = {
  id: 'process',
  headline: 'See what we would build before you commit.',
  steps: [
    { name: 'Discover', body: 'We walk through a real process with your team, identify where work gets stuck and agree on what to measure.' },
    { name: 'Demonstrate', body: 'We show how the proposed system would work, estimate the potential impact using your numbers and explain the assumptions behind it.' },
    { name: 'Implement', body: 'We build and connect the system, test it with your team and review performance against the agreed goals.' },
  ],
  link: { label: 'Read the full engineering framework', href: APPROACH_PATH },
} as const;

/* ------------------------------------------------------------------------ */
/* Founder, questions, invitation                                            */
/* ------------------------------------------------------------------------ */

/** Proposed wording in Malik's voice. Needs his approval before it is published. */
export const FOUNDER_NOTE = {
  id: 'founder',
  quote:
    'I like to start with a recent example. Show me the estimate that went quiet or the onboarding task your team keeps chasing. That gives us a place to start and a way to measure whether the system helps.',
  link: { label: 'Read the founder’s letter', href: FOUNDER_PATH },
} as const;

export const HOME_FAQ = {
  id: 'faq',
  headline: 'Questions owners ask',
  items: [
    {
      q: 'What does a project cost?',
      a: 'Scope depends on the workflow, integrations and review requirements. We outline the proposed work and pricing before implementation.',
    },
    {
      q: 'Can you work with our existing software?',
      a: 'We check how your tools share data and what access is available before recommending an integration.',
    },
    {
      q: 'How long does implementation take?',
      a: 'We estimate the timeline after reviewing the workflow, systems and testing requirements with your team.',
    },
    {
      q: 'How do you handle sensitive information?',
      a: 'We identify which information the system needs, who can access it and which actions require approval. We review any industry-specific requirements with you before agreeing on scope.',
    },
    {
      q: 'How do we know it’s working?',
      a: 'We agree on a baseline and compare it with results after launch. That might mean more qualified consultations, fewer incomplete files or less time spent on each handoff.',
    },
  ],
} as const;

export const INVITATION = {
  id: 'engage',
  headline: 'What’s one process you’d like to improve?',
  body: 'Bring a recent example to the call. We’ll walk through how your team handles it today and identify where AI could help, what it would take and how to measure the result.',
} as const;

/* ------------------------------------------------------------------------ */
/* Artwork, footer, old links                                                */
/* ------------------------------------------------------------------------ */

/** Original plates drawn for this page by scripts/site-art/engrave.py. Sources: docs/site-image-manifest.md. */
export const HOME_ART = {
  twoFaces: {
    src: '/site/art/two-faces.webp',
    width: 1360,
    height: 1025,
    alt: 'Engraving of two marble heads joined back to back, a youth facing left and a bearded philosopher facing right, bound by one violet band.',
  },
  veil: {
    src: '/site/art/the-veil.webp',
    width: 1120,
    height: 1000,
    alt: 'Engraving of the philosopher Epikouros with a violet band slipping from his eyes, one eye already clear.',
  },
  credit: 'Original engravings, drawn after Roman marbles in The Metropolitan Museum of Art, Open Access (CC0).',
} as const;

export const HOME_FOOTER = [
  {
    label: 'Company',
    links: [
      { label: 'About', href: ABOUT_PATH },
      { label: 'Founder', href: FOUNDER_PATH },
      { label: 'Philosophy', href: PHILOSOPHY_PATH },
      { label: 'Insights', href: INSIGHTS_PATH },
      { label: 'Careers', href: CAREERS_URL },
    ],
  },
  {
    label: 'Technical',
    links: [
      { label: 'Capabilities', href: CAPABILITIES_PATH },
      { label: 'Applications', href: APPLICATIONS_PATH },
      { label: 'Engineering framework', href: APPROACH_PATH },
    ],
  },
] as const;

/** Section ids the previous homepage used, and the section that answers them now. */
export const OLD_ANCHORS = {
  solutions: ['perspective', 'challenge', 'capabilities'],
  industries: ['applications'],
  'how-it-works': ['lab', 'architecture'],
  process: ['approach'],
  founder: ['philosophy'],
  engage: [],
} as const satisfies Record<string, readonly string[]>;
