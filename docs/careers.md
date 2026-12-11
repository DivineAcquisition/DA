# Careers site

The careers site (`hiring.divineacquisition.io`, and `/hiring` on the app host) presents Divine Acquisition as a custom AI engineering and implementation firm. It recruits for three positions and says plainly what each one's status is.

## Where things live

| What | Where |
| --- | --- |
| Positions: mission, responsibilities, competencies, questions, status, compensation, engagement | `lib/careers/positions.ts` |
| Homepage copy, FAQ, standards | `lib/careers/content.ts` |
| Organizational architecture (the interactive diagram's data) | `lib/careers/architecture.ts` |
| Images and their licences | `lib/careers/imagery.ts`, shown at `/hiring/credits` |
| Retired roles (old slugs that still resolve) | `lib/careers/legacy.ts` |
| Form validation (shared by browser and server) | `lib/careers/submission.ts` |
| Server action | `submitCareerApplicationAction` in `lib/careers/actions.ts` |
| Notifications | `lib/careers/notify.ts` |
| JobPosting structured data | `lib/careers/jobposting.ts` |
| Talent desk (admin) | `app/workspace/(staff)/talent`, `lib/careers/desk.ts`, `lib/careers/deskActions.ts` |
| Stages | `lib/careers/pipeline.ts`, enforced by `supabase/migrations/20261211145918_careers_talent_pipeline.sql` |

## Recruitment status

Each position has one status:

| Status | Listed | Takes | Shown as | JobPosting data |
| --- | --- | --- | --- | --- |
| `draft` | No | Nothing | — | No |
| `talent_network` | Yes | Expressions of interest | Talent Network | No |
| `open` | Yes | Applications | Hiring (green, live) | Yes |
| `paused` | Yes (not indexed) | Nothing | Paused | No |
| `closed` | Yes (not indexed) | Nothing | Closed | No |

All three positions start as `talent_network`. To change one, edit `status` in `positions.ts`, or set `CAREERS_POSITION_STATUS` on the deployment (for example `applied-ai-engineer=open`) and redeploy. A position can only be `open` when it also has a good-faith pay range (`compensation: { kind: 'range', ... }`) and a `postedOn` date in code; an override that would open a position without them is ignored. Nothing about pay, benefits or employment type is shown unless it is written into the position.

The server decides whether a submission is an application or an expression of interest from the position's status at the moment it arrives, never from the form.

## Submissions

The form asks for name, email, location, time zone, a profile link, a GitHub or portfolio link (engineering roles), an optional resume (PDF or Word, 8 MB, checked by its bytes), and four role-specific questions. It goes to `public.submit_career_application`, which validates everything again, stores the answers with the prompts as they were asked, de-duplicates on position and email (a second submission updates the first without resetting its review), limits bursts, and raises an owner alert. Resumes go to the private `careers-resumes` bucket with the service key and are opened from the desk through five-minute signed links.

After a submission is stored, the candidate gets a confirmation email (once, not on corrections) and the alerts inbox and every active DA Admin get an email and an in-app notification linking to the record. Outside production, mail only reaches `EMAIL_ALLOWLIST`.

## Talent desk

`/workspace/talent`, DA Admin only (managers are blocked). It lists every submission on the talent track: the three positions and the roles the site used to advertise, so historical applications stay visible. On a record a reviewer can:

- move it through the stages (Received, Initial conversation, Experience review, Role-specific evaluation, Final discussion, Offer, Engaged, Held in Talent Network, Declined, Withdrawn); declining needs a note;
- score the position's criteria from 1 to 4, suggest advance, hold or decline, and add notes;
- draft an AI summary of what the candidate wrote (needs `ANTHROPIC_API_KEY`). It summarises and suggests questions; it does not score, rank or decide, and it is labelled as AI-drafted.

Every stage change and note is append-only and audited. No stage change emails the candidate or creates an account.

## Sales Operator program

`/hiring/sdr-placement` and `setter` are the Sales Operator placement program. They still submit to `submit_role_application` and appear on the Applicants desk, where advancing opens an operator file. The homepage lists it as a fourth row on the roles board (`SDR_PROGRAM` in `lib/careers/legacy.ts`), with its published base and commission in the Pay column, and the page is indexed. Only those two slugs can create an operator: the `role_application_advance` trigger now checks `app.is_sales_operator_role`, so an engineering candidate marked Engaged never becomes an operator.

## Deploying

1. `supabase/migrations/20261211145918_careers_talent_pipeline.sql` is applied to the hosted project (version 20261211145918). It adds columns with safe defaults, backfills `stage` from `status`, and creates the bucket where a storage schema exists.
2. Set `ANTHROPIC_API_KEY` if you want AI summaries on the desk (optional).
3. Check `/hiring`, each role page and `/workspace/talent` on the preview deployment.

## Images

Every artwork is public domain. The museum works are from the Smithsonian Open Access release (Cooper Hewitt, Smithsonian Design Museum), designated CC0, and were downloaded from the Smithsonian Open Access dataset, cropped, converted to light line work on a transparent ground and saved as WebP. The bust of Marcus Aurelius is shared with the company website. Full credits, accession numbers and museum records are in `lib/careers/imagery.ts` and on `/hiring/credits`. The social image `public/careers/og.png` is composed from the Athena drawing and the site's own type.
