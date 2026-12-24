# Moving the backend to Convex: handoff

For the Claude session, or person, doing the build. Written 24 December 2026.

**Status: planned. Nothing has been built.** There is no `convex/` folder and
Supabase runs everything. Read this page, then [inventory.md](inventory.md).

## Goal

Malik wants the whole backend on Convex instead of Supabase, because Divine
Acquisition will run AI agents and many AI systems and wants a backend built for
them. The end state is no Supabase. The route is gradual: Convex starts beside
Supabase, new AI work is built there first, then each product moves across.

## Ask Malik before starting

| Question | Why it matters | Suggested answer |
|---|---|---|
| Is the GitHub repo private yet? | It was public on 24 December 2026. Agent prompts and business logic should not go in while it is | Make it private first |
| Which agent is built first? | Sets phase 1 | Estimate follow-up, below. Suggested, not confirmed |
| Where do its estimates come from, and whose are they? | Sets the first integration | HighLevel, which the code already talks to |
| Which products are in use: admin, hiring, training, client reports, call reviews, sales reports? | Anything unused is not rebuilt | |
| Which Convex team and project? | Each needs its own keys | One project with production, preview and dev deployments |

## What exists today

One Next.js app on one Vercel project serves about a dozen hosts. `proxy.ts` lists
them. One Supabase project, DivineACQ, sits behind all of them.

| | Exact count |
|---|---|
| Tables in `public` | 281, of which 117 hold rows |
| Rows | About 14,500. Nearly half are sales reporting |
| Functions in `public` and `app` | 984 |
| Row security policies | 312 |
| Triggers | 152 |
| Foreign keys, check constraints, unique indexes | 624, 580, 158 |
| Views, enums | 17, 43 |
| Sign-in accounts | A handful |
| Stored files | 2, in private buckets `academy-documents` and `careers-resumes` |
| Vault secrets | 2 |
| Files in the app that use Supabase | 167 |

So the data is small and the logic is large. Copying rows takes minutes. The work
is rewriting rules that live in SQL, and proving they still hold.

**Scheduled in the database** (`pg_cron`): `ghl-minute-sweep`, `sales-eod-sweep`
and `vistrial-ingest-backlog` every minute; `vistrial-cross-client-rollup` every 10;
`placement-launch-sweep`, `placement-wizard-sweep`, `sales-ghl-due`,
`sales-report-sweep`, `va-accountability-sweep` and `va-portal-sweep` every 15;
`ghl-request-log-retention` daily; `vistrial-weekly-snapshots` on Mondays.

**Scheduled in Vercel**: the 11 `/api/cron/*` routes in `vercel.json`.

**Outside services**: HighLevel, Stripe, DocuSeal, Resend, Airtable, Google Drive,
Meta Conversions API, Anthropic. Anthropic is already used in
`lib/careers/summary-ai.ts`, `lib/sales-reports/biweekly-ai.ts` and
`lib/academy/ai.ts`.

**Rules that must survive**: `supabase/README.md` lists the important ones, such as
locked baselines, append-only records with corrections as new versions, and reports
frozen as sent. Treat that table as acceptance criteria.

## How Supabase pieces map to Convex

| Supabase | Convex |
|---|---|
| Table, enum, check | `defineTable` with validators. Range and cross-field checks go in the mutation |
| Foreign key | `v.id('table')`. Convex does not enforce or cascade it |
| Unique index | Not enforced by Convex. Look the value up by index inside the same mutation, which is a transaction, then insert |
| Row security policy | A check at the top of every public function. Nothing protects a table by itself |
| `security definer` function | `internalMutation` or `internalQuery`, never public |
| Trigger | One shared helper that every write to that table goes through |
| `pg_cron`, Vercel cron | `convex/crons.ts`, or `ctx.scheduler` for one-off work |
| Webhook route, edge function | HTTP action. Keep signature checks and log-then-process |
| View, rollup | A query, or a stored summary updated on write |
| Vault, `pgcrypto` | Environment variables for our own keys. Customer credentials need a designed solution, see risks |
| Storage bucket | Convex file storage, served through a permission check |

## Building agents on Convex

Checked against the Convex docs on 24 December 2026. Recheck versions first.

- [`@convex-dev/agent`](https://docs.convex.dev/agents/overview) 0.7.14: threads,
  messages, tools, memory search. Needs `ai` 7 and `convex` 1.48 or later.
- [Tool approval](https://docs.convex.dev/agents/tool-approval): `needsApproval` on a
  tool pauses the agent until a person decides. Use it for anything that leaves the
  building.
- [`@convex-dev/workflow`](https://docs.convex.dev/agents/workflows) 0.5.1: long jobs
  that resume at the last unfinished step. Each step must be safe to run twice.
- [`@convex-dev/rag`](https://docs.convex.dev/agents/rag) 0.7.10: search over documents.
- [Rate limits](https://docs.convex.dev/agents/rate-limiting) and
  [usage tracking](https://docs.convex.dev/agents/usage-tracking) from the first day.
- `convex-test` 0.0.76 for tests in Vitest, which this repo already uses.
- Models: our own Anthropic key through the AI SDK, or the
  [Convex AI Gateway](https://docs.convex.dev/ai-gateway/overview) on a paid plan.

[Limits](https://docs.convex.dev/production/state/limits) that shape the design: a
query or mutation may scan 32,000 documents and 16 MiB, and gets one second of its
own compute. A document holds 1 MiB. An action runs up to 30 minutes. Read through
indexes, and never load a whole table to count it.

## Phase 0: foundation

1. Install `convex`, create `convex/`, commit `convex/_generated` so `tsc` and CI
   pass without a deployment.
2. Run `npx convex ai-files install` for Convex's own coding rules. It edits
   `AGENTS.md`: keep the existing blocks.
3. Set up deployments. Vercel's build command becomes
   `npx convex deploy --cmd 'npm run build'`, with a production key for Production and a
   preview key for Preview ([guide](https://docs.convex.dev/production/hosting/vercel)).
   Every host shares this Vercel project, so a failed Convex deploy blocks them all.
   Prove it on a preview first.
4. Create the permission helpers before any feature: who is calling, what role, which
   organization. Every public function uses them. Add a test that fails when a public
   function has no check.
5. Add an audit log and an outbox for outside messages, with a unique key per message.

Done when a preview deploys both halves, tests run in CI, and no existing page changed.

## Phase 1: the first agent

Suggested: the estimate follow-up system that the landing page and VSL describe. The
flow is already public on acq.divineacquisition.io, under Capabilities, Conversion:

```
Outstanding estimate → review customer history → customer status
  already purchased → stop
  uncertain         → ask a person
  still interested  → draft a message → sales team approves → send → track the reply
```

Starting tables: `organizations`, `members`, `contacts`, `estimates`, `interactions`,
`followUps`, `outbox`, `suppressions`, `auditLog`. The Agent component stores its own
threads and messages. Every row carries `organizationId`, and every query filters on it.

Requirements:

- Nothing is sent without a person's approval in version 1.
- Before sending, check again: not purchased, not opted out, inside allowed hours, not
  already sent. Texting needs the customer's consent on record.
- Text from customers is data. It must never change what the agent may do, and tools
  must check permissions themselves instead of trusting the model.
- Each decision keeps its reason and the facts it used, readable by the sales team.
- Track results that match the landing page: replies, calls booked, estimates recovered.
  Never show an estimated figure as a real one.
- Build a small set of example estimates with the right answers, and run it on every
  change to a prompt or model.

Done when one real batch of estimates has gone through with a person approving each
message, and the sales team can see what happened and why.

## Phase 2 onward: moving the products

Order: least risky first, money and signatures last.

1. Decide what to drop. Confirm with Malik, export it, then leave it behind.
2. Standalone pieces: site events, landing page forms, booking messages.
3. Training (`app/academy`), then hiring (`app/hiring`, `app/assessment`).
4. Sales reports, end-of-day reports, operator and client workspaces.
5. Client growth records and reports, with the locking rules above.
6. Agreements, invoices, subscriptions and payments.
7. Sign-in, then final export, a waiting period, and closing Supabase.

For each product:

1. List its tables, functions, policies, triggers and jobs. Write its rules as tests.
2. Build it in Convex behind an environment flag.
3. Copy the data. `npx convex import` with JSONL is enough at this size. Import parents
   first, keep the old id in a `legacyId` field, and fill in the new references. Compare
   counts and totals.
4. If both must run for a while, one side owns the writes. Treat the other copy as read
   only. Airbyte can keep a copy in sync, but it is beta and probably unnecessary here.
5. Switch, watch it for a week, then remove the old code. Drop nothing in Supabase until
   Malik agrees and a backup has been restored successfully somewhere else.

## Risks

- **Double sending.** Both systems have minute-by-minute jobs that text and email people.
  Turn the old job off in the same change that turns the new one on.
- **Missing permission checks.** Policies currently protect data even when code forgets.
  In Convex, forgetting exposes it. This is the most serious risk in the project.
- **Two-step sign-in.** Admin accounts use authenticator codes (`lib/auth/mfa.ts`). The
  Convex Auth docs list passwords, passkeys, magic links and OAuth, but not
  authenticator codes. Decide between passkeys and an outside provider before moving
  sign-in. There are few accounts, so
  resetting passwords is fine.
- **Stored client credentials.** The control area has an encrypted credential vault.
  Never copy it into plain Convex documents. Design encryption first, or use a dedicated
  secrets service.
- **Reports.** Convex has no SQL, so ad hoc analysis needs an export.

## Working in this repo

- Follow `AGENTS.md`. Next.js here is newer than most training data, and its docs are in
  `node_modules/next/dist/docs/`.
- Run `npx vitest run`, `npx tsc --noEmit` and `npx next build`. All 876 tests passed on
  24 December 2026. `npx eslint .` already had errors in older files.
- `lib/guard/liveData.test.ts` fails the build on sample data and on imports named
  `demo`, `mock` or `sample` in `app/` and `lib/`.
- Next.js 16.4.3 has known moderate advisories, fixed in 16.5.3. The upgrade is still to
  be done, on its own. `next build` may stop with a `SecurityFatalError` that mentions
  this when run by a coding agent. Running the same command again completes.
- `main` deploys to production at once. Work on a branch with a pull request, and merge
  only when Malik says so.
- Never put keys in chat or in git. Convex keys go in the Claude environment settings and
  in Vercel. Keys do not carry over between Claude accounts.
- Never run a migration or a write against the live Supabase project without Malik's
  approval for that specific change.

## Suggested first message for the new session

> Read `docs/convex/README.md` and `docs/convex/inventory.md`. Ask me the questions in
> "Ask Malik before starting", then do Phase 0 on a branch and open a pull request. Do not
> change anything in Supabase.
