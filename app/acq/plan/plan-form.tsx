'use client';

import {
  ArrowLeft, ArrowRight, Building2, Calculator, CalendarCheck, Car, Check, ClipboardList, Dumbbell, Factory, FileText, GraduationCap, HardHat, House,
  Megaphone, MessageSquareText, Monitor, PhoneCall, Scale, Shapes, ShieldCheck, ShoppingBag, ShoppingCart, SprayCan, Stethoscope, Wrench, type LucideIcon,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { focusField, SubmitButton, TextField, type Errors } from '@/app/site/components/form-fields';
import { LEGAL_PRIVACY_URL, LEGAL_TERMS_URL } from '@/lib/acq/copy';
import {
  buildPlan, checkPlanContact, firstOpenStep, NOT_SURE, PLAN_MAX_DRAINS, PLAN_STEPS, planDollars, planIndustry, planQuestion, planWords, withAnswer,
  type CompletePlanAnswers, type MotionId, type PlanAnswers, type PlanContact, type PlanStepId, type Verdict,
} from '@/lib/acq/plan';
import { cn } from '@/lib/utils';

const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  roofing: House, 'home-services': Wrench, construction: HardHat, cleaning: SprayCan, legal: Scale, health: Stethoscope, finance: Calculator, insurance: ShieldCheck,
  agency: Megaphone, coaching: GraduationCap, software: Monitor, 'real-estate': Building2, auto: Car, fitness: Dumbbell, retail: ShoppingBag, manufacturing: Factory, other: Shapes,
};
const MOTION_ICONS: Record<MotionId, LucideIcon> = {
  estimates: FileText, proposals: ClipboardList, calls: PhoneCall, appointments: CalendarCheck, inquiries: MessageSquareText, orders: ShoppingCart,
};

/** The contact screen, after the questions. */
const LAST = PLAN_STEPS.length;
const EMPTY: PlanContact = { fullName: '', company: '', email: '', phone: '' };
const FIELDS: (keyof PlanContact)[] = ['fullName', 'company', 'email', 'phone'];
const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-[#b59aff]';
const card = 'cursor-pointer rounded-2xl border text-left text-white transition-[background-color,border-color,transform] duration-150 active:scale-[0.985]';
const tone = (chosen: boolean) => (chosen ? 'border-[#b59aff] bg-[#2a1d5c]' : 'border-[#9a88fc]/22 bg-[#0f0d17] hover:border-[#b59aff]/70 hover:bg-[#1b1629]');

function Tick({ on, square }: { on: boolean; square?: boolean }) {
  return (
    <span aria-hidden className={cn('flex size-6 shrink-0 items-center justify-center border transition-colors', square ? 'rounded-lg' : 'rounded-full', on ? 'border-[#b59aff] bg-[#6b3bff]' : 'border-[#9a88fc]/35')}>
      {on ? <Check className="size-3.5" strokeWidth={3.5} /> : null}
    </span>
  );
}

function NextButton({ onClick, disabled, children = 'Continue' }: { onClick: () => void; disabled?: boolean; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cn('da-btn-primary inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl px-7 text-[15px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto', focusRing)}>
      <span className="relative z-[1] flex items-center gap-2">
        {children}
        <ArrowRight className="size-4" aria-hidden />
      </span>
    </button>
  );
}

/** Ten squares, one per customer. Tap the fourth and four light up. */
function RatePicker({ value, onPick, noun, verb }: { value: string | undefined; onPick: (value: string) => void; noun: string; verb: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const picked = value && value !== NOT_SURE ? Number(value) : 0;
  const lit = hover ?? picked;
  const small = (id: string, label: string) => (
    <button type="button" aria-pressed={value === id} onClick={() => onPick(id)} className={cn(card, tone(value === id), focusRing, 'px-4 py-2.5 text-[15px] font-medium')}>
      {label}
    </button>
  );
  return (
    <div>
      <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-10" onPointerLeave={() => setHover(null)}>
        {Array.from({ length: 10 }, (_, i) => {
          const n = i + 1;
          return (
            <button
              key={n}
              type="button"
              aria-label={`${n} out of 10`}
              aria-pressed={picked === n}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setHover(n)}
              onClick={() => { setHover(null); onPick(String(n)); }}
              className={cn(
                'da-display flex aspect-square cursor-pointer items-center justify-center rounded-2xl border text-xl font-semibold tabular-nums transition-colors duration-150',
                focusRing,
                n <= lit ? 'border-[#a98bff] bg-gradient-to-b from-[#8a63ff] to-[#5a23fc] text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,0.35),0_8px_24px_-10px_rgba(110,70,255,0.9)]' : 'border-[#9a88fc]/22 bg-[#0f0d17] text-white/45',
              )}
            >
              {n}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {small('0', 'None of them')}
        {small(NOT_SURE, 'Not sure')}
        <p aria-live="polite" className="ml-1 text-[15px] text-[#c9c3de]">
          {value && value !== NOT_SURE ? <><strong className="font-semibold text-white">{value} in 10</strong> {noun} {verb}</> : null}
        </p>
      </div>
    </div>
  );
}

const VERDICT_TEXT: Record<Verdict, string> = { Build: 'to build', Buy: 'to buy', Skip: 'to skip' };

export function PlanForm({ preset }: { preset?: string }) {
  const [step, setStep] = useState(preset ? 1 : 0);
  const [answers, setAnswers] = useState<PlanAnswers>(preset ? { industry: preset } : {});
  const [other, setOther] = useState('');
  const [contact, setContact] = useState<PlanContact>(EMPTY);
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [moved, setMoved] = useState(false);
  const router = useRouter();
  const still = useReducedMotion();
  const box = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const given = useRef(answers);
  const advancing = useRef(false);

  // Each screen is a history entry, so a phone's back button goes back one question.
  // After a refresh the answers are gone, so an old entry stops at the first open one.
  useEffect(() => {
    const onHistory = (event: PopStateEvent) => {
      const saved = (event.state as { planStep?: unknown } | null)?.planStep;
      const entry = typeof saved === 'number' ? saved : preset ? 1 : 0;
      setMoved(true);
      setStep(Math.max(0, Math.min(entry, firstOpenStep(given.current))));
    };
    window.addEventListener('popstate', onHistory);
    return () => window.removeEventListener('popstate', onHistory);
  }, [preset]);

  // A new screen starts at its question, for eyes and for screen readers.
  useEffect(() => {
    advancing.current = false;
    if (!moved) return;
    heading.current?.focus({ preventScroll: true });
    const top = box.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.5) window.scrollTo({ top: window.scrollY + top - 16, behavior: still ? 'auto' : 'smooth' });
  }, [step, moved, still]);

  function goTo(next: number) {
    window.history.pushState({ planStep: next }, '');
    setMoved(true);
    setStep(next);
  }

  function back() {
    setFormError(null);
    const saved = (window.history.state as { planStep?: unknown } | null)?.planStep;
    if (saved === step) window.history.back();
    else {
      setMoved(true);
      setStep(step - 1);
    }
  }

  function keep(id: PlanStepId, value: string) {
    given.current = withAnswer(given.current, id, value);
    setAnswers(given.current);
    setFormError(null);
  }

  /** Keeps the answer and moves on, after long enough to see it light up. */
  function choose(id: PlanStepId, value: string) {
    if (advancing.current) return;
    keep(id, value);
    if (id === 'industry' && value === 'other') return;
    advancing.current = true;
    window.setTimeout(() => goTo(step + 1), still ? 0 : 200);
  }

  function toggle(value: string) {
    const now = (given.current.drains ?? '').split('.').filter(Boolean);
    const next = now.includes(value) ? now.filter((id) => id !== value) : [...now, value];
    if (next.length <= PLAN_MAX_DRAINS) keep('drains', next.join('.'));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || step < LAST) return;
    setFormError(null);
    const found: Errors = checkPlanContact(contact);
    setErrors(found);
    const first = FIELDS.find((key) => found[key]);
    if (first) return focusField(first);

    setPending(true);
    try {
      const response = await fetch('/api/acq/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...contact, answers, otherIndustry: other, website: trap }),
      });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; field?: string; result?: string };
      if (result.ok && result.result) {
        router.push(`${window.location.pathname.replace(/\/$/, '')}/result?${result.result}`);
        return;
      }
      const field = FIELDS.find((key) => key === result.field);
      const message = result.error || 'We couldn’t save your plan just now. Please try again in a moment.';
      if (field) {
        setErrors({ [field]: message });
        focusField(field);
      } else setFormError(message);
    } catch {
      setFormError('We couldn’t reach our server. Check your connection and try again.');
    }
    setPending(false);
  }

  const id = PLAN_STEPS[step];
  const question = id ? planQuestion(id, answers) : null;
  const industry = planIndustry(answers.industry);
  const words = industry && answers.motion ? planWords(industry, answers.motion as MotionId) : null;
  const plan = step === LAST ? buildPlan(answers as CompletePlanAnswers) : null;
  const picked = (answers.drains ?? '').split('.').filter(Boolean);
  const counts = plan ? (['Build', 'Buy', 'Skip'] as const).map((v) => [v, plan.items.filter((item) => item.verdict === v).length] as const).filter(([, n]) => n > 0) : [];
  const title = 'da-display text-[1.6rem] leading-[1.18] font-semibold text-balance text-white outline-none sm:text-[2.1rem]';
  const field = (key: keyof PlanContact, value: string) => {
    setContact((now) => ({ ...now, [key]: value }));
    if (errors[key]) setErrors((now) => ({ ...now, [key]: undefined }));
  };

  return (
    <div className="mx-auto max-w-[52rem]">
      {step === 0 || (!moved && preset) ? (
        <div className="mb-7 text-center sm:mb-10">
          <p className="text-[15px] font-medium text-[#c3b6fe]">Free AI plan for your business</p>
          <h1 className="da-display da-gradient-text mt-2 pb-1 text-[2.3rem] leading-[1.06] font-semibold text-balance sm:text-6xl">Build it, buy it or skip it?</h1>
          <p className="mx-auto mt-3 max-w-xl text-[17px] leading-relaxed text-pretty text-[#d6d0ea] sm:mt-4 sm:text-lg">
            Eight quick questions. See where AI could pay off in your business, and what to leave alone.
          </p>
        </div>
      ) : null}

      <form ref={box} noValidate onSubmit={onSubmit} aria-busy={pending} className="da-form-card relative rounded-3xl p-5 sm:p-9">
        <div className="flex items-center gap-4">
          <div role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={LAST} aria-valuenow={step} className="flex flex-1 gap-1.5">
            {PLAN_STEPS.map((key, i) => (
              <span key={key} className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#2b2440]">
                <span className={cn('block h-full origin-left rounded-full bg-gradient-to-r from-[#7446ff] to-[#b59aff] transition-transform duration-500', i < step ? 'scale-x-100' : i === step ? 'scale-x-50' : 'scale-x-0')} />
              </span>
            ))}
          </div>
          <p className="text-sm text-white/65 tabular-nums">{step < LAST ? `${step + 1} of ${LAST}` : 'Last step'}</p>
        </div>

        <motion.div key={step} initial={still || !moved ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="mt-7 sm:mt-9">
          {question ? (
            <>
              <h2 ref={heading} tabIndex={-1} id="plan-question" className={title}>{question.title}</h2>
              {question.hint ? <p className="mt-2.5 text-base text-[#b8b1d0]">{question.hint}</p> : null}

              <div role="group" aria-labelledby="plan-question" className="mt-6 sm:mt-7">
                {question.kind === 'rate' && words ? (
                  <RatePicker value={answers.rate} onPick={(value) => keep('rate', value)} noun={words.unit.many} verb={answers.motion === 'orders' ? 'come back and buy again' : `turn into ${words.sale.many}`} />
                ) : question.id === 'industry' ? (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {question.options.map((option) => {
                      const Icon = INDUSTRY_ICONS[option.id] ?? Shapes;
                      const chosen = answers.industry === option.id;
                      return (
                        <button key={option.id} type="button" aria-pressed={chosen} onClick={() => choose('industry', option.id)} className={cn(card, tone(chosen), focusRing, 'flex min-h-[68px] items-center gap-3 px-3.5 py-3 sm:px-4', option.id === 'other' && 'col-span-2')}>
                          <Icon className={cn('size-5 shrink-0 transition-colors sm:size-[22px]', chosen ? 'text-white' : 'text-[#a98bff]')} aria-hidden />
                          <span className="text-[15px] leading-tight font-medium sm:text-base">{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : question.id === 'motion' ? (
                  <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
                    {question.options.map((option, i) => {
                      const Icon = MOTION_ICONS[option.id as MotionId];
                      const chosen = answers.motion === option.id;
                      return (
                        <button key={option.id} type="button" aria-pressed={chosen} onClick={() => choose('motion', option.id)} className={cn(card, tone(chosen), focusRing, 'flex items-center gap-4 p-4')}>
                          <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl', chosen ? 'bg-[#6b3bff]' : 'bg-[#251d40]')}>
                            <Icon className="size-5" aria-hidden />
                          </span>
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <span className="text-[17px] leading-tight font-medium">{option.label}</span>
                              {i === 0 && answers.industry !== 'other' ? <span className="rounded-full bg-[#9a88fc]/18 px-2 py-0.5 text-xs font-medium text-[#d5cbff]">Common for you</span> : null}
                            </span>
                            <span className="mt-1 block text-[15px] leading-snug text-[#b8b1d0]">{option.detail}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className={cn('grid gap-2.5 sm:grid-cols-2 sm:gap-3', question.pairs && 'grid-cols-2')}>
                    {question.options.map((option) => {
                      const many = question.kind === 'many';
                      const chosen = many ? picked.includes(option.id) : answers[question.id] === option.id;
                      const full = many && !chosen && picked.length >= PLAN_MAX_DRAINS;
                      return (
                        <button key={option.id} type="button" aria-pressed={chosen} disabled={full} onClick={() => (many ? toggle(option.id) : choose(question.id, option.id))} className={cn(card, tone(chosen), focusRing, 'flex min-h-[60px] items-center justify-between gap-3 px-4 py-3.5 text-base leading-snug font-medium sm:px-5 sm:text-[17px]', full && 'cursor-not-allowed opacity-40')}>
                          {option.label}
                          <Tick on={chosen} square={many} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              {question.id === 'industry' && answers.industry === 'other' ? (
                <div className="mt-5 sm:max-w-md">
                  <TextField id="otherIndustry" label="What does your business do?" value={other} onChange={setOther} optional />
                </div>
              ) : null}
            </>
          ) : plan ? (
            <>
              <div className="rounded-2xl border border-[#9a88fc]/30 bg-[#1c1438] p-5 sm:p-6">
                {plan.estimate ? (
                  <>
                    <p className="da-display text-[2.6rem] leading-none font-semibold text-white tabular-nums sm:text-6xl">{planDollars(plan.estimate.annual)}</p>
                    <p className="mt-3 max-w-lg text-[17px] leading-snug text-[#d6d0ea]">a year in gross profit you could win back from {plan.leak}, at the low end of your answers.</p>
                  </>
                ) : (
                  <p className="da-display text-2xl leading-snug font-semibold text-white sm:text-3xl">We found what’s worth fixing first.</p>
                )}
                <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-[#c3b6fe]">
                  {counts.map(([verdict, n]) => <span key={verdict}><strong className="font-semibold text-white">{n}</strong> {VERDICT_TEXT[verdict]}</span>)}
                </p>
              </div>
              <h2 ref={heading} tabIndex={-1} className={cn(title, 'mt-8')}>Where should we send your plan?</h2>
              <p className="mt-2.5 text-base text-[#b8b1d0]">You’ll see it on the next page too.</p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <TextField id="fullName" label="Your name" value={contact.fullName} onChange={(v) => field('fullName', v)} error={errors.fullName} autoComplete="name" />
                <TextField id="company" label="Business name" value={contact.company} onChange={(v) => field('company', v)} error={errors.company} autoComplete="organization" />
                <TextField id="email" label="Email" type="email" inputMode="email" value={contact.email} onChange={(v) => field('email', v)} error={errors.email} autoComplete="email" />
                <TextField id="phone" label="Phone" type="tel" inputMode="tel" value={contact.phone} onChange={(v) => field('phone', v)} error={errors.phone} autoComplete="tel" optional />
              </div>
              <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" name="website" value={trap} onChange={(event) => setTrap(event.target.value)} />
                </label>
              </div>
            </>
          ) : null}
        </motion.div>

        {formError ? <p role="alert" className="mt-6 rounded-xl border border-[#f87171]/30 bg-[#f87171]/10 px-4 py-3 text-[15px] text-[#fecaca]">{formError}</p> : null}

        {step > 0 || answers.industry ? (
          <div className="mt-7 flex flex-col-reverse gap-3 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <button type="button" disabled={pending} onClick={back} className={cn('inline-flex h-12 cursor-pointer items-center gap-2 self-start rounded-xl px-1 text-[15px] text-white/70 transition-colors hover:text-white', focusRing)}>
                <ArrowLeft className="size-4" aria-hidden />
                Back
              </button>
            ) : <span />}
            {step === LAST ? (
              <SubmitButton pending={pending} pendingLabel="Making your plan">Show me my plan</SubmitButton>
            ) : answers[id] ? (
              <NextButton onClick={() => goTo(step + 1)} />
            ) : id === 'rate' || id === 'drains' ? (
              <NextButton onClick={() => undefined} disabled />
            ) : null}
          </div>
        ) : null}

        {step === LAST ? (
          <p className="mt-5 text-[13px] leading-relaxed text-white/60">
            We’ll email you your plan and may follow up about it. Reply to ask us to stop. By continuing, you agree to our{' '}
            <a href={LEGAL_TERMS_URL} className="text-[#c3b6fe] underline underline-offset-4">Terms</a> and{' '}
            <a href={LEGAL_PRIVACY_URL} className="text-[#c3b6fe] underline underline-offset-4">Privacy Policy</a>.
          </p>
        ) : null}
      </form>
    </div>
  );
}
