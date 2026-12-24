/**
 * Copy for acq.divineacquisition.io, the discovery call landing page.
 * Every figure in the demonstrations is illustrative and labelled as such on
 * the page. Nothing here is a client result.
 */

export const LANDING_SCHEDULE_ANCHOR = '#schedule';
export const LANDING_CTA = 'Schedule a Discovery Call';

export const LANDING_META = {
  title: 'Discover Where AI Can Generate the Greatest Return | Divine Acquisition',
  description:
    'We identify opportunities to increase revenue, reduce operating costs and improve business performance through custom-built AI systems. Schedule a discovery call.',
  ogImage: '/acq/og-discovery.jpg',
} as const;

export const LANDING_NAV = [
  { label: 'Our Approach', href: '#approach' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'FAQ', href: '#faq' },
] as const;

export const LANDING_HERO = {
  banner: 'Watch 3 Min Breakdown To Learn More',
  headline: 'Discover Where AI Can Generate the Greatest Return for Your Business.',
  lead: 'We identify opportunities to increase revenue, reduce operating costs and improve business performance through custom-built AI systems.',
  secondary: { label: 'Explore How It Works', href: '#how-it-works' },
} as const;

/** Wistia media for the VSL. NEXT_PUBLIC_ACQ_VSL_WISTIA_ID swaps it without a code change. */
export const LANDING_VIDEO = {
  mediaId: process.env.NEXT_PUBLIC_ACQ_VSL_WISTIA_ID?.trim() || 'v1bn87i8fd',
  poster: '/acq/vsl-ask-before-you-buy-ai.webp',
  posterAlt: 'Malik Sannie beside the words: Ask this before you buy AI. What will it return?',
  length: '2:32',
} as const;

export const LANDING_HOW = {
  id: 'how-it-works',
  headline: 'Interested in implementing AI, but unsure where to start?',
} as const;

export type CapabilityId = 'acquisition' | 'conversion' | 'retention' | 'operations';

export const LANDING_CAPABILITIES = {
  id: 'capabilities',
  headline: 'Where could AI create value in your business?',
  items: [
    { id: 'acquisition', name: 'Acquisition', body: 'Identify potential customers and create new qualified sales opportunities.' },
    { id: 'conversion', name: 'Conversion', body: 'Improve response times, follow up with prospects and recover stalled sales opportunities.' },
    { id: 'retention', name: 'Retention', body: 'Identify customers at risk, encourage repeat purchases and uncover expansion opportunities.' },
    { id: 'operations', name: 'Operations', body: 'Reduce repetitive work, administrative costs and operational bottlenecks.' },
  ] satisfies { id: CapabilityId; name: string; body: string }[],
} as const;

export const LANDING_CALCULATOR = {
  id: 'calculator',
  name: 'Opportunity Calculator',
  headline: 'Understand the potential return before you invest.',
  lead: 'Enter your own numbers to see what a small change in conversion could be worth.',
  disclaimer:
    'Illustrative scenario before implementation and operating costs. Actual results depend on business performance and execution.',
  cta: 'Assess My Business',
} as const;

export const LANDING_APPROACH = {
  id: 'approach',
  headline: 'From business discovery to implementation.',
  stages: [
    { number: '01', name: 'Diagnose', body: 'We examine your business model, existing systems and operational constraints.' },
    { number: '02', name: 'Quantify', body: 'We evaluate the potential financial impact and determine what is worth building.' },
    { number: '03', name: 'Engineer', body: 'We design, develop and integrate a custom AI system around your business.' },
    { number: '04', name: 'Optimize', body: 'We monitor performance and continuously improve the implementation.' },
  ],
} as const;

export const LANDING_FOUNDER = {
  name: 'Malik Sannie',
  title: 'Founder, Divine Acquisition™',
  statement:
    'My approach to AI starts with understanding how a business operates, where value is being lost and whether technology can meaningfully improve the outcome.',
  youtube: { label: 'Watch on YouTube', href: 'https://www.youtube.com/@MalikSannie' },
} as const;

export const LANDING_FAQ = {
  id: 'faq',
  headline: 'Frequently asked questions',
  items: [
    {
      q: 'How do I know if my business is ready for AI?',
      a: 'If a repeated process is costing you time, or sales opportunities are going unanswered, there is something worth assessing. You do not need a defined project or a technical team. We work through it with you on the discovery call, and we will say so if AI is not the right answer.',
    },
    {
      q: 'Can you integrate with our existing software?',
      a: 'Where supported by available APIs, permissions and technical requirements, we design solutions to work with your existing infrastructure.',
    },
    {
      q: 'How do you determine potential ROI?',
      a: 'We start with your own numbers: how many opportunities you have, how many convert, what a customer is worth and what the current process costs. We estimate what an improvement could be worth, then compare it with the cost to build and run the system. It is an estimate to guide the decision, not a guarantee.',
    },
    {
      q: 'How long does implementation take?',
      a: 'Focused deployments may take a few weeks. More sophisticated solutions require additional development, integration and testing.',
    },
    {
      q: 'Will my employees need technical experience?',
      a: 'No. We design each system around the way your team already works, and we train the people responsible for using it.',
    },
    {
      q: 'What happens after implementation?',
      a: 'We monitor performance and continue to improve the system. Maintenance, infrastructure management and continuous optimization can be included in your engagement.',
    },
    {
      q: 'How is our business data protected?',
      a: 'Security and permissions are designed in from the first architecture review, and people stay in control of consequential decisions. What a system can access, and how your data is handled, is agreed with you before development begins.',
    },
  ],
} as const;

export const LANDING_FINAL = {
  id: 'schedule',
  headline: 'Let’s identify what’s worth building.',
  lead: 'Schedule a discovery call to explore your current business challenges, identify potential opportunities and determine where AI could deliver meaningful financial value.',
  note: 'We’ll discuss your business, existing processes and desired outcomes.',
  fallback: 'Calendar not loading?',
} as const;
