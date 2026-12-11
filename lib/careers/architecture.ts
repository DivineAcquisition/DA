/**
 * How the three positions work together, stage by stage. This is an
 * organisational and engineering illustration of the model, not a record of
 * client activity; the diagram on the careers homepage says so.
 */

export type RoleSlug = 'ai-solutions-consultant' | 'applied-ai-engineer' | 'full-stack-engineer';

export type StageDuty = { role: RoleSlug; lead: boolean; duty: string };

export type ArchitectureStage = {
  key: string;
  label: string;
  question: string;
  duties: StageDuty[];
  output: string;
};

export const ARCHITECTURE: ArchitectureStage[] = [
  {
    key: 'discovery',
    label: 'Commercial Discovery',
    question: 'What is the organization trying to achieve, and is it worth solving?',
    duties: [
      {
        role: 'ai-solutions-consultant',
        lead: true,
        duty: 'Conducts discovery and qualification, maps the processes and challenges involved, and identifies where AI could create value.',
      },
    ],
    output: 'A qualified opportunity: the problem, the stakeholders, the constraints and how success will be measured.',
  },
  {
    key: 'architecture',
    label: 'Solution Architecture',
    question: 'What should be built, and can it be built well?',
    duties: [
      {
        role: 'applied-ai-engineer',
        lead: true,
        duty: 'Designs the context, tools, permissions and evaluation approach the intelligent system will need.',
      },
      {
        role: 'full-stack-engineer',
        lead: true,
        duty: 'Designs the data model, integrations, access controls and infrastructure the system will run inside.',
      },
      {
        role: 'ai-solutions-consultant',
        lead: false,
        duty: 'Works with engineering on feasibility and scope, then presents the proposal once the founder has approved it.',
      },
    ],
    output: 'A validated scope and architecture, and a proposal approved by the founder.',
  },
  {
    key: 'intelligence',
    label: 'Applied Intelligence',
    question: 'How does the system reason, retrieve and act, reliably?',
    duties: [
      {
        role: 'applied-ai-engineer',
        lead: true,
        duty: 'Builds agents, tool calling, structured outputs, retrieval and memory, and the orchestration between them.',
      },
      {
        role: 'full-stack-engineer',
        lead: false,
        duty: 'Exposes the APIs, data and execution boundaries the agents act through.',
      },
    ],
    output: 'Agent capabilities with defined permissions, approvals and exception handling.',
  },
  {
    key: 'engineering',
    label: 'Software Engineering',
    question: 'What environment does the intelligence operate in?',
    duties: [
      {
        role: 'full-stack-engineer',
        lead: true,
        duty: 'Builds the interfaces, backend, business logic, authentication, integrations, webhooks and workflow execution.',
      },
      {
        role: 'applied-ai-engineer',
        lead: false,
        duty: 'Integrates language models with the application and its business data.',
      },
    ],
    output: 'A secure, maintainable application with access controlled where the data lives.',
  },
  {
    key: 'validation',
    label: 'Validation',
    question: 'Does it behave as specified, including when things go wrong?',
    duties: [
      {
        role: 'applied-ai-engineer',
        lead: true,
        duty: 'Runs evaluations of accuracy and reliability, and tests approval and exception paths.',
      },
      {
        role: 'full-stack-engineer',
        lead: true,
        duty: 'Conducts functional and security testing, and verifies monitoring and error recovery.',
      },
    ],
    output: 'Evidence that the system behaves as specified: evaluation results, test coverage and known limits.',
  },
  {
    key: 'implementation',
    label: 'Implementation',
    question: 'Is it in use, observable and understood?',
    duties: [
      {
        role: 'full-stack-engineer',
        lead: true,
        duty: 'Deploys to production and maintains monitoring, recovery and technical documentation.',
      },
      {
        role: 'applied-ai-engineer',
        lead: false,
        duty: 'Documents how the intelligent system works, how it is measured and where it should not be trusted.',
      },
      {
        role: 'ai-solutions-consultant',
        lead: false,
        duty: 'Coordinates the commercial-to-engineering handoff and keeps expectations accurate with the client.',
      },
    ],
    output: 'A system in production: documented, observed and owned.',
  },
];
