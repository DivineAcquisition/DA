import { greetingName, itemCardHtml, paragraphHtml, renderEmailHtml, textFooter } from '@/lib/email/layout';

import { buildPlan, ESTIMATE_NOTE, estimateExplained, planDollars, planQuery, type PlanRequest } from './plan';

export const PLAN_URL = 'https://acq.divineacquisition.io/plan';

/** The plan as an email to the person who asked for it. */
export function planEmail(request: PlanRequest): { subject: string; html: string; text: string } {
  const plan = buildPlan(request.answers);
  const link = `${PLAN_URL}/result?${planQuery(request.answers)}`;
  const subject = 'Your Build, Buy or Skip plan';
  const intro = plan.estimate
    ? `You could win back about ${planDollars(plan.estimate.annual)} a year in gross profit from ${plan.leak}.`
    : `Here’s what we’d build, buy and skip at ${request.company}.`;
  const worked = plan.estimate ? `${estimateExplained(plan)} ${ESTIMATE_NOTE}` : 'We need rough numbers to estimate what this is worth. We can work them out together on a call.';
  const call = 'Want to go through it together? The call is free and takes 30 minutes.';
  const footer = { reason: 'You got this email because you asked for a plan on acq.divineacquisition.io.' };

  return {
    subject,
    text: [
      `Hi ${greetingName(request.fullName)},`, '', intro, '', worked, '',
      ...plan.items.flatMap((item) => [`${item.verdict.toUpperCase()}: ${item.title}`, item.why, item.what, '']),
      `DO THIS FIRST: ${plan.first}`, '', call, link, '', ...textFooter(footer),
    ].join('\n'),
    html: renderEmailHtml({
      subject,
      preheader: intro,
      eyebrow: 'Build, Buy or Skip',
      title: plan.estimate ? `About ${planDollars(plan.estimate.annual)} a year` : `A plan for ${request.company}`,
      greeting: greetingName(request.fullName),
      paragraphs: [intro, worked],
      bodyHtml: [
        ...plan.items.map((item) => itemCardHtml(`${item.verdict}: ${item.title}`, paragraphHtml(item.why) + paragraphHtml(item.what))),
        itemCardHtml('Do this first', paragraphHtml(plan.first)),
        paragraphHtml(call),
      ].join(''),
      cta: { href: link, label: 'See the plan and book a call' },
      footer,
    }),
  };
}
