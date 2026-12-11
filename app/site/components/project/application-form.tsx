'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { PRIVACY_URL } from '@/lib/site/content';
import { HONEYPOT_FIELD } from '@/lib/site/forms';
import {
  CHALLENGE_MAX,
  CHALLENGE_PLACEHOLDER,
  DISCUSS_PREFILL_KEY,
  INDUSTRIES,
  ORG_SIZES,
  QUESTIONS,
  STAGES,
  STEP_ONE_FIELDS,
  STEP_TWO_FIELDS,
  TIMELINES,
  parseProjectApplication,
} from '@/lib/site/project-application';
import { cn } from '@/lib/utils';

import { readAttribution, track } from '../analytics';
import { Dropdown, focusField, SubmitButton, TextArea, TextField, type Errors } from '../form-fields';
import { ChoiceCards } from './choice-cards';

type Values = {
  fullName: string;
  email: string;
  company: string;
  website: string;
  role: string;
  industry: string;
  industryOther: string;
  challenge: string;
  orgSize: string;
  stage: string;
  timeline: string;
};

const EMPTY: Values = {
  fullName: '',
  email: '',
  company: '',
  website: '',
  role: '',
  industry: '',
  industryOther: '',
  challenge: '',
  orgSize: '',
  stage: '',
  timeline: '',
};

const STEPS = [
  { index: '01', label: 'Organization' },
  { index: '02', label: 'Project' },
] as const;

const STEP_ONE: readonly string[] = STEP_ONE_FIELDS;
const STEP_TWO: readonly string[] = STEP_TWO_FIELDS;

const NETWORK_ERROR =
  'We could not reach our server, so your application has not been submitted yet. Check your connection and try again.';
const SERVER_ERROR =
  'Your application has not been submitted yet. Please try again in a moment, or email malik@divineacquisition.io.';

type ServerReply = {
  ok?: boolean;
  error?: string;
  field?: string;
  fields?: Record<string, string>;
  applicationId?: string | null;
  next?: 'book' | 'received';
};

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  // Fallback for old browsers: a v4-shaped id from Math.random.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16);
  });
}

/** `/discuss` in production, `/site/discuss` on previews: the next pages sit under it. */
function discussBase(): string {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path.endsWith('/discuss') ? path : '/discuss';
}

function StepIndicator({ step }: { step: 0 | 1 }) {
  return (
    <ol className="flex items-center gap-3" aria-label="Application progress">
      {STEPS.map((item, index) => (
        <li key={item.index} className="flex items-center gap-3" aria-current={index === step ? 'step' : undefined}>
          <span
            className={cn(
              'da-mono flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase',
              index === step ? 'text-white' : index < step ? 'text-[#c3b6fe]/70' : 'text-white/35',
            )}
          >
            <span className={cn(index === step ? 'text-[#9a88fc]' : '')}>{item.index}</span>
            {item.label}
            {index < step ? <span className="sr-only">(completed)</span> : null}
          </span>
          {index < STEPS.length - 1 ? <span aria-hidden className="h-px w-8 bg-[#9a88fc]/25 sm:w-12" /> : null}
        </li>
      ))}
    </ol>
  );
}

export function ProjectApplicationForm() {
  const router = useRouter();
  const [values, setValues] = useState<Values>(EMPTY);
  const [trap, setTrap] = useState('');
  const [step, setStep] = useState<0 | 1>(0);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const submissionId = useRef<string | null>(null);
  const startedAt = useRef<number | null>(null);
  const stepTracked = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  /** First interaction: start the spam timer and count one application start. */
  function touch() {
    if (startedAt.current !== null) return;
    startedAt.current = Date.now();
    track('application_start');
  }

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    touch();
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  /** Problems in the whole form, keeping only those on the given fields. */
  function problems(only: readonly string[]): Errors {
    const local = parseProjectApplication({ ...values, [HONEYPOT_FIELD]: '' });
    if (local.ok) return {};
    const all = local.fields ?? (local.field ? { [local.field]: local.error } : {});
    return Object.fromEntries(Object.entries(all).filter(([field]) => only.includes(field)));
  }

  function scrollToTop() {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function showStepTwo() {
    setStep(1);
    if (!stepTracked.current) {
      stepTracked.current = true;
      track('application_step', { step: 2 });
    }
    scrollToTop();
    window.setTimeout(() => focusField('challenge'), 50);
  }

  function goTo(field: string) {
    if (STEP_ONE.includes(field)) setStep(0);
    else if (STEP_TWO.includes(field)) setStep(1);
    window.setTimeout(() => focusField(field), 0);
  }

  function next() {
    touch();
    const found = problems(STEP_ONE);
    const first = STEP_ONE.find((field) => found[field]);
    if (first) {
      setErrors(found);
      focusField(first);
      return;
    }
    setErrors({});
    showStepTwo();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 0) {
      next();
      return;
    }
    if (pending) return;
    setFormError(null);

    const found = problems([...STEP_ONE, ...STEP_TWO]);
    const first = [...STEP_ONE, ...STEP_TWO].find((field) => found[field]);
    if (first) {
      setErrors(found);
      goTo(first);
      return;
    }

    touch();
    submissionId.current ??= newId();
    const started = startedAt.current ?? Date.now();
    track('application_submit_attempt');
    setPending(true);
    try {
      const response = await fetch('/api/site/project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...values,
          industryOther: values.industry === 'Other' ? values.industryOther : '',
          [HONEYPOT_FIELD]: trap,
          submissionId: submissionId.current,
          startedAt: started,
          elapsedMs: Date.now() - started,
          attribution: readAttribution(),
          page: window.location.pathname,
        }),
      });
      const result = (await response.json().catch(() => ({}))) as ServerReply;

      if (!response.ok || !result.ok) {
        if (response.status === 400 && result.field) {
          track('application_failed', { reason: 'validation' });
          setErrors(result.fields ?? { [result.field]: result.error });
          goTo(result.field);
        } else if (response.status === 429) {
          track('application_failed', { reason: 'rate_limited' });
          setFormError(result.error ?? SERVER_ERROR);
        } else {
          track('application_failed', { reason: response.status >= 500 ? 'server' : 'rejected' });
          setFormError(result.error ?? SERVER_ERROR);
        }
        // Not submitted: re-enable the button so the applicant can retry.
        setPending(false);
        return;
      }

      const nextStep = result.next === 'book' ? 'book' : 'received';
      // Only a stored application counts; the server's silent bot answer has no id.
      if (result.applicationId) track('application_completed', { next: nextStep });
      try {
        const parts = values.fullName.trim().split(/\s+/);
        window.sessionStorage.setItem(
          DISCUSS_PREFILL_KEY,
          JSON.stringify({
            firstName: parts[0] ?? '',
            lastName: parts.slice(1).join(' '),
            fullName: parts.join(' '),
            email: values.email.trim().toLowerCase(),
          }),
        );
      } catch {
        // Storage blocked: the calendar simply opens without prefill.
      }
      router.push(`${discussBase()}/${nextStep}`);
      // Keep the button disabled while the next page loads.
      return;
    } catch {
      track('application_failed', { reason: 'network' });
      setFormError(NETWORK_ERROR);
    }
    setPending(false);
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      onFocusCapture={touch}
      aria-label="Project application"
      className="da-form-card relative scroll-mt-8 space-y-8 rounded-2xl p-5 sm:p-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <StepIndicator step={step} />
        <p className="text-xs text-white/40">Step {step + 1} of 2</p>
      </div>

      {step === 0 ? (
        <div className="space-y-5">
          <h2 className="da-display text-xl font-semibold text-white sm:text-2xl">About your organization</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="fullName"
              label="Full name"
              value={values.fullName}
              onChange={(v) => set('fullName', v)}
              error={errors.fullName}
              autoComplete="name"
            />
            <TextField
              id="email"
              label="Work email"
              type="email"
              inputMode="email"
              value={values.email}
              onChange={(v) => set('email', v)}
              error={errors.email}
              autoComplete="email"
            />
            <TextField
              id="company"
              label="Company name"
              value={values.company}
              onChange={(v) => set('company', v)}
              error={errors.company}
              autoComplete="organization"
            />
            <TextField
              id="website"
              label="Company website"
              type="url"
              inputMode="url"
              optional
              placeholder="example.com"
              value={values.website}
              onChange={(v) => set('website', v)}
              error={errors.website}
              autoComplete="url"
            />
            <TextField
              id="role"
              label="Job title or role"
              placeholder="COO, Director of Operations…"
              value={values.role}
              onChange={(v) => set('role', v)}
              error={errors.role}
              autoComplete="organization-title"
            />
            <Dropdown
              id="industry"
              label="Industry"
              options={INDUSTRIES}
              value={values.industry}
              onChange={(v) => set('industry', v)}
              error={errors.industry}
            />
          </div>
          {values.industry === 'Other' ? (
            <TextField
              id="industryOther"
              label="Describe your industry"
              optional
              value={values.industryOther}
              onChange={(v) => set('industryOther', v)}
              error={errors.industryOther}
            />
          ) : null}
        </div>
      ) : (
        <div className="space-y-7">
          <h2 className="da-display text-xl font-semibold text-white sm:text-2xl">About your project</h2>
          <TextArea
            id="challenge"
            label={QUESTIONS.challenge}
            hint={CHALLENGE_PLACEHOLDER}
            value={values.challenge}
            onChange={(v) => set('challenge', v.slice(0, CHALLENGE_MAX + 200))}
            error={errors.challenge}
            rows={4}
          />
          <ChoiceCards
            id="orgSize"
            legend={QUESTIONS.orgSize}
            options={ORG_SIZES}
            value={values.orgSize}
            onChange={(v) => set('orgSize', v)}
            error={errors.orgSize}
            columns="sizes"
          />
          <ChoiceCards
            id="stage"
            legend={QUESTIONS.stage}
            options={STAGES}
            value={values.stage}
            onChange={(v) => set('stage', v)}
            error={errors.stage}
          />
          <ChoiceCards
            id="timeline"
            legend={QUESTIONS.timeline}
            options={TIMELINES}
            value={values.timeline}
            onChange={(v) => set('timeline', v)}
            error={errors.timeline}
            columns="two"
          />
        </div>
      )}

      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this field empty
          <input tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} name={HONEYPOT_FIELD} />
        </label>
      </div>

      {formError ? (
        <p role="alert" className="rounded-xl border border-[#f87171]/30 bg-[#f87171]/10 px-4 py-3 text-sm text-[#fecaca]">
          {formError}
        </p>
      ) : null}

      <div className="space-y-4 border-t border-[#9a88fc]/15 pt-6">
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {step === 1 ? (
            <button
              type="button"
              onClick={() => {
                setStep(0);
                setFormError(null);
                scrollToTop();
              }}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm text-white/60 transition-colors outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back
            </button>
          ) : (
            <p className="text-xs leading-relaxed text-white/40">Two short steps. No phone number needed.</p>
          )}
          {step === 0 ? (
            <button
              type="submit"
              className="da-btn-primary inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-medium text-white sm:w-auto"
            >
              <span className="relative z-[1]">Continue</span>
              <ArrowRight className="relative z-[1] size-4" aria-hidden />
            </button>
          ) : (
            <SubmitButton pending={pending} pendingLabel="Submitting…">
              Submit application
            </SubmitButton>
          )}
        </div>
        <p className="text-xs leading-relaxed text-white/40">
          We use what you share only to review and respond to your application. See our{' '}
          <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="text-[#c3b6fe] underline underline-offset-4">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </form>
  );
}
