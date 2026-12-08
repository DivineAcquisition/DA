import {
  AppWindow,
  Bot,
  Brain,
  Cable,
  ChartLine,
  Check,
  Database,
  FileStack,
  Minus,
  Network,
  Repeat,
  Users,
  type LucideIcon,
} from "lucide-react";

import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import {
  AI_APPLY,
  AI_CAPABILITIES,
  AI_COMPARE,
  AI_CONCEPTS,
  AI_CTA,
  AI_FAQ,
  AI_FINAL,
  AI_FUNCTIONS,
  AI_HERO,
  AI_INVESTMENT,
  AI_META,
  AI_METHOD,
  AI_PROBLEM,
  AI_SECONDARY_CTA,
  AI_VSL,
  APPLY_ANCHOR,
  type CapabilityIcon,
  type ProblemIcon,
} from "@/lib/site/ai-engineering";
import { CONTACT_EMAIL, PRIVACY_URL, SITE } from "@/lib/site/content";
import { cn } from "@/lib/utils";

import {
  ButtonLink,
  Eyebrow,
  Section,
  SectionHeading,
  shell,
} from "../primitives";
import { AiProjectApplication } from "./apply-form";
import {
  ConceptExplorer,
  FaqList,
  FunctionExplorer,
  OperationsWorkspace,
  PresentationFrame,
} from "./interactive";
import { AiNav } from "./nav";

/*
 * Custom AI Engineering & Implementation. One page, served at the root of
 * acq.divineacquisition.io and at divineacquisition.io/ai-engineering, in the
 * company site's design. Sections follow the funnel: relevance, capability,
 * commercial value, then the project application.
 */

const TERMS_URL = "https://acq.divineacquisition.io/terms";

const PROBLEM_ICONS: Record<ProblemIcon, LucideIcon> = {
  systems: Network,
  workload: Repeat,
  data: Database,
  capacity: Users,
  manual: FileStack,
  intelligence: Brain,
};

const CAPABILITY_ICONS: Record<CapabilityIcon, LucideIcon> = {
  apps: AppWindow,
  agents: Bot,
  infrastructure: Cable,
  intelligence: ChartLine,
};

/* 01 · Hero ---------------------------------------------------------------- */

function Hero({ videoUrl }: { videoUrl: string | null }) {
  return (
    <section
      id="top"
      className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-24"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="da-grid absolute inset-0" />
        <div className="da-glow-hero absolute inset-x-0 top-0 h-[1100px]" />
        <div className="da-spotlight absolute inset-x-0 top-0 h-[700px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0b0a11]" />
      </div>
      <div className={`${shell} relative`}>
        <BlurFade
          offset={10}
          blur="6px"
          duration={0.7}
          className="mx-auto flex max-w-4xl flex-col items-center text-center"
        >
          <p className="da-banner relative inline-flex items-center rounded-full p-px">
            <span className="relative inline-flex items-center gap-3 rounded-full bg-[#110d1d] py-2 pr-5 pl-4">
              <span aria-hidden className="relative flex size-2.5">
                <span className="da-pulse-dot absolute inset-0 rounded-full bg-[#7446ff]" />
                <span className="relative size-2.5 rounded-full bg-gradient-to-b from-[#a78bff] to-[#5a23fc] shadow-[0_0_12px_2px_rgba(90,35,252,0.85)]" />
              </span>
              <span className="da-display text-[13px] font-semibold tracking-[0.01em] text-white sm:text-sm">
                {AI_HERO.eyebrow}
              </span>
            </span>
          </p>
          <h1 className="da-display da-gradient-text mt-7 text-[2.5rem] leading-[1.03] font-semibold text-balance sm:text-6xl lg:text-[4.6rem]">
            {AI_HERO.headline}
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
            {AI_HERO.lead}
          </p>
          <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink href={APPLY_ANCHOR}>{AI_CTA}</ButtonLink>
            <ButtonLink href={`#${AI_CAPABILITIES.id}`} variant="ghost">
              {AI_SECONDARY_CTA}
            </ButtonLink>
          </div>
          <p className="da-mono mt-5 text-[11px] tracking-[0.16em] text-white/50 uppercase">
            {AI_HERO.note}
          </p>
        </BlurFade>

        <BlurFade
          delay={0.25}
          offset={24}
          blur="8px"
          duration={0.8}
          className="mx-auto mt-16 max-w-5xl sm:mt-20"
        >
          <div className="mb-5 flex flex-col items-center gap-1 text-center">
            <Eyebrow className="justify-center">{AI_VSL.eyebrow}</Eyebrow>
            <p className="da-display text-2xl font-semibold text-white sm:text-3xl">
              {AI_VSL.title}
            </p>
          </div>
          <PresentationFrame videoUrl={videoUrl} />
        </BlurFade>

        <ul className="mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-px overflow-hidden rounded-2xl border border-[#9a88fc]/15 bg-[#9a88fc]/15">
          {AI_HERO.pillars.map((pillar) => (
            <li
              key={pillar}
              className="flex items-center justify-center gap-2 bg-[#110f19] px-3 py-4 text-center text-[13px] font-medium text-white/85 sm:text-sm"
            >
              <Check className="size-4 shrink-0 text-[#c3b6fe]" aria-hidden />
              {pillar}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* 02 · The opportunity ----------------------------------------------------- */

function Problem() {
  return (
    <Section id={AI_PROBLEM.id}>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <SectionHeading
          index={AI_PROBLEM.index}
          eyebrow={AI_PROBLEM.eyebrow}
          headline={AI_PROBLEM.headline}
        />
        <p className="text-[15px] leading-relaxed text-[#aaa4c4] sm:text-base">
          {AI_PROBLEM.lead}
        </p>
      </div>
      <ul className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AI_PROBLEM.items.map((item) => {
          const Icon = PROBLEM_ICONS[item.icon];
          return (
            <li key={item.title} className="da-panel rounded-2xl p-6">
              <span className="da-icon-tile flex size-10 items-center justify-center rounded-xl">
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <h3 className="da-display mt-5 text-lg font-semibold tracking-tight text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#aaa4c4]">
                {item.body}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="da-display mx-auto mt-12 max-w-3xl text-center text-xl leading-snug font-medium text-[#c3b6fe] sm:text-2xl">
        {AI_PROBLEM.close}
      </p>
    </Section>
  );
}

/* 03 · Capabilities -------------------------------------------------------- */

function Capabilities() {
  return (
    <Section id={AI_CAPABILITIES.id}>
      <SectionHeading
        index={AI_CAPABILITIES.index}
        eyebrow={AI_CAPABILITIES.eyebrow}
        headline={AI_CAPABILITIES.headline}
      />
      <div className="mt-14 grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="relative">
          <div
            aria-hidden
            className="absolute -inset-4 rounded-[32px] bg-[#5a23fc]/15 blur-3xl"
          />
          <div className="relative">
            <OperationsWorkspace />
          </div>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {AI_CAPABILITIES.items.map((item) => {
            const Icon = CAPABILITY_ICONS[item.icon];
            return (
              <li
                key={item.title}
                className="relative overflow-hidden rounded-2xl border border-[#9a88fc]/15 bg-[#15131f] p-5"
              >
                <span className="da-icon-tile flex size-10 items-center justify-center rounded-xl">
                  <Icon className="size-[18px]" aria-hidden />
                </span>
                <h3 className="da-display mt-4 text-base font-semibold tracking-tight text-white sm:text-lg">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#aaa4c4]">
                  {item.body}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-6 text-xs text-white/40">{AI_CAPABILITIES.disclaimer}</p>
    </Section>
  );
}

/* 04 · Business functions -------------------------------------------------- */

function Functions() {
  return (
    <Section id={AI_FUNCTIONS.id}>
      <SectionHeading
        index={AI_FUNCTIONS.index}
        eyebrow={AI_FUNCTIONS.eyebrow}
        headline={AI_FUNCTIONS.headline}
        lead={AI_FUNCTIONS.lead}
      />
      <div className="mt-12">
        <FunctionExplorer />
      </div>
    </Section>
  );
}

/* 05 · Methodology --------------------------------------------------------- */

function Methodology() {
  return (
    <Section id={AI_METHOD.id}>
      <div className="da-panel-violet relative overflow-hidden rounded-[28px] p-6 sm:p-10 lg:p-12">
        <BorderBeam
          duration={14}
          size={180}
          colorFrom="#9a88fc"
          colorTo="#c3b6fe"
          borderWidth={1}
        />
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <Eyebrow index={AI_METHOD.index}>{AI_METHOD.eyebrow}</Eyebrow>
            <p className="da-display mt-5 text-lg font-medium text-[#c3b6fe] sm:text-xl">
              {AI_METHOD.name}
            </p>
            <h2 className="da-display da-gradient-text-soft mt-2 text-[2rem] leading-[1.06] font-semibold text-balance sm:text-5xl">
              {AI_METHOD.headline}
            </h2>
          </div>
          <p className="text-[15px] leading-relaxed text-[#aaa4c4] sm:text-base">
            {AI_METHOD.lead}
          </p>
        </div>
        <ol className="relative mt-12 grid gap-3 md:grid-cols-5">
          <span
            aria-hidden
            className="absolute top-5 right-[10%] left-[10%] hidden h-px bg-gradient-to-r from-[#5a23fc]/0 via-[#9a88fc]/50 to-[#5a23fc]/0 md:block"
          />
          {AI_METHOD.steps.map((step) => (
            <li
              key={step.name}
              className="relative rounded-2xl border border-[#9a88fc]/15 bg-[#14111d] p-5 md:bg-transparent md:p-0 md:pt-0 md:border-0"
            >
              <span className="da-mono relative z-[1] flex size-10 items-center justify-center rounded-full border border-[#9a88fc]/40 bg-[#1b1630] text-xs text-[#d9d0ff] shadow-[0_0_24px_-6px_rgba(154,136,252,0.8)]">
                {step.index}
              </span>
              <h3 className="da-display mt-4 text-lg font-semibold tracking-tight text-white">
                {step.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#aaa4c4] md:pr-3">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/* 06 · Custom versus generic ----------------------------------------------- */

function Compare() {
  const [generic, custom] = AI_COMPARE.columns;
  return (
    <Section id={AI_COMPARE.id}>
      <SectionHeading
        index={AI_COMPARE.index}
        eyebrow={AI_COMPARE.eyebrow}
        headline={AI_COMPARE.headline}
      />
      <div className="mt-14 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="da-panel overflow-hidden rounded-2xl">
          <table className="w-full text-left text-sm sm:text-[15px]">
            <caption className="sr-only">
              Generic AI tools compared with custom engineering by Divine
              Acquisition
            </caption>
            <thead>
              <tr className="border-b border-[#9a88fc]/15">
                <th scope="col" className="px-4 py-4 sm:px-6">
                  <span className="sr-only">Aspect</span>
                </th>
                <th
                  scope="col"
                  className="da-mono px-3 py-4 text-[10px] font-normal tracking-[0.16em] text-white/45 uppercase sm:px-4"
                >
                  {generic}
                </th>
                <th
                  scope="col"
                  className="da-mono bg-[#5a23fc]/10 px-3 py-4 text-[10px] font-normal tracking-[0.16em] text-[#d9d0ff] uppercase sm:px-4"
                >
                  {custom}
                </th>
              </tr>
            </thead>
            <tbody>
              {AI_COMPARE.rows.map((row) => (
                <tr
                  key={row.label}
                  className="border-b border-[#9a88fc]/10 last:border-b-0"
                >
                  <th
                    scope="row"
                    className="px-4 py-4 font-medium text-white/85 sm:px-6"
                  >
                    {row.label}
                  </th>
                  <td className="px-3 py-4 text-white/45 sm:px-4">
                    <span className="inline-flex items-center gap-2">
                      <Minus
                        className="hidden size-3.5 shrink-0 text-white/30 sm:block"
                        aria-hidden
                      />
                      {row.generic}
                    </span>
                  </td>
                  <td className="bg-[#5a23fc]/10 px-3 py-4 text-white sm:px-4">
                    <span className="inline-flex items-center gap-2">
                      <Check
                        className="hidden size-3.5 shrink-0 text-[#c3b6fe] sm:block"
                        aria-hidden
                      />
                      {row.custom}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-5">
          <div className="da-panel-violet rounded-2xl p-6 sm:p-8">
            <p className="da-display text-xl leading-snug font-semibold text-white sm:text-2xl">
              {AI_COMPARE.build.headline}
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-[#aaa4c4]">
              {AI_COMPARE.build.body}
            </p>
          </div>
          <p className="border-l border-[#9a88fc]/40 pl-5 text-sm leading-relaxed text-white/60">
            {AI_COMPARE.note}
          </p>
        </div>
      </div>
    </Section>
  );
}

/* 07 · Concepts ------------------------------------------------------------ */

function Concepts() {
  return (
    <Section id={AI_CONCEPTS.id}>
      <SectionHeading
        index={AI_CONCEPTS.index}
        eyebrow={AI_CONCEPTS.eyebrow}
        headline={AI_CONCEPTS.headline}
      />
      <div className="mt-12">
        <ConceptExplorer />
      </div>
      <p className="mt-6 text-xs text-white/40">{AI_CONCEPTS.disclaimer}</p>
    </Section>
  );
}

/* 08 · Investment ---------------------------------------------------------- */

function Investment() {
  return (
    <Section id={AI_INVESTMENT.id}>
      <SectionHeading
        index={AI_INVESTMENT.index}
        eyebrow={AI_INVESTMENT.eyebrow}
        headline={AI_INVESTMENT.headline}
        lead={AI_INVESTMENT.lead}
        align="center"
      />
      <ul className="mt-14 grid gap-4 md:grid-cols-3">
        {AI_INVESTMENT.tiers.map((tier) => {
          const featured = "featured" in tier && tier.featured;
          return (
            <li
              key={tier.name}
              className={cn(
                "relative flex flex-col overflow-hidden rounded-[24px] p-6 sm:p-8",
                featured
                  ? "da-panel-violet"
                  : "border border-[#9a88fc]/15 bg-[#15131f]",
              )}
            >
              {featured ? (
                <BorderBeam
                  duration={10}
                  size={140}
                  colorFrom="#9a88fc"
                  colorTo="#c3b6fe"
                  borderWidth={1}
                />
              ) : null}
              <p className="da-mono text-[11px] tracking-[0.18em] text-[#c3b6fe]/80 uppercase">
                {tier.name}
              </p>
              <p className="da-display da-gradient-text mt-4 text-[2rem] leading-none font-semibold sm:text-[2.4rem]">
                {tier.range}
              </p>
              <p className="mt-5 flex-1 text-[15px] leading-relaxed text-[#aaa4c4]">
                {tier.body}
              </p>
            </li>
          );
        })}
      </ul>
      <div className="mt-10 flex flex-col items-center gap-5 text-center">
        <p className="text-sm text-white/60">{AI_INVESTMENT.milestones}</p>
        <ButtonLink href={APPLY_ANCHOR}>{AI_INVESTMENT.cta}</ButtonLink>
      </div>
    </Section>
  );
}

/* 09 · The application ----------------------------------------------------- */

const NEXT_STEPS = [
  {
    title: "Project application",
    body: "The problem, the scope and the investment you anticipate.",
  },
  {
    title: "Consultation call",
    body: "We review your business and requirements before we speak.",
  },
  {
    title: "Technical discovery",
    body: "Feasibility, value and scope, mapped against your systems.",
  },
  {
    title: "Proposal & agreement",
    body: "Architecture, price and milestones, in writing.",
  },
  {
    title: "Development begins",
    body: "Built, tested and deployed through the framework.",
  },
];

function Apply({ calendarUrl }: { calendarUrl: string | null }) {
  return (
    <section id={AI_APPLY.id} className="relative scroll-mt-24 py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(45%_55%_at_50%_0%,rgba(90,35,252,0.28)_0%,rgba(90,35,252,0.06)_50%,transparent_80%)]" />
      </div>
      <div className={`${shell} relative`}>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <SectionHeading
              index={AI_APPLY.index}
              eyebrow={AI_APPLY.eyebrow}
              headline={AI_APPLY.headline}
              lead={AI_APPLY.lead}
            />
            <ol className="mt-10 space-y-0">
              {NEXT_STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="relative flex gap-4 pb-6 last:pb-0"
                >
                  {index < NEXT_STEPS.length - 1 ? (
                    <span
                      aria-hidden
                      className="absolute top-8 bottom-0 left-[15px] w-px bg-[#9a88fc]/20"
                    />
                  ) : null}
                  <span className="da-mono flex size-8 shrink-0 items-center justify-center rounded-full border border-[#9a88fc]/35 bg-[#16131f] text-[11px] text-[#c3b6fe]">
                    0{index + 1}
                  </span>
                  <div>
                    <p className="text-[15px] font-medium text-white">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-white/50">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <AiProjectApplication calendarUrl={calendarUrl} />
        </div>
      </div>
    </section>
  );
}

/* 10 · FAQ ----------------------------------------------------------------- */

function Faq() {
  return (
    <Section id={AI_FAQ.id}>
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div>
          <SectionHeading
            index={AI_FAQ.index}
            eyebrow={AI_FAQ.eyebrow}
            headline={AI_FAQ.headline}
          />
          <p className="mt-6 text-[15px] leading-relaxed text-[#aaa4c4]">
            Something else on your mind? Write to{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-[#c3b6fe] underline underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
        <FaqList />
      </div>
    </Section>
  );
}

/* 11 · Close and footer ---------------------------------------------------- */

function FinalCta() {
  return (
    <section className="relative overflow-hidden pt-16 pb-28 sm:pb-36">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="da-grid absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-[620px] bg-[radial-gradient(46%_60%_at_50%_100%,rgba(90,35,252,0.6)_0%,rgba(90,35,252,0.12)_45%,transparent_75%)]" />
        <div className="absolute top-0 left-1/2 h-px w-[60%] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#b59aff]/60 to-transparent" />
      </div>
      <BlurFade
        inView
        inViewMargin="-80px"
        offset={14}
        blur="4px"
        duration={0.6}
        className={`${shell} relative`}
      >
        <div className="mx-auto flex max-w-3xl flex-col items-center pt-16 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/site/brand/da-crest.png"
            alt=""
            width={382}
            height={512}
            className="h-16 w-auto opacity-90 drop-shadow-[0_0_24px_rgba(154,136,252,0.6)]"
          />
          <Eyebrow className="mt-8 justify-center">{AI_FINAL.eyebrow}</Eyebrow>
          <h2 className="da-display da-gradient-text mt-5 text-[2.5rem] leading-[1.04] font-semibold text-balance sm:text-6xl">
            {AI_FINAL.headline}
          </h2>
          <p className="mt-7 text-[15px] leading-relaxed text-[#aaa4c4] sm:text-lg">
            {AI_FINAL.body}
          </p>
          <div className="mt-10">
            <ButtonLink href={APPLY_ANCHOR}>{AI_CTA}</ButtonLink>
          </div>
          <p className="da-mono mt-5 text-[11px] tracking-[0.16em] text-white/50 uppercase">
            {AI_FINAL.note}
          </p>
        </div>
      </BlurFade>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative border-t border-[#9a88fc]/15 bg-[#09080e]">
      <div
        className={`${shell} flex flex-col gap-8 py-14 sm:flex-row sm:items-end sm:justify-between`}
      >
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/site/brand/da-wordmark.png"
            alt="Divine Acquisition"
            width={900}
            height={138}
            className="h-7 w-auto"
          />
          <p className="da-mono mt-5 text-[11px] tracking-[0.16em] text-white/45 uppercase">
            {AI_FINAL.tagline}
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/55">
          <li>
            <a
              href={PRIVACY_URL}
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </a>
          </li>
          <li>
            <a href={TERMS_URL} className="transition-colors hover:text-white">
              Terms of Service
            </a>
          </li>
          <li>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="transition-colors hover:text-white"
            >
              {CONTACT_EMAIL}
            </a>
          </li>
        </ul>
      </div>
      <div
        className={`${shell} border-t border-[#9a88fc]/15 py-6 text-xs text-white/35`}
      >
        <p>
          © {new Date().getFullYear()} {SITE.legalName} All rights reserved.
          Interfaces shown on this page are illustrations on synthetic data.
        </p>
      </div>
    </footer>
  );
}

/** The whole page. `homeHref` is where the logo goes on the host it is served from. */
export function AiEngineeringView({
  calendarUrl,
  videoUrl,
  homeHref,
  canonical,
}: {
  calendarUrl: string | null;
  videoUrl: string | null;
  homeHref: string;
  canonical: string;
}) {
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: AI_HERO.eyebrow,
    serviceType: "Custom AI application development and implementation",
    description: AI_META.description,
    url: canonical,
    provider: {
      "@type": "Organization",
      name: SITE.legalName,
      url: `${SITE.origin}/`,
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: 3000,
      highPrice: 10000,
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(service) }}
      />
      <AiNav homeHref={homeHref} />
      <main>
        <Hero videoUrl={videoUrl} />
        <Problem />
        <Capabilities />
        <Functions />
        <Methodology />
        <Compare />
        <Concepts />
        <Investment />
        <Apply calendarUrl={calendarUrl} />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
