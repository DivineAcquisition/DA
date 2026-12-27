'use client';

import { ArrowLeft, Check } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { browserClickIds, trackRoofingBrowser } from '@/app/acq/components/RoofingPixel';
import { CheckboxField, focusField, SubmitButton, TextField, type Errors } from '@/app/site/components/form-fields';
import { CONSENT_CALLS, CONSENT_EMAIL, LEGAL_PRIVACY_URL, LEGAL_TERMS_URL } from '@/lib/acq/copy';
import { captureVisitAttribution, headlineVariantFromUtm, type NicheVisit } from '@/lib/acq/niche-tracking';
import {
  dollars,
  firstUnanswered,
  ROOFING_FORM,
  ROOFING_FORM_QUESTIONS,
  roofingQualifies,
  unsoldWork,
  type RoofingAnswers,
  type RoofingQuestionId,
} from '@/lib/acq/roofing-form';
import { cn } from '@/lib/utils';

type Contact = {
  fullName: string;
  companyName: string;
  phone: string;
  email: string;
  serviceArea: string;
  smsConsent: boolean;
  emailConsent: boolean;
};

const EMPTY: Contact = {
  fullName: '',
  companyName: '',
  phone: '',
  email: '',
  serviceArea: '',
  smsConsent: false,
  emailConsent: false,
};

const FIELD_ORDER: (keyof Contact)[] = ['fullName', 'companyName', 'phone', 'email', 'serviceArea', 'smsConsent', 'emailConsent'];
/** The contact screen, after the questions. */
const LAST = ROOFING_FORM_QUESTIONS.length;
const link = 'text-[#c3b6fe] underline underline-offset-4';

/** The furthest screen these answers allow. */
function furthest(answers: RoofingAnswers): number {
  const missing = firstUnanswered(answers);
  return missing ? ROOFING_FORM_QUESTIONS.findIndex((question) => question.id === missing) : LAST;
}

function validate(values: Contact): Errors {
  const next: Errors = {};
  if (values.fullName.trim().length < 2) next.fullName = 'Enter your name.';
  if (values.companyName.trim().length < 2) next.companyName = 'Enter your company name.';
  if ((values.phone.match(/\d/g)?.length ?? 0) < 10) next.phone = 'Enter a valid mobile phone.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = 'Enter a valid email.';
  if (values.serviceArea.trim().length < 2) next.serviceArea = 'Enter the city and state you work in.';
  if (!values.smsConsent) next.smsConsent = 'Agree to calls and texts to continue.';
  if (!values.emailConsent) next.emailConsent = 'Agree to emails to continue.';
  return next;
}

/** A row of houses, as in the video. Each finished screen lights one up. */
function Progress({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div
        role="progressbar"
        aria-label="Form progress"
        aria-valuemin={0}
        aria-valuemax={LAST + 1}
        aria-valuenow={step}
        className="flex gap-1.5 sm:gap-2.5"
      >
        {Array.from({ length: LAST + 1 }, (_, index) => {
          const done = index < step;
          return (
            <svg key={index} viewBox="0 0 100 90" className="w-6 sm:w-8 [&>*]:transition-[fill] [&>*]:duration-500" aria-hidden>
              <rect x="16" y="40" width="68" height="46" rx="5" fill={done ? '#2b4a49' : '#2b2440'} />
              <rect x="42" y="56" width="16" height="30" rx="3" fill={done ? '#d8fff0' : '#3a3254'} />
              <path d="M50 5 97 45q3 5-3 5H6q-6 0-3-5Z" fill={done ? '#52d6a4' : index === step ? '#8a63ff' : '#4a3f74'} />
            </svg>
          );
        })}
      </div>
      <p className="text-sm text-white/65 tabular-nums">{step < LAST ? `${step + 1} of ${LAST}` : 'Your details'}</p>
    </div>
  );
}

export function RoofingApplyForm({ tracking }: { tracking: NicheVisit }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<RoofingAnswers>({});
  const [contact, setContact] = useState<Contact>(EMPTY);
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [moved, setMoved] = useState(false);
  const still = useReducedMotion();
  const card = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const given = useRef<RoofingAnswers>({});
  const advancing = useRef(false);

  useEffect(() => {
    captureVisitAttribution(tracking);
  }, [tracking]);

  // Each screen is a history entry, so a phone's back button goes back one
  // question. After a refresh the answers are gone, so an old entry stops at
  // the first question still to answer.
  useEffect(() => {
    const onHistory = (event: PopStateEvent) => {
      const entry = Number((event.state as { roofingStep?: unknown } | null)?.roofingStep) || 0;
      setMoved(true);
      setStep(Math.max(0, Math.min(entry, furthest(given.current))));
    };
    window.addEventListener('popstate', onHistory);
    return () => window.removeEventListener('popstate', onHistory);
  }, []);

  // A new screen starts at its question, for eyes and for screen readers.
  useEffect(() => {
    advancing.current = false;
    if (!moved) return;
    heading.current?.focus({ preventScroll: true });
    const box = card.current?.getBoundingClientRect();
    if (box && (box.top < 0 || box.bottom > window.innerHeight)) {
      // Not scrollIntoView: the site keeps room for a fixed menu that this page does not have.
      window.scrollTo({ top: window.scrollY + box.top - 12, behavior: still ? 'auto' : 'smooth' });
    }
  }, [step, moved, still]);

  function goTo(next: number) {
    window.history.pushState({ roofingStep: next }, '');
    setMoved(true);
    setStep(next);
  }

  function choose(id: RoofingQuestionId, label: string) {
    if (advancing.current) return;
    advancing.current = true;
    given.current = { ...given.current, [id]: label };
    setAnswers(given.current);
    setFormError(null);
    // Long enough to see the answer light up.
    window.setTimeout(() => goTo(step + 1), 220);
  }

  const set = <K extends keyof Contact>(key: K, value: Contact[K]) => {
    setContact((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || step < LAST) return;
    setFormError(null);
    const next = validate(contact);
    setErrors(next);
    const first = FIELD_ORDER.find((key) => next[key]);
    if (first) {
      focusField(first);
      return;
    }

    setPending(true);
    const visit = captureVisitAttribution(tracking);
    try {
      const response = await fetch('/api/submit-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          niche: 'roofing',
          ...contact,
          answers,
          headlineVariant: headlineVariantFromUtm(visit.utm_content),
          tracking: visit,
          website: trap,
          eventSourceUrl: window.location.href,
          ...browserClickIds(),
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        field?: string;
        redirectTo?: string;
        pixel?: 'Lead' | 'UnqualifiedLead';
        eventId?: string;
      };
      if (!result.ok || !result.redirectTo) {
        const message = result.error || 'We could not send that just now. Try again in a moment.';
        const question = ROOFING_FORM_QUESTIONS.findIndex((item) => item.id === result.field);
        const field = FIELD_ORDER.find((key) => key === result.field);
        if (field) {
          setErrors({ [field]: message });
          focusField(field);
        } else {
          setFormError(message);
          if (question >= 0) goTo(question);
        }
        setPending(false);
        return;
      }
      if (result.eventId && result.pixel === 'Lead') trackRoofingBrowser('Lead', result.eventId);
      else if (result.eventId && result.pixel === 'UnqualifiedLead') {
        trackRoofingBrowser('UnqualifiedLead', result.eventId, true);
      }
      window.location.assign(result.redirectTo);
    } catch {
      setFormError('We could not reach our server. Check your connection and try again.');
      setPending(false);
    }
  }

  const question = ROOFING_FORM_QUESTIONS[step];
  const work = roofingQualifies(answers) ? unsoldWork(answers) : null;
  const headingClass = 'da-display text-[1.6rem] leading-[1.18] font-semibold text-balance text-white outline-none sm:text-[2rem]';

  return (
    <form ref={card} noValidate onSubmit={onSubmit} aria-busy={pending} className="da-form-card relative rounded-3xl p-5 sm:p-9">
      <Progress step={step} />

      <motion.div
        key={step}
        initial={still || !moved ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="mt-7 sm:mt-10"
      >
        {question ? (
          <>
            <h2 ref={heading} tabIndex={-1} id={`question-${question.id}`} className={headingClass}>
              {question.title}
            </h2>
            {question.hint ? <p className="mt-3 text-base text-[#b8b1d0]">{question.hint}</p> : null}
            <div role="group" aria-labelledby={`question-${question.id}`} className={cn('mt-6 grid gap-2.5 sm:mt-7 sm:grid-cols-2 sm:gap-3', question.pairs && 'grid-cols-2')}>
              {question.options.map((option) => {
                const chosen = answers[question.id] === option.label;
                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => choose(question.id, option.label)}
                    className={cn(
                      'flex min-h-[60px] cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left sm:px-5 text-[17px] leading-snug font-medium text-white transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#b59aff]',
                      chosen ? 'border-[#52d6a4]/70 bg-[#16291f]' : 'border-[#9a88fc]/25 bg-[#0f0d17] hover:border-[#b59aff]/70 hover:bg-[#1b1629]',
                    )}
                  >
                    {option.label}
                    <span
                      aria-hidden
                      className={cn(
                        'flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors',
                        chosen ? 'border-[#52d6a4] bg-[#52d6a4]' : 'border-[#9a88fc]/35',
                      )}
                    >
                      {chosen ? <Check className="size-3.5 text-[#0b3324]" strokeWidth={3.5} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {work ? (
              <div className="mb-8 rounded-2xl border border-[#52d6a4]/35 bg-[#16241f] p-5 sm:p-6">
                <p className="da-display text-[2.4rem] leading-none font-semibold text-[#7ff0c6] tabular-nums sm:text-5xl">{dollars(work.total)}</p>
                <p className="mt-3 text-[17px] leading-snug font-medium text-white">in estimates you already sent, at the low end of your answers.</p>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">
                  That’s {work.estimates} estimates at {dollars(work.jobValue)} each. Not all of it will come back. The assessment works out how much could.
                </p>
              </div>
            ) : null}
            <h2 ref={heading} tabIndex={-1} className={headingClass}>
              {ROOFING_FORM.contact.title}
            </h2>
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <TextField id="fullName" label={ROOFING_FORM.contact.name} value={contact.fullName} onChange={(v) => set('fullName', v)} error={errors.fullName} autoComplete="name" />
              <TextField id="companyName" label={ROOFING_FORM.contact.company} value={contact.companyName} onChange={(v) => set('companyName', v)} error={errors.companyName} autoComplete="organization" />
              <TextField id="phone" label={ROOFING_FORM.contact.phone} type="tel" inputMode="tel" value={contact.phone} onChange={(v) => set('phone', v)} error={errors.phone} autoComplete="tel" />
              <TextField id="email" label={ROOFING_FORM.contact.email} type="email" inputMode="email" value={contact.email} onChange={(v) => set('email', v)} error={errors.email} autoComplete="email" />
              <div className="sm:col-span-2">
                <TextField id="serviceArea" label={ROOFING_FORM.contact.area} value={contact.serviceArea} onChange={(v) => set('serviceArea', v)} error={errors.serviceArea} />
              </div>
            </div>

            <div className="mt-7 space-y-4">
              <CheckboxField id="smsConsent" checked={contact.smsConsent} onChange={(v) => set('smsConsent', v)} error={errors.smsConsent}>
                {CONSENT_CALLS.lead}{' '}
                <a href={LEGAL_TERMS_URL} className={link}>
                  Terms
                </a>
                {' | '}
                <a href={LEGAL_PRIVACY_URL} className={link}>
                  Privacy Policy
                </a>
              </CheckboxField>
              <CheckboxField id="emailConsent" checked={contact.emailConsent} onChange={(v) => set('emailConsent', v)} error={errors.emailConsent}>
                {CONSENT_EMAIL}
              </CheckboxField>
            </div>

            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Website
                <input tabIndex={-1} autoComplete="off" name="website" value={trap} onChange={(event) => setTrap(event.target.value)} />
              </label>
            </div>
          </>
        )}
      </motion.div>

      {formError ? (
        <p role="alert" className="mt-6 rounded-xl border border-[#f87171]/30 bg-[#f87171]/10 px-4 py-3 text-sm text-[#fecaca]">
          {formError}
        </p>
      ) : null}

      {step > 0 ? (
        <div className="mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={pending}
            onClick={() => window.history.back()}
            className="inline-flex h-12 cursor-pointer items-center gap-2 self-start rounded-xl px-1 text-[15px] text-white/70 transition-colors outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-[#b59aff]"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {ROOFING_FORM.back}
          </button>
          {step === LAST ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <p className="text-sm text-white/65">{ROOFING_FORM.contact.note}</p>
              <SubmitButton pending={pending} pendingLabel={ROOFING_FORM.contact.pending}>
                {ROOFING_FORM.contact.submit}
              </SubmitButton>
            </div>
          ) : null}
        </div>
      ) : null}

      {step === LAST ? (
        <p className="mt-5 text-[13px] leading-relaxed text-white/50">
          By submitting, you agree to our{' '}
          <a href={LEGAL_TERMS_URL} className={link}>
            Terms
          </a>{' '}
          and{' '}
          <a href={LEGAL_PRIVACY_URL} className={link}>
            Privacy Policy
          </a>
          , and we&apos;ll email you about your assessment. You can unsubscribe anytime.
        </p>
      ) : null}
    </form>
  );
}
