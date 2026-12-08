"use client";

import { useState, type FormEvent } from "react";
import Script from "next/script";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

import {
  ACQ_CALENDAR_EMBED_SCRIPT,
  ACQ_CALENDAR_IFRAME_ID,
} from "@/lib/acq/config";
import { AI_APPLY } from "@/lib/site/ai-engineering";
import { CONTACT_EMAIL, PRIVACY_URL } from "@/lib/site/content";
import {
  AI_AREAS,
  AI_BUDGETS,
  AI_PROJECT_STEP_ONE,
  AI_TIMELINES,
  COMPANY_SIZES,
  DECISION_ROLES,
  HONEYPOT_FIELD,
  aiProjectBookable,
  parseAiProjectRequest,
} from "@/lib/site/forms";
import { cn } from "@/lib/utils";

import {
  CheckboxField,
  Dropdown,
  focusField,
  SubmitButton,
  TextArea,
  TextField,
  type Errors,
} from "../form-fields";

type Values = {
  company: string;
  area: string;
  problem: string;
  budget: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  companySize: string;
  software: string;
  timeline: string;
  decision: string;
  privacyConsent: boolean;
  marketingConsent: boolean;
};

const EMPTY: Values = {
  company: "",
  area: "",
  problem: "",
  budget: "",
  fullName: "",
  email: "",
  phone: "",
  role: "",
  companySize: "",
  software: "",
  timeline: "",
  decision: "",
  privacyConsent: false,
  marketingConsent: false,
};

type Outcome = { kind: "book" } | { kind: "received"; bookable: boolean };

/** Pill buttons for a single choice, used for the two questions on step one. */
function ChoiceGroup({
  id,
  label,
  options,
  value,
  onChange,
  error,
  columns = 2,
}: {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  columns?: 2 | 3;
}) {
  return (
    <fieldset
      data-field={id}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <legend className="text-sm font-medium text-white/90">{label}</legend>
      <div
        className={cn(
          "mt-2.5 grid gap-2",
          columns === 3
            ? "grid-cols-2 sm:grid-cols-3"
            : "grid-cols-1 sm:grid-cols-2",
        )}
      >
        {options.map((option, index) => {
          const checked = value === option;
          return (
            <label
              key={option}
              className={cn(
                "relative flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#9a88fc]",
                checked
                  ? "border-[#b59aff]/70 bg-[#221c36] text-white"
                  : error
                    ? "border-[#f87171]/45 bg-[#0f0d17] text-white/75"
                    : "border-[#9a88fc]/20 bg-[#0f0d17] text-white/75 hover:border-[#9a88fc]/45",
              )}
            >
              <input
                type="radio"
                name={id}
                value={option}
                checked={checked}
                onChange={() => onChange(option)}
                className="sr-only"
                {...(index === 0 ? { "data-focus-target": true } : {})}
              />
              <span
                aria-hidden
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border",
                  checked
                    ? "border-[#c3b6fe] bg-[#5a23fc]"
                    : "border-[#9a88fc]/40",
                )}
              >
                {checked ? (
                  <span className="size-1.5 rounded-full bg-white" />
                ) : null}
              </span>
              {option}
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-[13px] text-[#fca5a5]">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Application progress">
      {AI_APPLY.steps.map((label, index) => (
        <li
          key={label}
          className="flex flex-1 items-center gap-2"
          aria-current={index === step ? "step" : undefined}
        >
          <span
            className={cn(
              "da-mono flex size-6 shrink-0 items-center justify-center rounded-full text-[11px]",
              index < step
                ? "bg-[#52d6a4]/20 text-[#a7f3d0]"
                : index === step
                  ? "bg-[#5a23fc] text-white"
                  : "bg-white/5 text-white/40",
            )}
          >
            {index < step ? "✓" : index + 1}
          </span>
          <span
            className={cn(
              "hidden text-[13px] sm:inline",
              index === step ? "text-white" : "text-white/45",
            )}
          >
            {label}
          </span>
          {index < AI_APPLY.steps.length - 1 ? (
            <span aria-hidden className="h-px flex-1 bg-[#9a88fc]/20" />
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export function AiProjectApplication({
  calendarUrl,
}: {
  calendarUrl: string | null;
}) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [trap, setTrap] = useState("");
  const [step, setStep] = useState<0 | 1>(0);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  /** Checks the whole form, keeping only the problems on the given fields (or all). */
  function problems(only?: readonly string[]): Errors {
    const local = parseAiProjectRequest({ ...values, [HONEYPOT_FIELD]: "" });
    if (local.ok) return {};
    const all =
      local.fields ?? (local.field ? { [local.field]: local.error } : {});
    if (!only) return all;
    return Object.fromEntries(
      Object.entries(all).filter(([field]) => only.includes(field)),
    );
  }

  function next() {
    const found = problems(AI_PROJECT_STEP_ONE);
    const first = AI_PROJECT_STEP_ONE.find((field) => found[field]);
    if (first) {
      setErrors(found);
      focusField(first);
      return;
    }
    setErrors({});
    setStep(1);
    document
      .getElementById(AI_APPLY.id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 0) {
      next();
      return;
    }
    if (pending) return;
    setFormError(null);
    const found = problems();
    const first = Object.keys(found)[0];
    if (first) {
      setErrors(found);
      if ((AI_PROJECT_STEP_ONE as readonly string[]).includes(first))
        setStep(0);
      focusField(first);
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/site/ai-project", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ ...values, [HONEYPOT_FIELD]: trap }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        field?: string;
        fields?: Record<string, string>;
        booking?: boolean;
      };
      if (!response.ok || !result.ok) {
        if (result.field) {
          setErrors(result.fields ?? { [result.field]: result.error });
          if ((AI_PROJECT_STEP_ONE as readonly string[]).includes(result.field))
            setStep(0);
          focusField(result.field);
        } else {
          setFormError(
            result.error ??
              "We could not submit your application. Please try again.",
          );
        }
        return;
      }
      setOutcome(
        result.booking && calendarUrl
          ? { kind: "book" }
          : {
              kind: "received",
              bookable: aiProjectBookable({
                budget: values.budget as (typeof AI_BUDGETS)[number],
              }),
            },
      );
      document
        .getElementById(AI_APPLY.id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setFormError(
        "We could not reach our server. Check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  if (outcome?.kind === "book" && calendarUrl) {
    return (
      <div className="space-y-6">
        <div className="da-form-card rounded-2xl p-5 sm:p-8">
          <Stepper step={2} />
          <p className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#52d6a4]/30 bg-[#52d6a4]/10 px-4 py-1.5 text-sm text-[#a7f3d0]">
            <CheckCircle2 className="size-4" aria-hidden /> Application received
          </p>
          <h3 className="da-display mt-4 text-2xl font-semibold text-white sm:text-3xl">
            Choose a time for your project consultation.
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-white/60">
            We review your application before the call, so the conversation
            starts with your business, not an introduction.
          </p>
        </div>
        <div className="relative">
          <div
            aria-hidden
            className="absolute inset-x-6 -bottom-6 top-8 rounded-[2rem] bg-[#5a23fc]/30 blur-3xl"
          />
          <div className="relative overflow-hidden rounded-3xl border border-[#9a88fc]/20 bg-black p-1.5 sm:p-2">
            <iframe
              id={ACQ_CALENDAR_IFRAME_ID}
              src={calendarUrl}
              title="Book your AI project consultation"
              className="h-[720px] w-full rounded-[1.25rem] border-0 bg-black"
            />
          </div>
          <Script src={ACQ_CALENDAR_EMBED_SCRIPT} strategy="afterInteractive" />
        </div>
      </div>
    );
  }

  if (outcome?.kind === "received") {
    return (
      <div
        role="status"
        className="da-panel-violet rounded-2xl p-8 text-center sm:p-10"
      >
        <CheckCircle2 className="mx-auto size-10 text-[#52d6a4]" aria-hidden />
        <h3 className="da-display mt-4 text-2xl font-semibold text-white">
          Your application has been received.
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-white/65">
          {outcome.bookable
            ? "We’ll review your project and reply by email to arrange your consultation."
            : "Our projects start at $3,000, so a custom build may not be the right fit yet. We’ll review what you shared and reply by email with the most practical next step."}{" "}
          If anything is time-sensitive, write to{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-[#c3b6fe] underline underline-offset-4"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="da-form-card relative space-y-8 rounded-2xl p-5 sm:p-8"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/site/brand/da-wordmark.png"
          alt="Divine Acquisition"
          width={900}
          height={138}
          className="h-5 w-auto self-start opacity-90"
        />
        <div className="sm:w-[340px]">
          <Stepper step={step} />
        </div>
      </div>

      {step === 0 ? (
        <div className="space-y-6">
          <TextField
            id="company"
            label="Company name or website"
            value={values.company}
            onChange={(v) => set("company", v)}
            error={errors.company}
            autoComplete="organization"
            placeholder="Acme Logistics or acme.com"
          />
          <ChoiceGroup
            id="area"
            label="Which area are you looking to enhance?"
            options={AI_AREAS}
            value={values.area}
            onChange={(v) => set("area", v)}
            error={errors.area}
          />
          <TextArea
            id="problem"
            label="Describe the problem or solution you envision"
            hint="A few sentences is enough: what happens today, and what you want to be different."
            value={values.problem}
            onChange={(v) => set("problem", v)}
            error={errors.problem}
            rows={5}
          />
          <ChoiceGroup
            id="budget"
            label="Anticipated project investment"
            options={AI_BUDGETS}
            value={values.budget}
            onChange={(v) => set("budget", v)}
            error={errors.budget}
            columns={3}
          />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="fullName"
              label="Full name"
              value={values.fullName}
              onChange={(v) => set("fullName", v)}
              error={errors.fullName}
              autoComplete="name"
            />
            <TextField
              id="email"
              label="Work email"
              type="email"
              inputMode="email"
              value={values.email}
              onChange={(v) => set("email", v)}
              error={errors.email}
              autoComplete="email"
            />
            <TextField
              id="phone"
              label="Phone number"
              type="tel"
              inputMode="tel"
              optional
              value={values.phone}
              onChange={(v) => set("phone", v)}
              error={errors.phone}
              autoComplete="tel"
            />
            <TextField
              id="role"
              label="Your role"
              placeholder="Owner, COO, Director of Operations…"
              value={values.role}
              onChange={(v) => set("role", v)}
              error={errors.role}
              autoComplete="organization-title"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Dropdown
              id="companySize"
              label="Company size"
              options={COMPANY_SIZES}
              value={values.companySize}
              onChange={(v) => set("companySize", v)}
              error={errors.companySize}
            />
            <Dropdown
              id="timeline"
              label="Project timeline"
              options={AI_TIMELINES}
              value={values.timeline}
              onChange={(v) => set("timeline", v)}
              error={errors.timeline}
            />
          </div>
          <TextField
            id="software"
            label="Software you use today"
            optional
            placeholder="CRM, ERP, accounting, project management…"
            value={values.software}
            onChange={(v) => set("software", v)}
            error={errors.software}
          />
          <Dropdown
            id="decision"
            label="What is your part in the decision?"
            options={DECISION_ROLES}
            value={values.decision}
            onChange={(v) => set("decision", v)}
            error={errors.decision}
          />
          <div className="space-y-4 border-t border-[#9a88fc]/15 pt-6">
            <CheckboxField
              id="privacyConsent"
              checked={values.privacyConsent}
              onChange={(v) => set("privacyConsent", v)}
              error={errors.privacyConsent}
            >
              I acknowledge that Divine Acquisition may use the information
              provided to review and respond to my inquiry in accordance with
              its{" "}
              <a
                href={PRIVACY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#c3b6fe] underline underline-offset-4"
              >
                Privacy Policy
              </a>
              .
            </CheckboxField>
            <CheckboxField
              id="marketingConsent"
              checked={values.marketingConsent}
              onChange={(v) => set("marketingConsent", v)}
            >
              I would like to receive occasional updates and business insights
              from Divine Acquisition.
            </CheckboxField>
          </div>
        </div>
      )}

      <div
        aria-hidden
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label>
          Leave this field empty
          <input
            tabIndex={-1}
            autoComplete="off"
            value={trap}
            onChange={(event) => setTrap(event.target.value)}
            name={HONEYPOT_FIELD}
          />
        </label>
      </div>

      {formError ? (
        <p
          role="alert"
          className="rounded-xl border border-[#f87171]/30 bg-[#f87171]/10 px-4 py-3 text-sm text-[#fecaca]"
        >
          {formError}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 border-t border-[#9a88fc]/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
        {step === 1 ? (
          <button
            type="button"
            onClick={() => setStep(0)}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm text-white/60 transition-colors outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back
          </button>
        ) : (
          <p className="text-xs leading-relaxed text-white/40">
            Step 1 of 2 · About two minutes in all.
          </p>
        )}
        {step === 0 ? (
          <button
            type="submit"
            className="da-btn-primary inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-medium text-white sm:w-auto"
          >
            <span className="relative z-[1]">
              Continue to Project Consultation
            </span>
            <ArrowRight className="relative z-[1] size-4" aria-hidden />
          </button>
        ) : (
          <SubmitButton pending={pending} pendingLabel="Submitting…">
            Submit and choose a time
          </SubmitButton>
        )}
      </div>
    </form>
  );
}
