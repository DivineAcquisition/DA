/**
 * Recruitment stages for the Talent desk. They mirror the public selection
 * process, plus the states a person can be held in or leave by. The list and
 * the status each stage maps to are repeated in the migration that enforces
 * them (20261211145918_careers_talent_pipeline.sql); pipeline.test.ts holds
 * the two together.
 *
 * Moving a candidate between stages is always a person's decision. AI can
 * summarise what a candidate sent; it never moves, ranks or declines anyone.
 */

export const TALENT_STAGES = [
  'received',
  'initial_conversation',
  'experience_review',
  'evaluation',
  'final_discussion',
  'offer',
  'engaged',
  'talent_network',
  'declined',
  'withdrawn',
] as const;

export type TalentStage = (typeof TALENT_STAGES)[number];

/** role_application.status, which predates stages and which the Applicants desk still reads. */
export type ApplicationStatus = 'new' | 'reviewing' | 'rejected' | 'advanced' | 'withdrawn';

export type StageMeta = {
  label: string;
  hint: string;
  status: ApplicationStatus;
  /** Still to be decided: counts toward the desk's badge. */
  open: boolean;
  tone: 'brand' | 'warn' | 'good' | 'neutral' | 'bad';
};

export const STAGE_META: Record<TalentStage, StageMeta> = {
  received: { label: 'Received', hint: 'Not yet read.', status: 'new', open: true, tone: 'brand' },
  initial_conversation: {
    label: 'Initial conversation',
    hint: 'A first conversation is being arranged or has happened.',
    status: 'reviewing',
    open: true,
    tone: 'warn',
  },
  experience_review: { label: 'Experience review', hint: 'Reviewing what they have built, sold or led.', status: 'reviewing', open: true, tone: 'warn' },
  evaluation: { label: 'Role-specific evaluation', hint: 'The practical exercise for the role.', status: 'reviewing', open: true, tone: 'warn' },
  final_discussion: { label: 'Final discussion', hint: 'Scope, arrangement and terms.', status: 'reviewing', open: true, tone: 'warn' },
  offer: { label: 'Offer', hint: 'Terms sent in writing; awaiting an answer.', status: 'reviewing', open: true, tone: 'good' },
  engaged: { label: 'Engaged', hint: 'Agreed in writing. Onboarding happens outside this desk.', status: 'advanced', open: false, tone: 'good' },
  talent_network: {
    label: 'Held in Talent Network',
    hint: 'A good fit for later. Kept on file until the position opens.',
    status: 'reviewing',
    open: false,
    tone: 'neutral',
  },
  declined: { label: 'Declined', hint: 'Not moving forward. The note says why.', status: 'rejected', open: false, tone: 'bad' },
  withdrawn: { label: 'Withdrawn', hint: 'The candidate withdrew.', status: 'withdrawn', open: false, tone: 'neutral' },
};

export function isTalentStage(value: string): value is TalentStage {
  return (TALENT_STAGES as readonly string[]).includes(value);
}

/** Recommendations a reviewer can attach to an evaluation. Advisory only. */
export const RECOMMENDATIONS = ['advance', 'hold', 'decline'] as const;
export type Recommendation = (typeof RECOMMENDATIONS)[number];

/** A reviewer's criterion score: 1 (concern) to 4 (strong). */
export const SCORE_LABELS: Record<number, string> = { 1: 'Concern', 2: 'Mixed', 3: 'Solid', 4: 'Strong' };
