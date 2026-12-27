import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Ban, Check, Hammer, ShoppingBag, type LucideIcon } from 'lucide-react';

import { AssessmentCalendarEmbed, AssessmentCalendarLink } from '@/app/acq/components/AssessmentCalendar';
import { ButtonLink, shell } from '@/app/site/components/primitives';
import { assessmentCalendarUrl } from '@/lib/acq/assessment-calendar';
import { buildPlan, ESTIMATE_NOTE, estimateExplained, planDollars, PLAN_RECOVERY, readPlanAnswers, VERDICT_MEANING, type Plan, type Verdict } from '@/lib/acq/plan';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: { absolute: 'Your Build, Buy or Skip Plan | Divine Acquisition' },
  robots: { index: false, follow: false },
};

const LOOK: Record<Verdict, { icon: LucideIcon; badge: string; card: string }> = {
  Build: { icon: Hammer, badge: 'bg-gradient-to-b from-[#8a63ff] to-[#5a23fc] text-white', card: 'border-[#9a88fc]/45 bg-[#1a1333]' },
  Buy: { icon: ShoppingBag, badge: 'bg-[#52d6a4] text-[#07291c]', card: 'border-[#52d6a4]/28 bg-[#12191b]' },
  Skip: { icon: Ban, badge: 'bg-[#3a3450] text-[#e6e0f7]', card: 'border-white/12 bg-[#12101a]' },
};

/** One square per 1 in 100: won today, could come back, and the rest. */
function Hundred({ plan }: { plan: Plan }) {
  const won = Math.round(plan.estimate!.winRate * 100);
  const back = Math.max(1, Math.floor((100 - won) * PLAN_RECOVERY));
  const orders = plan.motion === 'orders';
  const key = [
    ['bg-[#6b3bff]', orders ? 'Come back today' : `Turn into ${plan.sale.many} today`],
    ['bg-[#52d6a4]', 'Could be won back'],
    ['bg-[#2f2749]', orders ? 'Buy once' : 'Don’t go anywhere'],
  ];
  return (
    <figure>
      <div role="img" aria-label={`Of every 100 ${plan.unit.many}, ${won} ${orders ? 'come back' : `turn into ${plan.sale.many}`} today and about ${back} more could.`} className="grid grid-cols-10 gap-1.5 sm:gap-2">
        {Array.from({ length: 100 }, (_, i) => (
          <span key={i} className={cn('aspect-square rounded-[5px] sm:rounded-md', i < won ? 'bg-[#6b3bff]' : i < won + back ? 'bg-[#52d6a4] shadow-[0_0_16px_rgba(82,214,164,0.55)]' : 'bg-[#2f2749]')} />
        ))}
      </div>
      <figcaption className="mt-4 text-sm text-[#c9c3de]">
        Out of every 100 {plan.unit.many}
        <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
          {key.map(([color, label]) => <span key={label} className="flex items-center gap-2"><i aria-hidden className={cn('size-2.5 rounded-[3px]', color)} />{label}</span>)}
        </span>
      </figcaption>
    </figure>
  );
}

export default async function PlanResultPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const answers = readPlanAnswers((key) => query[key]);
  if (!answers) {
    const host = (await headers()).get('host') ?? '';
    return (
      <div className={cn(shell, 'py-20 text-center')}>
        <h1 className="da-display text-3xl font-semibold text-white sm:text-4xl">This plan link isn’t complete</h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-[#c9c3de]">Answer the questions again and we’ll make a new one. It takes about a minute.</p>
        <ButtonLink href={host.startsWith('acq.') ? '/plan' : '/acq/plan'} className="mt-8">Make my plan</ButtonLink>
      </div>
    );
  }

  const plan = buildPlan(answers);
  const calendarUrl = assessmentCalendarUrl();
  const heading = 'da-display text-[2rem] leading-[1.1] font-semibold text-balance text-white sm:text-[2.75rem]';

  return (
    <div className={cn(shell, 'pt-6 sm:pt-10')}>
      <section className={cn('grid items-center gap-10', plan.estimate && 'lg:grid-cols-[1.25fr_1fr] lg:gap-16')}>
        <div>
          <p className="text-[15px] font-medium text-[#c3b6fe]">{plan.industry.id === 'other' ? 'Your plan' : `Your plan for ${plan.industry.label}`}</p>
          {plan.estimate ? (
            <>
              <h1 className="mt-3">
                <span className="da-display block text-[3.6rem] leading-none font-semibold text-white tabular-nums sm:text-[6rem]">{planDollars(plan.estimate.annual)}</span>
                <span className="da-display mt-4 block max-w-xl text-2xl leading-snug font-medium text-pretty text-[#e6e0f7] sm:text-[1.9rem]">a year in gross profit you could win back from {plan.leak}</span>
              </h1>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[#c9c3de]">{estimateExplained(plan)}</p>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#aaa4c4]">{ESTIMATE_NOTE}</p>
            </>
          ) : (
            <>
              <h1 className={cn(heading, 'mt-3 max-w-3xl sm:text-6xl')}>Here’s what to build, buy and skip</h1>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[#c9c3de]">We’d need rough numbers to put a dollar figure on this. Bring them to a call and we’ll work it out with you.</p>
            </>
          )}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <ButtonLink href="#call" cta="discovery_call" placement="plan_top">Go through it on a free call</ButtonLink>
            {query.sent === '1' ? (
              <p className="flex items-center gap-2 text-[15px] text-[#8ff0cb]"><Check className="size-4" aria-hidden /> We emailed you a copy</p>
            ) : null}
          </div>
        </div>
        {plan.estimate ? <div className="da-panel w-full max-w-md justify-self-center rounded-3xl p-5 sm:p-7"><Hundred plan={plan} /></div> : null}
      </section>

      <section className="mt-16 sm:mt-24">
        <h2 className={heading}>Build, buy or skip</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-2 sm:gap-5">
          {plan.items.map((item, i) => {
            const { icon: Icon, badge, card } = LOOK[item.verdict];
            return (
              <li key={item.id} className={cn('flex flex-col rounded-3xl border p-6 sm:p-8', card, plan.items.length % 2 === 1 && i === 0 && 'md:col-span-2')}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className={cn('da-display inline-flex h-9 items-center gap-2 rounded-xl px-3.5 text-base font-semibold', badge)}><Icon className="size-4" aria-hidden />{item.verdict}</span>
                  <span className="text-sm text-[#b8b1d0]">{VERDICT_MEANING[item.verdict]}</span>
                </div>
                <h3 className="da-display mt-5 text-2xl leading-tight font-semibold text-balance text-white">{item.title}</h3>
                <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-[#c9c3de]">{item.why}</p>
                <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-white">{item.what}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-5 rounded-3xl bg-gradient-to-br from-[#6b35ff] to-[#4312d8] p-6 sm:p-9">
        <h2 className="da-display text-xl font-semibold text-white sm:text-2xl">Do this first. It’s free.</h2>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-white sm:text-xl">{plan.first}</p>
      </section>

      <section id="call" className="mx-auto mt-20 max-w-4xl scroll-mt-6 sm:mt-28">
        <div className="text-center">
          <h2 className={heading}>Go through your plan with us</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-[#d6d0ea]">The call is free and takes 30 minutes. We’ll check these numbers with you and decide what’s worth doing first. If nothing is worth building, we’ll tell you.</p>
        </div>
        <div className="mt-10"><AssessmentCalendarEmbed calendarUrl={calendarUrl} title="Schedule a discovery call" /></div>
        <p className="mt-8 text-center text-[15px] text-[#b8b1d0]">
          Calendar not loading? You can <AssessmentCalendarLink calendarUrl={calendarUrl} className="text-[#c3b6fe] underline underline-offset-4 hover:text-white" />.
        </p>
      </section>
    </div>
  );
}
