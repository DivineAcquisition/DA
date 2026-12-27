import type { HeadlineVariant } from './niche-tracking';

/**
 * Copy for the roofing landing page, /roofing on the acq host. It says what
 * working with Divine Acquisition is like, in the order an owner lives it.
 * The three promises are Malik's own words and are spoken in the video:
 * change them in both places or neither.
 */

export const ROOFING_CTA = 'Book my assessment';

/**
 * The film from video/roofing, served from public/acq. To move it to Wistia,
 * replace `src` and `captions` with `mediaId`.
 */
export const ROOFING_VIDEO = {
  src: '/acq/roofing-vsl.mp4',
  captions: '/acq/roofing-vsl.vtt',
  poster: '/acq/roofing-vsl-unsold-isnt-gone.webp',
  posterAlt: 'Malik Sannie beside the words: Unsold isn’t always gone.',
  length: '2:24',
} as const;

export const ROOFING_HERO = {
  pill: 'For established roofing companies',
  /** The c1 to c3 headlines match ads that carry those codes in utm_content. */
  headlines: {
    default: 'Your next roofing jobs may already be in your unsold estimates.',
    c1: 'Answer every roofing lead. Follow up on every estimate.',
    c2: 'Before you pay for more leads, work the estimates you already sent.',
    c3: 'How many estimates did you send that never got a second call?',
  } satisfies Record<HeadlineVariant, string>,
  lead: 'We build an AI system that finds the homeowners who are still deciding, follows up with them, and tells your team when one is ready to talk.',
  note: '30 minutes. Bring one number: how many unsold estimates you have.',
} as const;

export const ROOFING_STEPS = {
  heading: 'What working with us looks like',
  lead: 'Four steps. You see it work before you pay for anything.',
  items: [
    {
      title: 'Your assessment',
      when: '30 minutes',
      we: 'We go through your unsold estimates, model what they could be worth, and demonstrate how the system would run in your business.',
      you: 'Bring the number of unsold estimates you have.',
    },
    {
      title: 'Your plan',
      when: 'Before you invest a dollar',
      we: 'You get the scope, the price and the outcome we’re aiming for in writing.',
      you: 'Decide if it makes sense. If it doesn’t, you stop here.',
    },
    {
      title: 'Your build',
      when: 'Around how you already sell',
      we: 'We connect it to the CRM you use now and set it up around your sales process.',
      you: 'Give us access and approve the messages.',
    },
    {
      title: 'Your first 60 days',
      when: 'Starts when the system goes live',
      we: 'The system works your estimates and alerts your team when a homeowner is interested. We go over the numbers with you every week.',
      you: 'Take the conversations and close the jobs.',
    },
  ],
} as const;

export const ROOFING_SYSTEM = {
  heading: 'What the system does all day',
  items: [
    { title: 'Finds who’s still deciding', body: 'It reviews your outstanding estimates and past customer conversations.' },
    { title: 'Follows up for you', body: 'It prepares a personal follow-up for each homeowner and coordinates inspections.' },
    { title: 'Tells your team who to call', body: 'When a homeowner shows interest again, your rep gets an alert.' },
  ],
  demo: {
    title: 'Outstanding estimates',
    label: 'Illustrative example',
    rows: [
      { address: '18 Alder Lane', note: 'Replied: still interested', status: 'Call now', tone: 'hot' },
      { address: '33 Holly Street', note: 'Opened the estimate 3 times', status: 'Following up', tone: 'warm' },
      { address: '7 Marlow Drive', note: 'Wanted to wait until spring', status: 'Following up', tone: 'warm' },
      { address: '204 Finch Court', note: 'Went with someone else', status: 'Closed', tone: 'cold' },
    ],
  },
} as const;

export const ROOFING_PROMISES = {
  heading: 'How we take the risk off you',
  items: [
    {
      title: 'Proof before commitment',
      body: 'Before you invest a dollar, we’ll demonstrate how your custom AI system would operate within your roofing business and identify the revenue opportunities it could recover.',
    },
    {
      title: 'Measurable outcome',
      body: 'Our objective is to generate or recover a minimum of 5 qualified roofing sales opportunities within the first 60 days of system activation, without requiring additional advertising spend.',
    },
    {
      title: 'Performance protection',
      body: 'If your roofing company meets our qualification criteria and we fail to achieve the agreed outcome within 60 days, we’ll refund 30% of your initial investment.',
    },
  ],
  terms:
    'Before you start, your agreement sets out the qualification criteria, what counts as a qualified opportunity, when the 60 days begin and how the refund works.',
} as const;

export const ROOFING_QUESTIONS = {
  heading: 'Questions roofers ask us',
  items: [
    {
      question: 'Do I have to replace my CRM?',
      answer: 'Usually not. We start with the one you have, check which integrations it supports, and build around how your team already sells.',
    },
    {
      question: 'Do I have to spend more on ads?',
      answer: 'No. The system works the estimates and leads you already have.',
    },
    {
      question: 'What does it cost?',
      answer: 'The assessment and the demonstration are free. After that, you get the scope and the price in writing before any work begins.',
    },
    {
      question: 'Will it sound like a robot?',
      answer: 'You approve the messages before anything goes out. When a homeowner wants to talk, your team takes over.',
    },
    {
      question: 'Do you guarantee signed jobs?',
      answer:
        'No. We can’t control your price, your crew or the homeowner’s decision. What we aim for is qualified sales opportunities, and if we miss the agreed outcome, the refund above applies.',
    },
  ],
} as const;

export const ROOFING_CLOSE = {
  heading: 'Find out what your unsold estimates could be worth.',
  lead: 'Book your revenue opportunity assessment. It takes 30 minutes.',
} as const;
