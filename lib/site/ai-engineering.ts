/**
 * Custom AI Engineering & Implementation: the copy for the AI project landing
 * page. It is served in two places with the same content:
 *
 *   acq.divineacquisition.io/          (the acq host's homepage)
 *   divineacquisition.io/ai-engineering (on the company site)
 *
 * Every interface on the page is an illustration built on synthetic data. No
 * number here is a client result, and the page says so where it shows them.
 */

export const AI_ENGINEERING_PATH = "/ai-engineering";
export const AI_ENGINEERING_URL = `https://www.divineacquisition.io${AI_ENGINEERING_PATH}`;
export const AI_ENGINEERING_ACQ_URL = "https://acq.divineacquisition.io/";

/** Where every primary call to action goes: the project application on the page. */
export const APPLY_ANCHOR = "#apply";

export const AI_META = {
  title: "Custom AI Engineering & Implementation | Divine Acquisition™",
  description:
    "We design and develop custom AI applications, intelligent agents and connected infrastructure for established businesses. Purpose-built solutions, scoped to your organization.",
} as const;

export const AI_NAV = [
  { label: "Capabilities", href: "#capabilities" },
  { label: "Applications", href: "#applications" },
  { label: "Methodology", href: "#methodology" },
  { label: "Concepts", href: "#concepts" },
  { label: "Engagements", href: "#investment" },
  { label: "FAQ", href: "#faq" },
] as const;

export const AI_CTA = "Discuss Your AI Project";
export const AI_SECONDARY_CTA = "Explore Our Capabilities";

/* ------------------------------------------------------------------------ */
/* 01 · Hero and the presentation                                            */
/* ------------------------------------------------------------------------ */

export const AI_HERO = {
  eyebrow: "Custom AI Engineering & Implementation",
  headline: "Intelligence engineered around your business.",
  lead: "We design and develop custom AI applications, intelligent agents and connected infrastructure that solve complex business problems.",
  note: "Purpose-built solutions · Scoped to your business",
  pillars: ["Purpose-built", "Fully integrated", "Business focused"],
} as const;

export const AI_VSL = {
  eyebrow: "The Divine Approach",
  title: "See what’s possible",
  meta: "Founder-led presentation · 5 minutes",
  runtime: "05:00",
  /** Set NEXT_PUBLIC_AI_ENGINEERING_VSL_URL to an embeddable player URL once the recording is ready. */
  pending:
    "The founder presentation is being recorded. The chapters below are what it covers.",
  chapters: [
    {
      at: "0:00",
      title: "The paradigm shift",
      body: "AI is accessible. Infrastructure designed around your operations is not.",
    },
    {
      at: "0:30",
      title: "The business problem",
      body: "Fragmented systems, repetitive work and underused company data.",
    },
    {
      at: "1:15",
      title: "The solution",
      body: "Custom AI engineering and the Applied Intelligence Framework™.",
    },
    {
      at: "2:00",
      title: "Live demonstrations",
      body: "Three applications: an intelligent workflow, a document system and an agentic system.",
    },
    {
      at: "3:45",
      title: "The implementation",
      body: "Discovery, architecture, development and deployment.",
    },
    {
      at: "4:30",
      title: "The invitation",
      body: "How to discuss your project with us.",
    },
  ],
} as const;

/* ------------------------------------------------------------------------ */
/* 02 · The opportunity                                                      */
/* ------------------------------------------------------------------------ */

export type ProblemIcon =
  | "systems"
  | "workload"
  | "data"
  | "capacity"
  | "manual"
  | "intelligence";

export const AI_PROBLEM = {
  id: "opportunity",
  index: "02",
  eyebrow: "The Opportunity",
  headline: "Your business has evolved. Has your infrastructure?",
  lead: "As organizations grow, processes become more complex, information becomes fragmented and employees spend more of their time managing work rather than creating value.",
  items: [
    {
      icon: "systems",
      title: "Fragmented systems",
      body: "Your software operates independently instead of working together.",
    },
    {
      icon: "workload",
      title: "Repetitive workloads",
      body: "Valuable employee hours are consumed by routine activities.",
    },
    {
      icon: "data",
      title: "Underutilized data",
      body: "Your organization collects information but struggles to act on it.",
    },
    {
      icon: "capacity",
      title: "Capacity constraints",
      body: "Growth increasingly depends on additional personnel.",
    },
    {
      icon: "manual",
      title: "Manual processes",
      body: "Documents, approvals and decisions move slowly across teams.",
    },
    {
      icon: "intelligence",
      title: "Untapped intelligence",
      body: "Generic AI tools lack the context of your business.",
    },
  ] satisfies Array<{ icon: ProblemIcon; title: string; body: string }>,
  close:
    "These aren’t simply technology problems. They are constraints on business performance.",
} as const;

/* ------------------------------------------------------------------------ */
/* 03 · Engineering capabilities                                             */
/* ------------------------------------------------------------------------ */

export type CapabilityIcon =
  | "apps"
  | "agents"
  | "infrastructure"
  | "intelligence";

export const AI_CAPABILITIES = {
  id: "capabilities",
  index: "03",
  eyebrow: "Our Engineering Capabilities",
  headline: "Beyond automation. Built for your organization.",
  workspace: {
    title: "Operations Workspace",
    metrics: [
      { label: "Workflows", value: 24 },
      { label: "Processed", value: 186 },
      { label: "In review", value: 8 },
    ],
    lanes: [
      {
        name: "Document processing",
        detail: "Invoices, contracts and forms",
        progress: 82,
        state: "Running",
      },
      {
        name: "Client onboarding",
        detail: "Intake, checks and handoff",
        progress: 64,
        state: "Awaiting approval",
      },
      {
        name: "Operations reporting",
        detail: "Weekly summary to leadership",
        progress: 100,
        state: "Delivered",
      },
    ],
  },
  items: [
    {
      icon: "apps",
      title: "Custom AI Applications",
      body: "Purpose-built internal applications, intelligent workspaces, customer portals and business management systems.",
    },
    {
      icon: "agents",
      title: "Agentic AI Systems",
      body: "Intelligent agents that coordinate tasks, process information and execute defined workflows with appropriate human supervision.",
    },
    {
      icon: "infrastructure",
      title: "Connected Infrastructure",
      body: "Connect existing applications, business data, communication channels and workflows into a coordinated operating environment.",
    },
    {
      icon: "intelligence",
      title: "Business Intelligence Systems",
      body: "Transform fragmented organizational information into accessible knowledge, operational insights and actionable intelligence.",
    },
  ] satisfies Array<{ icon: CapabilityIcon; title: string; body: string }>,
  disclaimer:
    "Illustrative solution interfaces, not representations of verified client results.",
} as const;

/* ------------------------------------------------------------------------ */
/* 04 · Intelligence across the organization                                 */
/* ------------------------------------------------------------------------ */

export const AI_FUNCTIONS = {
  id: "applications",
  index: "04",
  eyebrow: "Intelligence Across Your Organization",
  headline: "Where could intelligence transform your business?",
  lead: "Explore potential applications across your organization.",
  functions: [
    {
      key: "sales",
      label: "Sales",
      headline: "Convert more of the demand you already create.",
      items: [
        "Lead qualification and routing",
        "Proposal and quote generation",
        "Pipeline intelligence and forecasting",
        "Follow-up sequencing with context",
      ],
    },
    {
      key: "operations",
      label: "Operations",
      headline: "Run complex operations with less manual coordination.",
      items: [
        "Document intake and processing",
        "Approval and exception workflows",
        "Order, job and fulfilment tracking",
        "Operations reporting on demand",
      ],
    },
    {
      key: "workforce",
      label: "Workforce",
      headline: "Give your people capacity instead of more tasks.",
      items: [
        "Candidate screening and matching",
        "Onboarding and training assistants",
        "Scheduling and resource allocation",
        "Internal knowledge on request",
      ],
    },
    {
      key: "customer",
      label: "Customer",
      headline: "Deliver more responsive customer experiences.",
      items: [
        "Intelligent customer portals",
        "Customer communication systems",
        "Account management assistance",
        "Retention and service workflows",
      ],
    },
    {
      key: "finance",
      label: "Finance",
      headline: "Move financial information faster and with fewer errors.",
      items: [
        "Invoice and receipt extraction",
        "Reconciliation assistance",
        "Collections and payment follow-up",
        "Financial summaries for leadership",
      ],
    },
    {
      key: "management",
      label: "Management",
      headline: "Decide with the whole picture, not the latest report.",
      items: [
        "Executive dashboards across systems",
        "Performance and KPI monitoring",
        "Policy and procedure assistants",
        "Meeting and decision summaries",
      ],
    },
  ],
  note: "Every implementation is scoped around your existing systems and business requirements.",
} as const;

/* ------------------------------------------------------------------------ */
/* 05 · The Applied Intelligence Framework™                                  */
/* ------------------------------------------------------------------------ */

export const AI_METHOD = {
  id: "methodology",
  index: "05",
  eyebrow: "The Divine Methodology",
  name: "The Applied Intelligence Framework™",
  headline: "Intelligence is only valuable when applied.",
  lead: "Our methodology connects business strategy, technical engineering and operational execution.",
  steps: [
    {
      index: "01",
      name: "Discover",
      body: "Understand your organization, workflows, objectives and operational constraints.",
    },
    {
      index: "02",
      name: "Architect",
      body: "Design a solution around your business requirements, data and existing technology.",
    },
    {
      index: "03",
      name: "Engineer",
      body: "Develop the application, intelligence layer, integrations and user experience.",
    },
    {
      index: "04",
      name: "Deploy",
      body: "Test, validate and implement the solution within your organization.",
    },
    {
      index: "05",
      name: "Evolve",
      body: "Monitor performance, maintain infrastructure and improve capabilities over time.",
    },
  ],
} as const;

/* ------------------------------------------------------------------------ */
/* 06 · Custom versus generic                                                */
/* ------------------------------------------------------------------------ */

export const AI_COMPARE = {
  id: "custom",
  index: "06",
  eyebrow: "Built Around Your Business",
  headline:
    "Your business shouldn’t have to adapt to the limitations of software.",
  columns: ["Generic AI", "Divine Acquisition"] as const,
  rows: [
    {
      label: "Business context",
      generic: "General purpose",
      custom: "Organization-specific",
    },
    { label: "Workflows", generic: "Predefined", custom: "Custom engineered" },
    {
      label: "Integrations",
      generic: "Platform dependent",
      custom: "Scoped to your systems",
    },
    {
      label: "Intelligence",
      generic: "Isolated tools",
      custom: "Connected capabilities",
    },
    {
      label: "Implementation",
      generic: "Self-managed",
      custom: "Professionally delivered",
    },
    {
      label: "Maintenance",
      generic: "Your responsibility",
      custom: "Managed options",
    },
  ],
  note: "Custom implementation is appropriate when existing software cannot adequately address your requirements. We assess that before recommending a build.",
  build: {
    headline:
      "Building a prototype is increasingly accessible. Engineering a reliable business system is a different undertaking.",
    body: "From architecture and integrations to deployment, security and maintenance, DA takes ownership of the agreed implementation process.",
  },
} as const;

/* ------------------------------------------------------------------------ */
/* 07 · Project concepts                                                     */
/* ------------------------------------------------------------------------ */

export type ConceptDemo = {
  /** The window title of the illustrative interface. */
  app: string;
  metrics: Array<{ label: string; value: string }>;
  rows: Array<{
    name: string;
    meta: string;
    status: "done" | "running" | "review" | "queued";
  }>;
  log: string[];
};

export type Concept = {
  key: string;
  index: string;
  name: string;
  summary: string;
  demo: ConceptDemo;
};

export const AI_CONCEPTS = {
  id: "concepts",
  index: "07",
  eyebrow: "Explore the Possibilities",
  headline: "What could we build for you?",
  concepts: [
    {
      key: "workspace",
      index: "01",
      name: "Intelligent Operations Workspace",
      summary:
        "Centralize workflows, documents, approvals and AI-assisted execution.",
      demo: {
        app: "Operations Workspace",
        metrics: [
          { label: "Open workflows", value: "24" },
          { label: "Awaiting approval", value: "6" },
          { label: "Completed today", value: "41" },
        ],
        rows: [
          {
            name: "Vendor contract renewal",
            meta: "Legal review · draft summarized",
            status: "review",
          },
          {
            name: "Quarterly compliance pack",
            meta: "12 of 14 documents assembled",
            status: "running",
          },
          {
            name: "New client setup",
            meta: "Accounts created · welcome sent",
            status: "done",
          },
          {
            name: "Purchase order 4471",
            meta: "Queued for manager sign-off",
            status: "queued",
          },
        ],
        log: [
          "Summarized contract changes for review",
          "Requested missing W-9 from vendor",
          "Routed PO 4471 to the approver on duty",
        ],
      },
    },
    {
      key: "documents",
      index: "02",
      name: "AI Document Intelligence System",
      summary:
        "Extract, classify and organize information from business documents.",
      demo: {
        app: "Document Intelligence",
        metrics: [
          { label: "Documents today", value: "312" },
          { label: "Auto-classified", value: "296" },
          { label: "Needs a person", value: "16" },
        ],
        rows: [
          {
            name: "invoice_88213.pdf",
            meta: "Invoice · 9 fields extracted",
            status: "done",
          },
          {
            name: "policy_renewal_scan.pdf",
            meta: "Policy · confidence below threshold",
            status: "review",
          },
          {
            name: "bill_of_lading_0912.pdf",
            meta: "Shipping · extracting line items",
            status: "running",
          },
          {
            name: "w9_harbor_supply.pdf",
            meta: "Tax form · waiting in queue",
            status: "queued",
          },
        ],
        log: [
          "Matched invoice 88213 to PO 4402",
          "Flagged a renewal scan for human review",
          "Filed 41 documents to client folders",
        ],
      },
    },
    {
      key: "agents",
      index: "03",
      name: "Multi-Agent Business Infrastructure",
      summary:
        "Coordinate specialized agents across interconnected business functions.",
      demo: {
        app: "Agent Coordination",
        metrics: [
          { label: "Active agents", value: "5" },
          { label: "Tasks handed off", value: "128" },
          { label: "Escalations", value: "3" },
        ],
        rows: [
          {
            name: "Intake agent",
            meta: "Classifying 7 new requests",
            status: "running",
          },
          {
            name: "Research agent",
            meta: "Account history compiled",
            status: "done",
          },
          {
            name: "Drafting agent",
            meta: "Proposal waiting on pricing",
            status: "review",
          },
          {
            name: "Scheduling agent",
            meta: "Next run in 10 minutes",
            status: "queued",
          },
        ],
        log: [
          "Intake handed 3 requests to Research",
          "Drafting asked a manager to confirm pricing",
          "Scheduling booked 2 follow-up calls",
        ],
      },
    },
    {
      key: "portal",
      index: "04",
      name: "Custom Customer Experience Platform",
      summary:
        "Create intelligent client portals and service management experiences.",
      demo: {
        app: "Client Portal",
        metrics: [
          { label: "Active clients", value: "86" },
          { label: "Answered instantly", value: "74%" },
          { label: "Open requests", value: "9" },
        ],
        rows: [
          {
            name: "Request: update billing contact",
            meta: "Resolved by the assistant",
            status: "done",
          },
          {
            name: "Request: project status",
            meta: "Live status shared with client",
            status: "done",
          },
          {
            name: "Request: scope change",
            meta: "Routed to account manager",
            status: "review",
          },
          {
            name: "Renewal reminder",
            meta: "Scheduled for 30 days out",
            status: "queued",
          },
        ],
        log: [
          "Answered a status question from live project data",
          "Escalated a scope change with full context",
          "Sent renewal notices to 4 accounts",
        ],
      },
    },
    {
      key: "knowledge",
      index: "05",
      name: "Enterprise Knowledge Assistant",
      summary:
        "Make company knowledge accessible through a permission-aware AI interface.",
      demo: {
        app: "Knowledge Assistant",
        metrics: [
          { label: "Sources connected", value: "7" },
          { label: "Questions this week", value: "540" },
          { label: "With citations", value: "100%" },
        ],
        rows: [
          {
            name: "What is our refund policy for annual plans?",
            meta: "Answered · 2 sources cited",
            status: "done",
          },
          {
            name: "Who approves travel over $2,000?",
            meta: "Answered · finance handbook",
            status: "done",
          },
          {
            name: "Summarize the Q3 board pack",
            meta: "Restricted · leadership only",
            status: "review",
          },
          {
            name: "Index new HR policies",
            meta: "Sync scheduled tonight",
            status: "queued",
          },
        ],
        log: [
          "Answered from the policy library with citations",
          "Withheld a board document from a non-leadership user",
          "Re-indexed 38 updated SOPs",
        ],
      },
    },
  ] satisfies Concept[],
  disclaimer:
    "Conceptual project examples on synthetic data. Every project is scoped around your requirements, integrations and technical needs.",
} as const;

/* ------------------------------------------------------------------------ */
/* 08 · Engagements                                                          */
/* ------------------------------------------------------------------------ */

export const AI_INVESTMENT = {
  id: "investment",
  index: "08",
  eyebrow: "How We Engage",
  headline: "Purpose-built solutions. Scoped to your business.",
  lead: "Every project is individually scoped based on business requirements, technical complexity and implementation objectives.",
  tiers: [
    {
      name: "Focused Deployment",
      body: "A targeted application or intelligent workflow solving a defined business problem.",
    },
    {
      name: "Advanced Infrastructure",
      body: "Custom applications, connected systems and more advanced AI capabilities.",
      featured: true,
    },
    {
      name: "Custom Engineering",
      body: "Sophisticated, multi-component solutions designed around your organization.",
    },
  ],
  milestones:
    "You receive a defined proposal with architecture, milestones and investment before any work begins. Milestone-based payment arrangements are available.",
  cta: "Request a Project Consultation",
} as const;

/* ------------------------------------------------------------------------ */
/* 09 · The project application                                              */
/* ------------------------------------------------------------------------ */

export const AI_APPLY = {
  id: "apply",
  index: "09",
  eyebrow: "AI Project Consultation",
  headline: "Let’s discuss what you’re looking to build.",
  lead: "Tell us about your organization and the business challenge you would like to solve. Next, you choose a time for your consultation.",
  steps: ["Your project", "About you", "Book"],
} as const;

/* ------------------------------------------------------------------------ */
/* 10 · FAQ and the close                                                    */
/* ------------------------------------------------------------------------ */

export const AI_FAQ = {
  id: "faq",
  index: "10",
  eyebrow: "Frequently Asked Questions",
  headline: "Before we speak.",
  items: [
    {
      q: "Do we need to know exactly what we want to build?",
      a: "No. We can help identify the business requirements and determine an appropriate solution during discovery.",
    },
    {
      q: "Can you integrate with our existing software?",
      a: "Where supported by available APIs, permissions and technical requirements, we design solutions to work with your existing infrastructure.",
    },
    {
      q: "Will we own the software?",
      a: "Ownership, licensing and intellectual property rights are defined in your project agreement before development begins.",
    },
    {
      q: "How long does implementation take?",
      a: "Focused deployments may take a few weeks. More sophisticated solutions require additional development, integration and testing.",
    },
    {
      q: "Do you provide ongoing support?",
      a: "Yes. Optional maintenance, infrastructure management and continuous optimization can be included in your engagement.",
    },
    {
      q: "Can payments be split?",
      a: "Yes. Projects can be structured around agreed development and delivery milestones.",
    },
  ],
} as const;

export const AI_FINAL = {
  eyebrow: "The Next Evolution of Your Business",
  headline:
    "Imagine what your business could become with the right intelligence.",
  body: "Whether you have a defined project or a complex operational challenge, we can help you determine what’s possible.",
  note: "Complimentary consultation · Every project individually scoped",
  tagline: "Applied Intelligence. Business Transformation.",
} as const;
