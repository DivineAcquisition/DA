'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

import { HONEYPOT_FIELD } from '@/lib/site/forms';
import {
  AI_AWARENESS,
  AI_BUDGET_HINT,
  AI_BUDGETS,
  AI_CHALLENGE_HINT,
  AI_CONSENT,
  AI_DECISIONS,
  AI_PROBLEMS,
  AI_ROLES,
  AI_SMALL_PRINT,
  AI_TIMELINES,
  parseAiDiscovery,
} from '@/lib/site/ai-discovery';

import { Dropdown, focusField, FormSection, SubmitButton, TextArea, TextField, type Errors } from '../form-fields';

type Values = {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  website: string;
  role: string;
  problem: string;
  challenge: string;
  awareness: string;
  timeline: string;
  budget: string;
  decision: string;
};

const EMPTY: Values = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  website: '',
  role: '',
  problem: '',
  challenge: '',
  awareness: '',
  timeline: '',
  budget: '',
  decision: '',
};

export function AiDiscoveryForm() {
  const router = useRouter();
  const [values, setValues] = useState<Values>(EMPTY);
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setFormError(null);
    const body = { ...values, [HONEYPOT_FIELD]: trap };
    const local = parseAiDiscovery(body);
    if (!local.ok && local.error !== 'honeypot') {
      setErrors(local.fields ?? (local.field ? { [local.field]: local.error } : {}));
      if (!local.field) setFormError(local.error);
      focusField(local.field);
      return;
    }

    setPending(true);
    try {
      const response = await fetch('/api/site/ai-engineer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        field?: string;
        fields?: Record<string, string>;
        bookPath?: string;
      };
      if (!response.ok || !result.ok || !result.bookPath) {
        if (result.field) {
          setErrors(result.fields ?? { [result.field]: result.error });
          focusField(result.field);
        } else {
          setFormError(result.error ?? 'We could not submit your application. Please try again.');
        }
        return;
      }
      router.push(result.bookPath);
    } catch {
      setFormError('We could not reach our server. Check your connection and try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} className="da-form-card relative space-y-8 rounded-2xl p-5 sm:p-8">
      <FormSection step="01" title="Contact">
        <TextField
          id="fullName"
          label="What's your name?"
          value={values.fullName}
          onChange={(value) => set('fullName', value)}
          error={errors.fullName}
          autoComplete="name"
          placeholder="First and last name"
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="email"
            label="Where should we send your confirmation?"
            type="email"
            inputMode="email"
            value={values.email}
            onChange={(value) => set('email', value)}
            error={errors.email}
            autoComplete="email"
          />
          <TextField
            id="phone"
            label="Best phone number?"
            type="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(value) => set('phone', value)}
            error={errors.phone}
            autoComplete="tel"
          />
        </div>
      </FormSection>

      <FormSection step="02" title="Business">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="company"
            label="What's your company name?"
            value={values.company}
            onChange={(value) => set('company', value)}
            error={errors.company}
            autoComplete="organization"
          />
          <TextField
            id="website"
            label="What's your company website?"
            type="url"
            inputMode="url"
            optional
            placeholder="yourcompany.com"
            value={values.website}
            onChange={(value) => set('website', value)}
            error={errors.website}
            autoComplete="url"
          />
        </div>
        <Dropdown
          id="role"
          label="What's your role?"
          options={AI_ROLES}
          value={values.role}
          onChange={(value) => set('role', value)}
          error={errors.role}
        />
      </FormSection>

      <FormSection step="03" title="Project fit">
        <Dropdown
          id="problem"
          label="What problem do you want AI to solve?"
          options={AI_PROBLEMS}
          value={values.problem}
          onChange={(value) => set('problem', value)}
          error={errors.problem}
        />
        <TextArea
          id="challenge"
          label="Tell me a bit more (optional)"
          hint={AI_CHALLENGE_HINT}
          optional
          rows={4}
          value={values.challenge}
          onChange={(value) => set('challenge', value)}
          error={errors.challenge}
        />
        <Dropdown
          id="awareness"
          label="Where are you with this?"
          options={AI_AWARENESS}
          value={values.awareness}
          onChange={(value) => set('awareness', value)}
          error={errors.awareness}
        />
        <Dropdown
          id="timeline"
          label="When are you looking to get started?"
          options={AI_TIMELINES}
          value={values.timeline}
          onChange={(value) => set('timeline', value)}
          error={errors.timeline}
        />
        <Dropdown
          id="budget"
          label="What budget range have you set aside?"
          hint={AI_BUDGET_HINT}
          options={AI_BUDGETS}
          value={values.budget}
          onChange={(value) => set('budget', value)}
          error={errors.budget}
        />
        <Dropdown
          id="decision"
          label="Who else is involved in the decision?"
          options={AI_DECISIONS}
          value={values.decision}
          onChange={(value) => set('decision', value)}
          error={errors.decision}
        />
      </FormSection>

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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-white/45">{AI_CONSENT}</p>
          <SubmitButton pending={pending} pendingLabel="Submitting…">
            Submit and pick a time
          </SubmitButton>
        </div>
        <p className="text-xs leading-relaxed text-white/40">{AI_SMALL_PRINT}</p>
      </div>
    </form>
  );
}
