/*
 * Content for the corporate site's visualizations and demonstrations. Plain
 * data with no React, so server components can import it too. Everything
 * here is industry-agnostic: no clients, no figures, no product names.
 */

/* ------------------------------------------------------------------------ */
/* Capabilities                                                              */
/* ------------------------------------------------------------------------ */

export type CapabilityKey = 'applications' | 'agents' | 'infrastructure' | 'intelligence';

export type Capability = {
  key: CapabilityKey;
  name: string;
  href: string;
  summary: string;
  points: string[];
};

export const CAPABILITIES: Capability[] = [
  {
    key: 'applications',
    name: 'Custom AI Applications',
    href: '/capabilities#custom-ai-applications',
    summary: 'Purpose-built internal applications, intelligent workspaces, customer portals and operational software.',
    points: [
      'Internal applications built around existing workflows',
      'Intelligent workspaces for operational teams',
      'Secure customer and partner portals',
      'Assistive features embedded where the work happens',
      'Integrated with existing systems of record',
    ],
  },
  {
    key: 'agents',
    name: 'Agentic Systems',
    href: '/capabilities#agentic-systems',
    summary:
      'Specialized intelligent agents equipped with context, tools, memory, objectives and controlled execution capabilities.',
    points: [
      'Defined objectives and narrowly scoped responsibilities',
      'Access only to the tools and data they are granted',
      'Engineered persistent state for multi-step work',
      'Human approval at defined decision points',
      'Evaluated against measurable acceptance criteria',
    ],
  },
  {
    key: 'infrastructure',
    name: 'Intelligent Infrastructure',
    href: '/capabilities#intelligent-infrastructure',
    summary: 'Connected software, business data, applications and processes operating through coordinated systems.',
    points: [
      'Integration across CRM, ERP, documents and communication tools',
      'Event-driven workflows between systems',
      'Shared data models and synchronization',
      'Permission and audit controls across every connection',
      'Monitoring, logging and recovery',
    ],
  },
  {
    key: 'intelligence',
    name: 'Business Intelligence',
    href: '/capabilities#business-intelligence',
    summary: 'Permission-aware organizational knowledge, operational insights and intelligent decision support.',
    points: [
      'Retrieval that respects existing access permissions',
      'Answers that cite their sources',
      'Operational reporting and executive briefs',
      'Decision support grounded in organizational data',
      'Conflicts and gaps surfaced, not hidden',
    ],
  },
];

/* ------------------------------------------------------------------------ */
/* Business functions                                                        */
/* ------------------------------------------------------------------------ */

export type FunctionKey = 'revenue' | 'operations' | 'workforce' | 'customer' | 'organizational';

export type BusinessFunction = {
  key: FunctionKey;
  label: string;
  href: string;
  summary: string;
  problems: string[];
  applications: string[];
};

export const FUNCTIONS: BusinessFunction[] = [
  {
    key: 'revenue',
    label: 'Revenue',
    href: '/applications#revenue-operations',
    summary: 'Systems that qualify, route and progress opportunities so revenue teams spend their time where it counts.',
    problems: [
      'Inbound inquiries wait too long for a first response',
      'Qualification depends on who happens to pick up the lead',
      'Proposals are rebuilt from scratch each time',
      'Pipeline records are incomplete, so forecasts rely on judgment calls',
    ],
    applications: [
      'Lead qualification',
      'Sales intelligence',
      'Proposal generation',
      'Customer acquisition workflows',
      'Opportunity management',
    ],
  },
  {
    key: 'operations',
    label: 'Operations',
    href: '/applications#business-operations',
    summary: 'Systems that take in documents and requests, coordinate the work and route exceptions to the right person.',
    problems: [
      'Staff re-key information from documents into several systems',
      'Requests arrive through many channels with no single queue',
      'Approvals stall in inboxes',
      'Exceptions are discovered late, after they cause rework',
    ],
    applications: [
      'Document processing',
      'Intelligent intake',
      'Workflow coordination',
      'Approvals and exception handling',
    ],
  },
  {
    key: 'workforce',
    label: 'Workforce',
    href: '/applications#workforce-intelligence',
    summary: 'Systems that coordinate hiring and onboarding and make institutional knowledge available to the people who need it.',
    problems: [
      'Onboarding steps vary by manager and are easy to miss',
      'Interview scheduling consumes coordinator time',
      'Answers to routine questions live in a few people’s heads',
      'Policies and procedures are hard to find when they are needed',
    ],
    applications: [
      'Recruitment coordination',
      'Employee onboarding',
      'Institutional knowledge',
      'Internal assistance',
    ],
  },
  {
    key: 'customer',
    label: 'Customer Experience',
    href: '/applications#customer-experience',
    summary: 'Systems that give customers clear, timely service while coordinating the teams and records behind each response.',
    problems: [
      'Customers repeat themselves across channels',
      'Each response requires checking several systems by hand',
      'Service requests lose their owner between teams',
      'At-risk accounts are noticed only after they leave',
    ],
    applications: [
      'Intelligent customer portals',
      'Communication coordination',
      'Service management',
      'Customer retention',
    ],
  },
  {
    key: 'organizational',
    label: 'Organizational Intelligence',
    href: '/applications#organizational-intelligence',
    summary: 'Systems that assemble trustworthy, permission-aware context for leaders and teams making operational decisions.',
    problems: [
      'Leadership reports are assembled by hand from several systems',
      'Different teams cite different numbers for the same question',
      'Knowledge is scattered across documents, inboxes and tools',
      'Decisions are made without the relevant history at hand',
    ],
    applications: [
      'Executive reporting',
      'Business context engines',
      'Knowledge retrieval',
      'Operational decision support',
    ],
  },
];

/* ------------------------------------------------------------------------ */
/* Architecture: a model is not a system                                     */
/* ------------------------------------------------------------------------ */

export type LayerKey =
  | 'intake'
  | 'context'
  | 'state'
  | 'reasoning'
  | 'planning'
  | 'orchestration'
  | 'tools'
  | 'permissions'
  | 'evaluation'
  | 'feedback';

export type Layer = {
  key: LayerKey;
  name: string;
  /** What it does. */
  does: string;
  /** Why it matters. */
  matters: string;
  /** How it interacts with the rest of the system, in prose. */
  interacts: string;
  /** The layers it exchanges information with. */
  connects: LayerKey[];
  /** What happens when it is missing. */
  absent: string;
};

export const LAYERS: Layer[] = [
  {
    key: 'intake',
    name: 'Perception & intake',
    does: 'Receives documents, messages, form submissions and system events, and converts them into structured, validated inputs.',
    matters: 'A system is only as reliable as what it receives. Consistent intake keeps unpredictable inputs from becoming unpredictable behavior.',
    interacts: 'Passes structured inputs to business context and reasoning, and records each receipt in persistent state.',
    connects: ['context', 'state', 'reasoning'],
    absent: 'Inputs arrive in inconsistent formats, are missed or misread, and every downstream step inherits the error.',
  },
  {
    key: 'context',
    name: 'Business context',
    does: 'Retrieves the records, policies, terminology and history relevant to the task, filtered by what the requester is permitted to see.',
    matters: 'General knowledge is not business knowledge. Outputs must reflect how this organization actually operates.',
    interacts: 'Draws on connected systems and persistent state, supplies grounded context to reasoning and planning, and applies permission rules.',
    connects: ['intake', 'state', 'reasoning', 'planning', 'permissions', 'feedback'],
    absent: 'Outputs sound plausible but are generic, out of date or wrong for this business.',
  },
  {
    key: 'state',
    name: 'Persistent state & memory',
    does: 'Stores what the system must carry forward (case history, decisions, progress on multi-step work) in an engineered, auditable store.',
    matters: 'Models do not retain information between requests on their own. Continuity has to be designed, scoped and governed.',
    interacts: 'Read by business context and planning, written by orchestration and tool execution, and updated through feedback.',
    connects: ['intake', 'context', 'planning', 'orchestration', 'tools', 'feedback'],
    absent: 'Every request starts from zero, multi-step work cannot be resumed, and there is no record of what was decided.',
  },
  {
    key: 'reasoning',
    name: 'Reasoning',
    does: 'Interprets the request against the supplied context using one or more language models. The model is a component here, not the whole system.',
    matters: 'This is where language is understood and synthesized, bounded by the context and instructions the layer is given.',
    interacts: 'Receives intake and business context, hands interpretations to planning, and has its outputs checked by evaluation.',
    connects: ['intake', 'context', 'planning', 'evaluation'],
    absent: 'Unstructured language cannot be interpreted; the system can only follow rigid, predefined rules.',
  },
  {
    key: 'planning',
    name: 'Planning',
    does: 'Breaks an objective into ordered, checkable steps and identifies the tools, data and approvals each step requires.',
    matters: 'An explicit plan can be inspected, approved and audited before anything changes in a business system.',
    interacts: 'Uses reasoning and persistent state, produces the plan that orchestration executes, and marks steps that need approval.',
    connects: ['context', 'state', 'reasoning', 'orchestration', 'permissions'],
    absent: 'Work proceeds as one opaque action that cannot be reviewed, paused or partially retried.',
  },
  {
    key: 'orchestration',
    name: 'Agent orchestration',
    does: 'Coordinates specialized agents and deterministic services: assigns tasks, sequences and parallelizes work, and handles retries and hand-offs.',
    matters: 'Specialized components with narrow scopes are easier to test and govern than one general-purpose agent.',
    interacts: 'Executes the plan, calls tool execution, writes progress to persistent state, and pauses at permission and approval boundaries.',
    connects: ['state', 'planning', 'tools', 'permissions'],
    absent: 'Tasks collide, duplicate or stall, with no single view of what is running and why.',
  },
  {
    key: 'tools',
    name: 'Tool execution',
    does: 'Performs actions through defined, granted interfaces: reading records, preparing drafts, updating systems, sending notifications.',
    matters: 'Agents act only through the tools they are given. Each tool has a defined scope, defined inputs and defined failure handling.',
    interacts: 'Invoked by orchestration, checked by permissions on every call, recorded for audit, with results returned to persistent state.',
    connects: ['state', 'orchestration', 'permissions', 'evaluation'],
    absent: 'Insight stays in a chat window, and people re-key outputs into the systems where the work actually happens.',
  },
  {
    key: 'permissions',
    name: 'Permissions & approvals',
    does: 'Enforces who and what may access which data and take which actions, and routes sensitive actions to an accountable person for approval.',
    matters: 'Human oversight is part of the architecture. High-impact actions wait for the right person to decide.',
    interacts: 'Filters business context, gates tool execution, inserts approval steps into plans, and records every decision.',
    connects: ['context', 'planning', 'orchestration', 'tools'],
    absent: 'Data is exposed beyond its intended audience, and actions execute without accountable sign-off.',
  },
  {
    key: 'evaluation',
    name: 'Evaluation',
    does: 'Checks outputs and actions against defined criteria (accuracy against sources, policy rules, completeness, format) before and after release.',
    matters: 'Probabilistic components need systematic verification. Measurable acceptance criteria make quality visible.',
    interacts: 'Reviews reasoning outputs and tool results, routes failures to human review, and supplies results to feedback.',
    connects: ['reasoning', 'tools', 'feedback'],
    absent: 'Errors surface only when a customer or colleague happens to notice them.',
  },
  {
    key: 'feedback',
    name: 'Feedback',
    does: 'Captures review outcomes, corrections and operational results, and turns them into reviewed improvements to context, rules and workflows.',
    matters: 'Operations change. A system needs a deliberate path to improve rather than silently drift.',
    interacts: 'Consumes evaluation results and human corrections, and updates persistent state and business context through reviewed changes.',
    connects: ['context', 'state', 'evaluation'],
    absent: 'The same mistakes recur, and the system degrades as the business changes around it.',
  },
];

/* ------------------------------------------------------------------------ */
/* Approach: the Applied Intelligence Framework                              */
/* ------------------------------------------------------------------------ */

export type Principle = 'Disciplined scoping' | 'Human oversight' | 'Security' | 'Measurable acceptance criteria';

export const PRINCIPLES: Principle[] = ['Disciplined scoping', 'Human oversight', 'Security', 'Measurable acceptance criteria'];

export type ApproachStage = {
  index: string;
  name: string;
  body: string;
  artifact: string;
  principle: Principle;
  /** How the principle shows up in this stage. */
  principleNote: string;
};

export const APPROACH_STAGES: ApproachStage[] = [
  {
    index: '01',
    name: 'Discover',
    body: 'Understand the organization, its operational environment, objectives and existing constraints.',
    artifact: 'Operating context',
    principle: 'Disciplined scoping',
    principleNote: 'Scope is bounded to the problems worth solving first.',
  },
  {
    index: '02',
    name: 'Architect',
    body: 'Decompose business requirements and design an appropriate solution.',
    artifact: 'Solution architecture',
    principle: 'Human oversight',
    principleNote: 'Approval boundaries and escalation paths are designed in, not added later.',
  },
  {
    index: '03',
    name: 'Validate',
    body: 'Evaluate technical feasibility and test critical assumptions.',
    artifact: 'Validated assumptions',
    principle: 'Measurable acceptance criteria',
    principleNote: 'Critical assumptions are tested against criteria agreed in advance.',
  },
  {
    index: '04',
    name: 'Engineer',
    body: 'Develop the application, intelligence layer and required integrations.',
    artifact: 'Working system',
    principle: 'Security',
    principleNote: 'Access controls, data handling and audit logging are built into every integration.',
  },
  {
    index: '05',
    name: 'Implement',
    body: 'Test, deploy, document and introduce the system into existing operations.',
    artifact: 'Deployed & documented',
    principle: 'Measurable acceptance criteria',
    principleNote: 'Release follows acceptance testing against the agreed criteria.',
  },
  {
    index: '06',
    name: 'Evolve',
    body: 'Evaluate performance, maintain infrastructure and improve capabilities as requirements change.',
    artifact: 'Improvement roadmap',
    principle: 'Human oversight',
    principleNote: 'Changes are reviewed and approved by accountable owners before release.',
  },
];
