/**
 * The careers positions: one definition per role, read by the careers
 * homepage, the role pages, the application form, the submission action, the
 * structured data and the Talent desk. Copy lives here once so the card, the
 * role page and the search description cannot drift apart.
 *
 * Nothing here is a hiring commitment. A position says what the work is and
 * what we look for; its recruitment status says whether we are hiring for it
 * today. Compensation and engagement terms are configured per position and are
 * only shown as figures when they have actually been set.
 */

/* ---------------------------------------------------------------------------
 * Recruitment status
 * ------------------------------------------------------------------------- */

export const RECRUITMENT_STATUSES = ['draft', 'talent_network', 'open', 'paused', 'closed'] as const;
export type RecruitmentStatus = (typeof RECRUITMENT_STATUSES)[number];

/** What a submission to a position is recorded as. */
export type SubmissionKind = 'application' | 'expression_of_interest';

export type StatusMeta = {
  label: string;
  /** Shown on the card and the role page beside the badge. */
  description: string;
  /** Listed on the public careers site. Draft positions are not. */
  listed: boolean;
  /** A genuine vacancy: the only status that shows an active hiring indicator or publishes JobPosting data. */
  activeVacancy: boolean;
  /** What a submission is recorded as, or null when the position takes none. */
  accepts: SubmissionKind | null;
  tone: 'live' | 'network' | 'quiet';
};

export const STATUS_META: Record<RecruitmentStatus, StatusMeta> = {
  draft: {
    label: 'Draft',
    description: 'This position is being prepared and is not published.',
    listed: false,
    activeVacancy: false,
    accepts: null,
    tone: 'quiet',
  },
  talent_network: {
    label: 'Talent Network',
    description:
      'We are not hiring for this position today. Register your interest and we will contact you if and when the role is authorized.',
    listed: true,
    activeVacancy: false,
    accepts: 'expression_of_interest',
    tone: 'network',
  },
  open: {
    label: 'Hiring',
    description: 'This is an active vacancy. Applications are reviewed as they arrive.',
    listed: true,
    activeVacancy: true,
    accepts: 'application',
    tone: 'live',
  },
  paused: {
    label: 'Paused',
    description: 'Recruitment for this position is paused. We are not accepting new submissions at the moment.',
    listed: true,
    activeVacancy: false,
    accepts: null,
    tone: 'quiet',
  },
  closed: {
    label: 'Closed',
    description: 'This position is closed and is not accepting submissions.',
    listed: true,
    activeVacancy: false,
    accepts: null,
    tone: 'quiet',
  },
};

export function isRecruitmentStatus(value: string): value is RecruitmentStatus {
  return (RECRUITMENT_STATUSES as readonly string[]).includes(value);
}

/* ---------------------------------------------------------------------------
 * Compensation and engagement
 * ------------------------------------------------------------------------- */

export type PayUnit = 'YEAR' | 'MONTH' | 'HOUR' | 'PROJECT';

/**
 * Either nothing has been set (and the page says so plainly) or a real range.
 * Pay-transparency laws in several US states require a good-faith range on any
 * posting that can be performed there, and a remote role can be; an open
 * position therefore must carry a range (see validatePosition).
 */
export type Compensation =
  | { kind: 'undisclosed'; note: string }
  | {
      kind: 'range';
      currency: 'USD';
      min: number;
      max: number;
      unit: PayUnit;
      /** e.g. "Base salary" or "Project fee", shown beside the range. */
      basis: string;
      /** Anything else the range depends on, stated plainly. */
      note?: string;
    };

export type Engagement = {
  /** Short line for the card, e.g. "Remote · arrangement agreed per candidate". */
  summary: string;
  location: string;
  /** How the work could be structured. Stated as what we consider, not as an offer. */
  arrangement: string;
  details: string[];
  /** schema.org employmentType values, published in JobPosting data only when set. */
  employmentTypes?: Array<'FULL_TIME' | 'PART_TIME' | 'CONTRACTOR' | 'TEMPORARY'>;
  /** ISO country codes candidates must work from, published only when set. */
  applicantCountries?: string[];
};

const UNIT_LABEL: Record<PayUnit, string> = { YEAR: 'per year', MONTH: 'per month', HOUR: 'per hour', PROJECT: 'per project' };

export function formatCompensation(compensation: Compensation): string {
  if (compensation.kind === 'undisclosed') return 'Not yet published';
  const money = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: compensation.currency, maximumFractionDigits: 0 }).format(value);
  return `${money(compensation.min)}–${money(compensation.max)} ${UNIT_LABEL[compensation.unit]}`;
}

/* ---------------------------------------------------------------------------
 * The application
 * ------------------------------------------------------------------------- */

export type Question = {
  /** Stable key. Answers are stored under it together with the prompt as asked. */
  id: 'q1' | 'q2' | 'q3' | 'q4';
  prompt: string;
  hint: string;
};

export type FieldRule = 'required' | 'optional' | 'hidden';

export type ApplicationFields = {
  /** GitHub or portfolio link. */
  work: FieldRule;
  /** Label for the work link, which differs by role. */
  workLabel: string;
  resume: Exclude<FieldRule, 'required'>;
};

/* ---------------------------------------------------------------------------
 * Positions
 * ------------------------------------------------------------------------- */

export type Position = {
  slug: string;
  number: '01' | '02' | '03';
  title: string;
  department: string;
  specialization: string;
  seniority: string;
  /** The configured status. resolvePositions() applies any deployment override. */
  status: RecruitmentStatus;
  mission: string;
  /** One line for the organizational diagram. */
  systemRole: string;
  responsibilities: string[];
  competencies: string[];
  /** Said once under the competencies, where it applies. */
  competencyNote?: string;
  preferred: string[];
  performance: string[];
  /** Boundaries of the role's authority, stated on the role page. */
  authority?: string[];
  /** What the role-specific evaluation consists of. */
  evaluation: string;
  /** Criteria reviewers score in the Talent desk. */
  criteria: string[];
  engagement: Engagement;
  compensation: Compensation;
  fields: ApplicationFields;
  questions: [Question, Question, Question, Question];
  /** Required before a position can be set to open: the date the vacancy is published. */
  postedOn?: string;
  /** Optional closing date for an open vacancy (ISO date). */
  validThrough?: string;
  seo: { title: string; description: string };
};

const AVAILABILITY_QUESTION: Question = {
  id: 'q4',
  prompt: 'What is your availability and expected compensation arrangement?',
  hint: 'When you could start, the hours you can commit, and the compensation structure you expect: salary, contract rate or project fee.',
};

const REMOTE_ENGAGEMENT: Engagement = {
  summary: 'Remote · arrangement agreed per candidate',
  location: 'Remote, with working overlap in U.S. Eastern business hours',
  arrangement: 'Agreed with each candidate',
  details: [
    'We consider full-time, part-time and project-based arrangements. Which one applies is agreed with you; nothing is assumed from this page.',
    'Hours, time-zone overlap, reporting line and the start date are confirmed in writing before any work begins.',
    'Engagements involving confidential client information are covered by a written confidentiality agreement.',
  ],
};

const UNDISCLOSED: Compensation = {
  kind: 'undisclosed',
  note: 'Compensation has not been set for this position. It is agreed per engagement and confirmed in writing before any offer. If the position opens as a vacancy, a good-faith pay range will be published here as required by applicable pay-transparency law.',
};

export const POSITIONS: Position[] = [
  {
    slug: 'ai-solutions-consultant',
    number: '01',
    title: 'AI Solutions Consultant',
    department: 'Commercial Development',
    specialization: 'Consultative Discovery & Engagements',
    seniority: 'Mid–Senior',
    status: 'talent_network',
    mission:
      'Identify valuable commercial opportunities, understand complex business requirements and convert qualified prospects into custom AI engineering engagements.',
    systemRole: 'Develops qualified opportunities into well-understood, well-scoped engagements.',
    responsibilities: [
      'Conduct business discovery and qualification.',
      'Understand organizational processes and challenges.',
      'Identify potential AI implementation opportunities.',
      'Communicate technical solutions to nontechnical executives.',
      'Collaborate with engineering on feasibility and scope.',
      'Present approved commercial proposals.',
      'Manage sales opportunities and follow-ups.',
      'Close qualified engagements.',
      'Maintain accurate pipeline records.',
      'Coordinate commercial-to-engineering handoffs.',
    ],
    competencies: [
      'B2B consultative sales experience.',
      'Strong business communication.',
      'Understanding of business operations.',
      'Familiarity with artificial intelligence and software implementation.',
      'Ability to communicate technical value clearly.',
      'Commercial judgment and negotiation ability.',
      'Ability to develop executive relationships.',
    ],
    preferred: [
      'Experience selling software, data or technical services into operations-led organizations.',
      'Experience scoping work alongside engineers, and seeing it through delivery.',
      'A disciplined approach to pipeline management and written follow-up.',
      'Working knowledge of how language models are applied inside business processes.',
    ],
    performance: [
      'Qualified opportunities advance with documented discovery and an agreed next step.',
      'Proposals reflect scope that engineering has validated as feasible.',
      'Pipeline records are accurate and current, so forecasts can be trusted.',
      'Handoffs give engineering the problem, the constraints, the stakeholders and the measure of success.',
      'Clients hear accurate expectations, and the relationships hold up after the sale.',
    ],
    authority: [
      'This is not an appointment-setting or SDR role. Opportunities reach you from our acquisition infrastructure; you develop and convert them.',
      'Final pricing, scope and contractual commitments require founder approval.',
    ],
    evaluation:
      'A structured discovery exercise on a realistic business scenario, followed by a conversation about how you would qualify it, scope it with engineering and advance it.',
    criteria: ['Discovery depth', 'Commercial judgment', 'Executive communication', 'Technical fluency', 'Integrity of commitments'],
    engagement: REMOTE_ENGAGEMENT,
    compensation: UNDISCLOSED,
    fields: { work: 'hidden', workLabel: 'Portfolio or website', resume: 'optional' },
    questions: [
      {
        id: 'q1',
        prompt: 'Describe your experience selling complex B2B solutions.',
        hint: 'What you sold, to whom, the typical deal and sales cycle, and your part in winning it.',
      },
      {
        id: 'q2',
        prompt: "How do you conduct discovery to understand an organization's business challenges?",
        hint: 'Walk us through a real discovery: what you asked, what you learned, and how it changed the proposal.',
      },
      {
        id: 'q3',
        prompt: 'How do you handle objections when selling a technical solution?',
        hint: 'A specific objection you met, how you answered it, and what happened next.',
      },
      AVAILABILITY_QUESTION,
    ],
    seo: {
      title: 'AI Solutions Consultant',
      description:
        'AI Solutions Consultant at Divine Acquisition: conduct business discovery, scope custom AI engineering engagements with our engineers, and convert qualified opportunities. Mid–Senior, remote. Talent Network.',
    },
  },
  {
    slug: 'applied-ai-engineer',
    number: '02',
    title: 'Applied AI Engineer',
    department: 'Engineering',
    specialization: 'Artificial Intelligence & Systems',
    seniority: 'Mid–Senior',
    status: 'talent_network',
    mission:
      'Develop reliable intelligent systems that connect artificial intelligence with business context, organizational processes and controlled execution capabilities.',
    systemRole: 'Builds the agents, context and evaluations that make intelligence dependable.',
    responsibilities: [
      'Develop AI-powered applications and agents.',
      'Implement tool calling and structured outputs.',
      'Develop context engineering systems.',
      'Build retrieval and memory infrastructure.',
      'Develop agent orchestration.',
      'Implement AI evaluations.',
      'Develop permission and approval mechanisms.',
      'Integrate language models with business applications.',
      'Implement exception handling.',
      'Test and document intelligent systems.',
    ],
    competencies: [
      'Python and/or TypeScript.',
      'Language model APIs.',
      'Agent orchestration.',
      'Retrieval-augmented generation.',
      'Context engineering.',
      'Tool calling.',
      'Structured outputs.',
      'Evaluation frameworks.',
      'Production AI engineering.',
    ],
    competencyNote:
      'You will be asked to demonstrate technical understanding beyond prompt engineering and basic automation tools: how the system behaves, fails and is measured.',
    preferred: [
      'Language-model features shipped to real users or operators, and maintained after launch.',
      'Evaluation datasets, regression suites or human review loops you designed.',
      'A background in backend services, data engineering or distributed systems.',
      'Human-in-the-loop approval design for actions with real consequences.',
    ],
    performance: [
      'Systems behave predictably on real inputs, including malformed and adversarial ones.',
      'Every capability ships with an evaluation and a documented failure mode.',
      'Consequential actions are gated by permissions and, where appropriate, human approval.',
      'Architectural decisions are written down where the next engineer will find them.',
      'Commitments are met, or renegotiated early and in the open.',
    ],
    evaluation:
      'A technical review of a system you have built, and a practical design exercise on an agent that must act reliably inside a business system.',
    criteria: ['Systems design', 'Language-model engineering depth', 'Evaluation rigor', 'Reliability and safety', 'Technical communication'],
    engagement: REMOTE_ENGAGEMENT,
    compensation: UNDISCLOSED,
    fields: { work: 'optional', workLabel: 'GitHub or portfolio', resume: 'optional' },
    questions: [
      {
        id: 'q1',
        prompt: 'Describe an intelligent system you have personally engineered and your contribution.',
        hint: 'What it did, how it was built, what you personally owned, and how it performed in use.',
      },
      {
        id: 'q2',
        prompt: 'How would you architect an AI agent that interacts reliably with business systems?',
        hint: 'Context, tools, permissions, approvals, failure handling and observability: whatever you consider essential.',
      },
      {
        id: 'q3',
        prompt: 'How do you evaluate the reliability and accuracy of AI-powered functionality?',
        hint: 'Datasets, metrics, review loops and how results changed what you shipped.',
      },
      AVAILABILITY_QUESTION,
    ],
    seo: {
      title: 'Applied AI Engineer',
      description:
        'Applied AI Engineer at Divine Acquisition: build agents, tool calling, retrieval, context engineering and evaluations that connect language models to real business systems. Mid–Senior, remote. Talent Network.',
    },
  },
  {
    slug: 'full-stack-engineer',
    number: '03',
    title: 'Full-Stack Software Engineer',
    department: 'Engineering',
    specialization: 'Software & Infrastructure',
    seniority: 'Mid–Senior',
    status: 'talent_network',
    mission:
      'Engineer secure, reliable and maintainable business applications that provide the operational environment for intelligent systems.',
    systemRole: 'Engineers the applications, data and controls the intelligence runs inside.',
    responsibilities: [
      'Develop modern application interfaces.',
      'Engineer backend infrastructure.',
      'Design databases and business logic.',
      'Implement authentication and access controls.',
      'Develop integrations, APIs and webhooks.',
      'Implement workflow execution systems.',
      'Develop monitoring and error recovery.',
      'Conduct functional and security testing.',
      'Deploy production applications.',
      'Maintain technical documentation.',
    ],
    competencies: [
      'React.',
      'Next.js.',
      'TypeScript.',
      'SQL and modern databases.',
      'Backend architecture.',
      'APIs and integrations.',
      'Git and version control.',
      'Cloud infrastructure.',
      'Software testing and deployment.',
    ],
    competencyNote:
      'We do not require proficiency with every listed framework. Equivalent experience with comparable languages, frameworks and platforms is sufficient.',
    preferred: [
      'Experience with relational data modelling and row-level or role-based access control.',
      'Experience operating production systems: monitoring, incidents and recovery.',
      'Experience integrating third-party APIs and webhook-driven workflows.',
      'Experience working alongside applied AI or data engineers.',
    ],
    performance: [
      'Applications are secure by default: access is checked where the data lives, not only in the interface.',
      'Changes ship with tests, and production behavior is observable.',
      'Integrations fail loudly and recover cleanly rather than losing data silently.',
      'Architecture and operational decisions are documented.',
      'Commitments are met, or renegotiated early and in the open.',
    ],
    evaluation:
      'A review of a production application you have built, and a practical exercise in designing a secure, observable feature end to end.',
    criteria: ['Application architecture', 'Code quality', 'Testing and security', 'Operational ownership', 'Technical communication'],
    engagement: REMOTE_ENGAGEMENT,
    compensation: UNDISCLOSED,
    fields: { work: 'optional', workLabel: 'GitHub or portfolio', resume: 'optional' },
    questions: [
      {
        id: 'q1',
        prompt: 'Describe a production application you have personally developed.',
        hint: 'What it does, who used it, the stack, and the parts you were personally responsible for.',
      },
      {
        id: 'q2',
        prompt: 'How do you approach application architecture and unfamiliar technical requirements?',
        hint: 'How you reason from requirements to structure, and what you do when the requirement is new to you.',
      },
      {
        id: 'q3',
        prompt: 'How do you test, secure and maintain production software?',
        hint: 'Your practice for tests, access control, deployment, monitoring and keeping a system healthy over time.',
      },
      AVAILABILITY_QUESTION,
    ],
    seo: {
      title: 'Full-Stack Software Engineer',
      description:
        'Full-Stack Software Engineer at Divine Acquisition: engineer secure, reliable business applications, data models, integrations and workflow systems that intelligent systems run inside. Mid–Senior, remote. Talent Network.',
    },
  },
];

/* ---------------------------------------------------------------------------
 * Resolution and validation
 * ------------------------------------------------------------------------- */

/**
 * CAREERS_POSITION_STATUS lets a deployment change a status without a code
 * change, e.g. `applied-ai-engineer=open,full-stack-engineer=paused`. Unknown
 * slugs and statuses are ignored. An override that would publish an open
 * vacancy without the information an open vacancy requires is ignored too.
 */
export function parseStatusOverrides(raw: string | undefined): Map<string, RecruitmentStatus> {
  const overrides = new Map<string, RecruitmentStatus>();
  for (const part of (raw ?? '').split(',')) {
    const [slug, status] = part.split(/[=:]/).map((value) => value?.trim().toLowerCase());
    if (slug && status && isRecruitmentStatus(status)) overrides.set(slug, status);
  }
  return overrides;
}

export function resolvePositions(env: Record<string, string | undefined> = {}): Position[] {
  const overrides = parseStatusOverrides(env.CAREERS_POSITION_STATUS);
  return POSITIONS.map((position) => {
    const status = overrides.get(position.slug);
    if (!status) return position;
    const next = { ...position, status };
    return validatePosition(next).length === 0 ? next : position;
  });
}

/** Positions shown on the public careers site, in their published order. */
export function listedPositions(positions: Position[]): Position[] {
  return positions.filter((position) => STATUS_META[position.status].listed);
}

export function findPosition(positions: Position[], slug: string): Position | undefined {
  return positions.find((position) => position.slug === slug);
}

/** Problems that make a position unpublishable in its current status. Empty means fine. */
export function validatePosition(position: Position): string[] {
  const problems: string[] = [];
  if (position.questions.length !== 4) problems.push('a position asks exactly four questions');
  if (new Set(position.questions.map((question) => question.id)).size !== 4) problems.push('question ids must be unique');
  if (position.status === 'open') {
    if (position.compensation.kind !== 'range') {
      problems.push('an open vacancy must publish a good-faith pay range');
    } else if (!(position.compensation.min > 0 && position.compensation.max >= position.compensation.min)) {
      problems.push('the pay range must be positive and ordered');
    }
    if (!position.postedOn || Number.isNaN(Date.parse(position.postedOn))) problems.push('an open vacancy needs its posting date');
  }
  return problems;
}

/* ---------------------------------------------------------------------------
 * Selection process
 * ------------------------------------------------------------------------- */

export type SelectionStep = { key: string; label: string; detail: (position?: Position) => string };

export const SELECTION_PROCESS: SelectionStep[] = [
  {
    key: 'application',
    label: 'Application',
    detail: (position) =>
      position && STATUS_META[position.status].accepts === 'expression_of_interest'
        ? 'Your expression of interest is recorded against the position and read by a person.'
        : 'Four role-specific questions and the links that show your work. Every submission is read by a person.',
  },
  {
    key: 'conversation',
    label: 'Initial Conversation',
    detail: () => 'A conversation about your work, what you are looking for, and whether the position fits.',
  },
  {
    key: 'experience',
    label: 'Experience Review',
    detail: () => 'A closer look at what you have personally built, sold or led, and the decisions behind it.',
  },
  {
    key: 'evaluation',
    label: 'Role-Specific Evaluation',
    detail: (position) => position?.evaluation ?? 'A practical exercise designed for the role, reviewed by the people you would work with.',
  },
  {
    key: 'final',
    label: 'Final Discussion',
    detail: () => 'Scope, expectations, arrangement and terms, discussed openly with the founder.',
  },
  {
    key: 'offer',
    label: 'Offer or Engagement',
    detail: () => 'Terms confirmed in writing. Every recruitment decision is made by a person.',
  },
];
