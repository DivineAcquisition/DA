# AI Solution Discovery (`/AI-Engineer`)

Application for the AI Solution Discovery offer on the company site
(`www.divineacquisition.io/AI-Engineer`). `/ai-engineer` and any other casing
rewrite to the same page. The booking step is `/AI-Engineer/book`.

This is separate from `/ai-engineering`, the longer Custom AI Engineering
marketing page and its project-consultation form.

The form is one page: Contact, Business, and Project fit. Option strings match
the GoHighLevel custom fields already on the location. Nothing on the page
states a price, a delivery date, or a result.

## Where a submission goes

Each write is independent. If one fails, the others still run, the failure is
logged (`[ai-discovery:ghl]`, `[ai-discovery:supabase]`, `[ai-discovery:sheets]`),
and the visitor is still sent to the booking page.

| Tracker | What is stored |
|---|---|
| GoHighLevel | Contact upsert (standard fields, custom field ids, source `AI-Engineer application`, tags `ai-discovery-applicant` and `ai-lead-hot` / `ai-lead-warm` / `ai-lead-cold`). Opportunity `<Name> \| AI Discovery` with monetary value 0 when the pipeline env vars are set. |
| Supabase `da_leads` | Existing table only. There is no `gtm.opportunities` or `gtm.responses` table in this repo, and no new schema. Score and tier live on `payload.aiDiscovery` and in `notes`. `readiness_score` is left alone; that column is the coaches qualification score. Skipped when `SUPABASE_SERVICE_ROLE_KEY` is unset. |
| Google Sheet | Appended row on tab `Leads` (`values.append`, `USER_ENTERED`). `Booked Call` is left blank. |

The sheet must be shared with the service account email as **Editor**. A key
alone cannot append.

## Lead score

Documented in `lib/site/ai-discovery.ts` (`SCORE_WEIGHTS`). Out of 100:

| Factor | Points |
|---|---|
| Budget | $10k+ 40, $5k–$10k 30, $3k–$5k 18, Not sure yet 12, Under $3k 6 |
| Timeline | ASAP 25, 1–3 months 20, 3+ months 8, Just researching 4 |
| Role | Owner/Founder 15, Executive 10, Manager 6, Other 3 |
| Decision | Just me 10, Me plus a partner or team 6, Someone else decides 2 |
| Problem awareness | Something feels off 1, Problem unclear cause 3, Cause known no fix 5, Exploring AI solutions 6, Clear build idea 9, Project fully defined 10 |

Hot is 75–100, Warm is 45–74, Cold is 0–44.

## Env vars (Vercel)

Server only. Do not prefix these with `NEXT_PUBLIC_`.

- `GHL_PIT_TOKEN` (or `GHL_PRIVATE_INTEGRATION_TOKEN` / `GHL_PIT_KEY`)
- `GHL_LOCATION_ID` — `pNbNaLXpftikGN2jOFKG`
- `AI_DISCOVERY_PIPELINE_ID` and `AI_DISCOVERY_STAGE_ID` — required for the opportunity. Without them the contact is still written and the skip is logged.
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` — PEM, with newlines as `\n` if the host stores it on one line
- `GOOGLE_SHEETS_LEAD_TRACKER_ID` — optional, defaults to `1yf9agKZF7QeszKU7lx1HTK2Gibj0pfNfrXSIQrost6E`
- `SUPABASE_SERVICE_ROLE_KEY` — already used by the app; required for the `da_leads` row

`GHL_AI_DISCOVERY_MOCK=1` skips the live GHL call. Do not set it in Vercel.
