'use client';

import { useEffect, useId, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { submitCareerApplicationAction } from '@/lib/careers/actions';
import type { Position } from '@/lib/careers/positions';
import { FIELD, LIMITS, checkResume, parseSubmission, type CareerSubmitResult, type FieldErrors } from '@/lib/careers/submission';
import { btnPrimary } from './tokens';

/*
 * One application form for every careers position. The position decides which
 * links are asked for, the four questions, and whether a submission is an
 * application (open vacancy) or an expression of interest (Talent Network).
 * The form checks what it can before sending; the server action and the
 * database check everything again.
 */

type Props = {
  position: Pick<Position, 'slug' | 'title' | 'fields' | 'questions' | 'status'>;
  kind: 'application' | 'expression_of_interest';
  privacyUrl: string;
};

const fieldClass =
  'block w-full min-h-11 rounded-lg border border-c-line bg-c-page px-3.5 py-2.5 text-[15px] text-c-ink transition-[border-color,box-shadow] placeholder:text-c-muted/60 focus:border-[#9a88fc]/70 focus:shadow-[0_0_0_3px_rgba(154,136,252,0.2)] focus:outline-none aria-[invalid=true]:border-rose-400/70';

function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
  mark = true,
}: {
  id: string;
  label: ReactNode;
  required?: boolean;
  /** Show the required or optional mark after the label. Off when the label places its own. */
  mark?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-c-ink">
        {label}
        {!mark ? null : required ? (
          <span className="text-c-violet" aria-hidden>
            {' '}
            *
          </span>
        ) : (
          <span className="font-normal text-c-muted"> (optional)</span>
        )}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-[13px] leading-relaxed text-c-muted">
          {hint}
        </p>
      ) : null}
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-[13px] text-rose-300">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, hint: boolean, error: boolean): string | undefined {
  const ids = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean);
  return ids.length ? ids.join(' ') : undefined;
}

export default function ApplicationForm({ position, kind, privacyUrl }: Props) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<Extract<CareerSubmitResult, { ok: true }> | null>(null);
  const [pending, startTransition] = useTransition();
  const timeZoneRef = useRef<HTMLInputElement>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});

  // Offer the browser's own time zone as a starting point.
  useEffect(() => {
    try {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const input = timeZoneRef.current;
      if (zone && input && !input.value) input.value = zone;
    } catch {
      /* leave it for the person to type */
    }
  }, []);

  useEffect(() => {
    if (result) doneRef.current?.focus();
  }, [result]);

  const expression = kind === 'expression_of_interest';
  const submitText = expression ? 'Register interest' : 'Submit application';

  function focusFirstError(next: FieldErrors) {
    setErrors(next);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (name: string) => {
      const value = data.get(name);
      return typeof value === 'string' ? value : null;
    };

    const parsed = parseSubmission(position, read);
    const next: FieldErrors = parsed.ok ? {} : { ...parsed.errors };
    const file = data.get(FIELD.resume);
    if (file instanceof File && file.size > 0) {
      const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
      const checked = checkResume(file.name, file.size, head);
      if (!checked.ok) next[FIELD.resume] = checked.error;
    } else {
      data.delete(FIELD.resume);
    }

    if (Object.keys(next).length > 0) {
      setMessage('Some answers need attention. Each one is marked below.');
      focusFirstError(next);
      return;
    }

    setErrors({});
    setMessage(null);
    startTransition(async () => {
      try {
        const response = await submitCareerApplicationAction(position.slug, data);
        if (response.ok) {
          setResult(response);
          return;
        }
        setMessage(response.error);
        focusFirstError(response.fieldErrors ?? {});
      } catch {
        setMessage('We could not send your submission. Check your connection and try again; nothing you typed has been lost.');
        focusFirstError({});
      }
    });
  }

  if (result) {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="px-6 py-14 text-center outline-none sm:px-10">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-c-tint-line bg-c-tint shadow-[0_0_48px_-16px_rgba(154,136,252,0.9)]">
          <Check className="size-6 text-c-violet" aria-hidden />
        </div>
        <h3 className="mt-6 text-2xl font-medium tracking-tight text-c-ink">
          {result.kind === 'expression_of_interest' ? 'Your interest is registered' : 'Application received'}
        </h3>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-c-muted">
          {result.updated
            ? `We already had a submission from this email address for the ${position.title} position, so we have updated it with what you just sent.`
            : result.kind === 'expression_of_interest'
              ? `Thank you. Your interest in the ${position.title} position is on record and will be read by a person. If the position is authorized for recruitment, we will contact you.`
              : `Thank you for applying for the ${position.title} position. Your application is on record and will be read by a person, who will contact you about next steps.`}
        </p>
        {!result.updated ? <p className="mx-auto mt-3 max-w-md text-sm text-c-muted">A confirmation is on its way to your inbox.</p> : null}
        {result.resume === 'failed' ? (
          <p className="mx-auto mt-4 max-w-md rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
            Your submission is saved, but your resume could not be stored. You can reply to the confirmation email with it attached.
          </p>
        ) : null}
      </div>
    );
  }

  const errorEntries = Object.entries(errors).filter(([, value]) => Boolean(value));
  const questionNumber = (index: number) => String(index + 1).padStart(2, '0');

  return (
    <form noValidate onSubmit={onSubmit} aria-busy={pending} className="space-y-8 p-5 sm:p-8">
      {message ? (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-lg border border-rose-400/40 bg-rose-400/10 p-4 text-sm text-rose-100 outline-none">
          <p className="font-medium">{message}</p>
          {errorEntries.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-rose-200">
              {errorEntries.map(([name, text]) => (
                <li key={name}>
                  <a href={`#${id(name)}`} className="underline underline-offset-2">
                    {labelFor(name, position)}: {text}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <fieldset className="space-y-5">
        <legend className="c-mono mb-5 text-[11px] uppercase tracking-[0.2em] text-c-violet">About you</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={id(FIELD.fullName)} label="Full name" required error={errors[FIELD.fullName]}>
            <input
              id={id(FIELD.fullName)}
              name={FIELD.fullName}
              autoComplete="name"
              required
              maxLength={LIMITS.name}
              aria-invalid={Boolean(errors[FIELD.fullName])}
              aria-describedby={describedBy(id(FIELD.fullName), false, Boolean(errors[FIELD.fullName]))}
              className={fieldClass}
            />
          </Field>
          <Field id={id(FIELD.email)} label="Email" required error={errors[FIELD.email]}>
            <input
              id={id(FIELD.email)}
              name={FIELD.email}
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              maxLength={LIMITS.email}
              aria-invalid={Boolean(errors[FIELD.email])}
              aria-describedby={describedBy(id(FIELD.email), false, Boolean(errors[FIELD.email]))}
              className={fieldClass}
            />
          </Field>
          <Field id={id(FIELD.location)} label="Location" required hint="City and country." error={errors[FIELD.location]}>
            <input
              id={id(FIELD.location)}
              name={FIELD.location}
              autoComplete="address-level2"
              required
              maxLength={LIMITS.location}
              aria-invalid={Boolean(errors[FIELD.location])}
              aria-describedby={describedBy(id(FIELD.location), true, Boolean(errors[FIELD.location]))}
              className={fieldClass}
            />
          </Field>
          <Field id={id(FIELD.timeZone)} label="Time zone" required hint="Filled in from your browser. Change it if it is wrong." error={errors[FIELD.timeZone]}>
            <input
              id={id(FIELD.timeZone)}
              name={FIELD.timeZone}
              required
              maxLength={LIMITS.timeZone}
              ref={timeZoneRef}
              aria-invalid={Boolean(errors[FIELD.timeZone])}
              aria-describedby={describedBy(id(FIELD.timeZone), true, Boolean(errors[FIELD.timeZone]))}
              className={fieldClass}
            />
          </Field>
          <Field id={id(FIELD.profile)} label="LinkedIn or professional profile" error={errors[FIELD.profile]}>
            <input
              id={id(FIELD.profile)}
              name={FIELD.profile}
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://linkedin.com/in/…"
              maxLength={LIMITS.url}
              aria-invalid={Boolean(errors[FIELD.profile])}
              aria-describedby={describedBy(id(FIELD.profile), false, Boolean(errors[FIELD.profile]))}
              className={fieldClass}
            />
          </Field>
          {position.fields.work !== 'hidden' ? (
            <Field id={id(FIELD.work)} label={position.fields.workLabel} required={position.fields.work === 'required'} error={errors[FIELD.work]}>
              <input
                id={id(FIELD.work)}
                name={FIELD.work}
                type="url"
                inputMode="url"
                placeholder="https://github.com/…"
                maxLength={LIMITS.url}
                required={position.fields.work === 'required'}
                aria-invalid={Boolean(errors[FIELD.work])}
                aria-describedby={describedBy(id(FIELD.work), false, Boolean(errors[FIELD.work]))}
                className={fieldClass}
              />
            </Field>
          ) : null}
        </div>
        {position.fields.resume !== 'hidden' ? (
          <Field id={id(FIELD.resume)} label="Resume" hint="PDF or Word document, up to 8 MB." error={errors[FIELD.resume]}>
            <input
              id={id(FIELD.resume)}
              name={FIELD.resume}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              aria-invalid={Boolean(errors[FIELD.resume])}
              aria-describedby={describedBy(id(FIELD.resume), true, Boolean(errors[FIELD.resume]))}
              className="block w-full rounded-lg border border-dashed border-c-tint-line bg-c-page px-3.5 py-3 text-sm text-c-muted file:mr-4 file:rounded-md file:border-0 file:bg-c-tint file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-c-ink hover:file:bg-c-elevated"
            />
          </Field>
        ) : null}
      </fieldset>

      <fieldset className="space-y-6">
        <legend className="c-mono mb-5 text-[11px] uppercase tracking-[0.2em] text-c-violet">Four questions</legend>
        {position.questions.map((question, index) => {
          const fieldId = id(question.id);
          const error = errors[question.id];
          return (
            <Field
              key={question.id}
              id={fieldId}
              required
              mark={false}
              hint={question.hint}
              error={error}
              label={
                <span className="flex gap-3">
                  <span className="c-mono pt-0.5 text-[12px] text-c-violet">{questionNumber(index)}</span>
                  <span>
                    {question.prompt}
                    <span className="text-c-violet" aria-hidden>
                      {' '}
                      *
                    </span>
                  </span>
                </span>
              }
            >
              <textarea
                id={fieldId}
                name={question.id}
                rows={5}
                required
                maxLength={LIMITS.answerMax}
                onChange={(event) => setCounts((current) => ({ ...current, [question.id]: event.target.value.length }))}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy(fieldId, true, Boolean(error))}
                className={cn(fieldClass, 'min-h-32 resize-y leading-relaxed')}
              />
              <p className="c-mono mt-1 text-right text-[11px] text-c-muted" aria-hidden>
                {(counts[question.id] ?? 0).toLocaleString()} / {LIMITS.answerMax.toLocaleString()}
              </p>
            </Field>
          );
        })}
      </fieldset>

      {/* People never see this field. Bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={id(FIELD.trap)}>Company website</label>
        <input id={id(FIELD.trap)} name={FIELD.trap} tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-4 border-t border-c-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-[13px] leading-relaxed text-c-muted">
          {expression
            ? 'Registering interest is not an application for an open vacancy. '
            : ''}
          What you send is used only to consider you for this position and is handled as described in our{' '}
          <a href={privacyUrl} className="text-c-violet underline underline-offset-2 hover:text-c-ink">
            privacy policy
          </a>
          .
        </p>
        <button type="submit" disabled={pending} className={cn(btnPrimary, 'w-full sm:w-auto')}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {pending ? 'Sending…' : submitText}
        </button>
      </div>
    </form>
  );
}

function labelFor(name: string, position: Props['position']): string {
  const question = position.questions.find((item) => item.id === name);
  if (question) return `Question ${question.id.slice(1)}`;
  return (
    {
      [FIELD.fullName]: 'Full name',
      [FIELD.email]: 'Email',
      [FIELD.location]: 'Location',
      [FIELD.timeZone]: 'Time zone',
      [FIELD.profile]: 'Profile link',
      [FIELD.work]: position.fields.workLabel,
      [FIELD.resume]: 'Resume',
    } as Record<string, string>
  )[name] ?? name;
}
