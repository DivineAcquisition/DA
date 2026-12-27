# acq.divineacquisition.io: page register

What lives on the acq host, what each page was built for, and where it is now.
Keep this file current when a page is added, moved or retired.

The host is served from `app/acq/*`. The proxy (`proxy.ts`, the `ACQ_HOSTS`
surface) rewrites a bare path such as `/roofing` to `/acq/roofing`, and answers
404 for any path not on its allow list. A new top-level path needs an entry
there.

## The homepage: discovery call landing (December 2026)

| | |
|---|---|
| URL | `acq.divineacquisition.io/` |
| Files | `app/acq/page.tsx`, components in `app/acq/components/landing/`, calendar in `app/acq/components/AssessmentCalendar.tsx` |
| Copy | `lib/acq/landing-content.ts` |
| Design | The company site (`app/site/site.css`): Inter Display, dark violet |
| VSL | Wistia media `v1bn87i8fd` behind the thumbnail `public/acq/vsl-ask-before-you-buy-ai.webp` (give a new thumbnail a new filename, the old one is cached). Wistia loads on the first press. Swap the video with `NEXT_PUBLIC_ACQ_VSL_WISTIA_ID` (media id), then redeploy. The older `NEXT_PUBLIC_ACQ_VSL_YOUTUBE_ID` and `ACQ_VSL_EMBED_URL` are no longer read. Source of the film: `video/vsl` |
| Sections | Headline with the VSL directly below it, how it works (the opportunity demonstration), capabilities (four tabs, each with a demonstration), Opportunity Calculator, approach and founder, FAQ, close with the live calendar at `#schedule` |
| Calculator | `lib/acq/opportunity.ts`. Gross profit before implementation and operating costs, so it is not called an ROI calculator. Nothing a visitor enters is stored or sent |
| Demonstrations | Synthetic data, labelled "Illustrative example". Each plays once in view and can be replayed; reduced motion shows the finished state |
| Booking | HighLevel calendar `DA \| Acquisition Assessment (30 min)` (`hfI5zqJTXRxrq3hGnnDg`), embedded from `https://link.msgsndr.divineacquisition.io/widget/bookings/da-acquisition-assessment`, with a direct link underneath. The page calls it a discovery call; the name inside the widget is set in HighLevel. Override only with `ACQ_ASSESSMENT_CALENDAR_URL` (`lib/acq/assessment-calendar.ts`); `SITE_DIAGNOSTIC_CALENDAR_URL` and `SITE_AI_PROJECT_CALENDAR_URL` do not affect it |
| Attribution | `da_attr` first-party cookie shared across `*.divineacquisition.io` (`lib/attribution/`): first touch, last touch, ordered deduplicated YouTube video journey. The calendar iframe and fallback link carry the UTMs |

## The free plan: Build, Buy or Skip (December 2026)

| | |
|---|---|
| URL | `acq.divineacquisition.io/plan`. `/plan?industry=roofing` opens with that industry picked (ids in `PLAN_INDUSTRIES`) |
| Files | `app/acq/plan/` (form, result page), `app/api/acq/plan/route.ts`. Questions, words, math and rules: `lib/acq/plan.ts`. Email: `lib/acq/plan-email.ts` |
| Questions | Industry sets the words and the usual way of selling. How customers buy (estimate, proposal, sales call, consultation, inquiry, or online and walk-in) sets every question after it |
| Add an industry | One entry in `PLAN_INDUSTRIES`, one icon in `plan-form.tsx`. The tests cover every industry with every way of selling |
| Dollar figure | Low end of each answer, and 1 in 20 of the ones that said no comes back. Hidden when an answer is missing or too small |
| Build | Only at $50,000 a year potential, or $25,000 when their tools don't share information. Every plan has one thing to skip |
| Result | `/plan/result?…` carries the answers as short codes, never a name or email. Noindex, with the discovery call calendar |
| Where leads go | `recordPlanRequest` (`lib/site/inquiry.ts`): pipeline in Manual Review (stored as `sales_review`, first answer names the form), HighLevel tags `source - build buy skip plan` and `industry - …`, a team alert, and the plan emailed to the person. No text message consent is collected |

## The former homepage: Custom AI Engineering (December 2026)

Replaced on `acq.divineacquisition.io/` by the discovery call landing. Still served at `divineacquisition.io/ai-engineering`.

| | |
|---|---|
| URL | `acq.divineacquisition.io/` and `divineacquisition.io/ai-engineering` |
| Files | `app/acq/page.tsx`, `app/site/ai-engineering/page.tsx`, shared view in `app/site/components/ai-engineering/` |
| Copy | `lib/site/ai-engineering.ts` |
| Design | The company site (`app/site/site.css`): Inter Display, Geist Mono, dark violet |
| Offer | Custom AI engineering & implementation for established businesses. No prices on the page: every project is individually scoped and the investment is set in the written proposal |
| Primary CTA | Discuss Your AI Project (scrolls to the application at `#apply`) |
| Form | Two-step project application, `POST /api/site/ai-project`, parsed by `parseAiProjectRequest` (`lib/site/forms.ts`) |
| Where leads go | Pipeline (`site_capture_inquiry`, kind `ai_project`), GoHighLevel contact with tags `source - ai project consultation` and `project - ai inquiry` (plus `project - below minimum` when the applicant's stated budget is under $3,000), and a team alert email |
| Booking | After a bookable application the calendar shows inline. `SITE_AI_PROJECT_CALENDAR_URL`, else the diagnostic calendar. An applicant whose stated budget is under $3,000 is recorded but not offered the calendar |
| Presentation | Set `AI_ENGINEERING_VSL_URL` to an embeddable player URL. Until then the frame shows the chapters and says the recording is coming |
| Sections | Hero and presentation, the opportunity, engineering capabilities, business functions (interactive), Applied Intelligence Framework™, custom vs generic, project concepts (interactive, synthetic data), how we engage (three engagement types, no prices), application, FAQ, close |

Every interface on the page runs on synthetic data and is labelled as an
illustration. Nothing on it is a client result.

## The former homepage: Founding Install (coaches offer)

Moved, not removed. It now answers at **`acq.divineacquisition.io/coaching`**.

| | |
|---|---|
| File | `app/acq/coaching/page.tsx` (was `app/acq/page.tsx`) |
| Copy | `lib/acq/copy.ts` |
| Audience | Coaches, consultants and course teams spending $5K+/month on ads |
| Banner | "FOR COACHES, CONSULTANTS & COURSE TEAMS SPENDING $5K+/MO ON ADS" |
| Headline | "We'll Install The System That Raises Your Show Rate And Sales From The Same Ad Spend. Done For You, Live In 14 Days (Or You Get 75% Back)" |
| Subheadline | "We rebuild the part between the click and the call: intake, scoring, follow-up, and call prep. Your team carries more leads without another hire." |
| Qualifier | "You need to be spending at least $5K/month on ads." |
| CTA | "See if you qualify", which scrolls to the booking calendar (`#calendar`) |
| Booking | iClosed event (`ACQ_ICLOSED_EVENT_URL`), with ad tracking and the `_fbp`/`_fbc` cookies passed through |
| Sections | Nav, hero with Wistia video, offer, leak, steps, fit, questions, booking, footer with the Facebook disclaimer |
| Tracking | Meta Pixel from `app/acq/layout.tsx` (still loads on every acq page) |
| Metadata | Title "Founding Install \| Divine Acquisition", canonical now `/coaching` |

Email footers that offer "Book a free audit" (`lib/email/layout.ts`,
`auditUrl`) now link to `/coaching`, so they still reach this offer.

To make it the homepage again: move `app/acq/coaching/page.tsx` back to
`app/acq/page.tsx`, change its `../components/` imports to `./components/`,
remove its metadata block, and move the AI engineering page to another path.

## Every other page on the host (unchanged)

| Path | File | What it is |
|---|---|---|
| `/coaching` | `app/acq/coaching/page.tsx` | Founding Install, the coaches offer (above) |
| `/book` | `app/acq/book/page.tsx` | "Free Sales Audit": the iClosed booking calendar for the coaching offer |
| `/precall` | `app/acq/precall/page.tsx` | "Your audit is confirmed": pre-call briefing with its Wistia video |
| `/schedule/[token]` | `app/acq/schedule/[token]/page.tsx` | "Book your audit": pick a date and time from an application token |
| `/thank-you` | `app/acq/thank-you/page.tsx` | "Application received": older submits land here; a token continues to scheduling |
| `/ai` | `app/acq/ai/page.tsx` | AI Front Office (`lib/acq/front-office-content.ts`): AI receptionist, speed-to-lead, quote follow-up for local service businesses. Ads page, noindex |
| `/ai/not-yet` | `app/acq/ai/not-yet/page.tsx` | AI Front Office: not a fit yet |
| `/leak` | `app/acq/leak/page.tsx` | Free AI Revenue Leak Audit (`lib/acq/revenue-leak-content.ts`): "You don't have a lead problem. You have a gap problem." Noindex while `REVENUE_LEAK_NOINDEX` |
| `/leak/not-yet` | `app/acq/leak/not-yet/page.tsx` | Revenue Leak: not a fit yet. Noindex |
| `/roofing` | `app/acq/roofing/page.tsx` | Roofing revenue opportunity assessment (`lib/acq/roofing-page.ts`), with the Wistia VSL from `video/roofing`. Ads page, noindex |
| `/roofing/apply` | `app/acq/roofing/apply/page.tsx` | Roofing qualification form: six questions, then contact details. Questions, copy and who gets to book are in `lib/acq/roofing-form.ts` |
| `/roofing/not-yet` | `app/acq/roofing/not-yet/page.tsx` | Roofing: not a fit yet |
| `/practices` | `app/acq/practices/page.tsx` | "We'll Run Your Meta Ads" for practices (`PRACTICES` in `lib/acq/copy.ts`) |
| `/operations` | `app/acq/operations/page.tsx` | Sales Operations Review (`lib/acq/sales-review.ts`): "Revenue doesn't only leak at the point of sale." Form posts to `/api/acq/sales-review` |
| `/privacy` | `app/acq/privacy/page.tsx` | Privacy policy (also the company site's privacy link) |
| `/terms` | `app/acq/terms/page.tsx` | Terms |
| `/disclaimer` | `app/acq/disclaimer/page.tsx` | Disclaimer |

APIs the acq pages post to: `/api/acq/*` (applications, sales review),
`/api/submit-lead`, `/api/meta/capi`, `/api/meta/acq-capi`, and now
`/api/site/ai-project`.
