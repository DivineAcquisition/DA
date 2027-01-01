# Corporate website (divineacquisition.io)

The company site lives in `app/site` and is served on the apex and `www`
hosts by `proxy.ts` (paths are rewritten to `/site/*`; anything not in
`SITE_PAGES` answers 404). Positioning: custom AI engineering, implementation
and business value creation.

## Pages

| Path | Source | Indexed |
|---|---|---|
| `/` | `app/site/page.tsx` (6 sections, in `app/site/components/home`) | yes |
| `/capabilities` | `app/site/capabilities/page.tsx` | yes |
| `/applications` | `app/site/applications/page.tsx` | yes |
| `/approach` | `app/site/approach/page.tsx` | yes |
| `/about`, `/philosophy`, `/founder` | `app/site/{about,philosophy,founder}` | yes |
| `/insights` (`?topic=`) | `app/site/insights/page.tsx` | yes |
| `/discuss` | project application, step 1 and 2 | yes |
| `/discuss/book`, `/discuss/received` | after a stored application | no |
| `/robots.txt`, `/sitemap.xml` | `app/site/robots.ts`, `app/site/sitemap.ts` | — |
| `/ai-engineering` | 308 to `/capabilities` (the acq campaign keeps its own page) | — |
| `/sales-operations`, `/diagnostic`, `/ai-engineer`, `/biv/*`, `/discovery` | earlier pages and funnels, kept for existing links | no |

Every page shares one header, footer, call to action and closing invitation:
`lib/site/chrome.ts` holds their copy and links, `site-nav.tsx`,
`site-footer.tsx` and `page-parts.tsx` in `app/site/components` draw them.
`page-parts.tsx` is also the page kit (intro, section, heading, numbered rows,
plate), so a new page starts from `SitePage`. Keep the header at four links:
other pages are reached from the footer or from the page they belong to. The
call to action is "Request a Discovery Call", because `/discuss` is an
application and offers a calendar only afterwards. Form pages use `FormShell`,
`FormIntro` and `FormSteps` instead.

Homepage copy and data live in `lib/site/home.ts`. `HOME_VIDEO.enabled` turns
the founder video in the hero on. Hash links from the previous homepage are
mapped in `OLD_ANCHORS`. Copy for the other pages lives in
`lib/site/corporate.ts` and, for the founder's letter, `lib/site/content.ts`;
visual and demonstration data in `app/site/components/corporate/data.ts`. The
Intelligence Lab is at `/capabilities#lab`, with the system layers and the
intelligence map in the two rows under it. `/applications#<function>` opens on
that function. Artwork: `docs/site-image-manifest.md`.

Rules the copy follows: no prices, ranges, payment terms or financial
qualification questions; no clients, testimonials, results or partnerships;
no named products or other companies of the founder; industry-agnostic.

## Project application

`POST /api/site/project` validates, rate-limits, classifies (internally),
stores through `site_record_project_application`, then in parallel syncs the
CRM contact, alerts the team and confirms to the applicant. Nothing reports
success unless the application was stored. Priority and standard
consultations are offered the calendar; every other classification goes to
personal review.

Environment:

- `SITE_AI_PROJECT_CALENDAR_URL` (optional): booking calendar. Defaults to the
  AI discovery calendar.
- `SITE_IP_HASH_SALT` (optional): salt for the hashed connection id used in
  rate limiting.

## Migrations

1. `supabase/migrations/20261211151057_corporate_project_application.sql`:
   project application columns and RPCs, `site_event`, `site_project_funnel`.
   Applied to production on 2026-12-11.
2. `supabase/migrations/20261211171320_site_insight.sql`: insights table.
   Applied to production on 2026-12-11.

Without (1) every application answers 503 ("not submitted, try again"), by
design. Without (2) the insights page shows its empty state.

## Publishing an insight

Insights are read at request time, so no rebuild is needed. The site links
to `/insights` from its footer and does not list pieces:

```sql
insert into public.site_insight (slug, title, summary, topic, format, url, reading_minutes, published_at, is_published)
values (
  'a-model-is-not-a-system',
  'A model is not a system',
  'Why dependable intelligent infrastructure coordinates context, state, tools and approvals around the model.',
  'systems-intelligence',          -- systems-intelligence | engineering | enterprise | philosophy
  'article',                       -- article | video | note
  'https://…',                     -- where the piece is published (https only)
  8,
  now(),
  true
);
```

Set `is_published = false` to withdraw a piece.

## Measurement

`app/site/components/analytics.ts` sends anonymous, first-party events to
`/api/site/events` (stored in `site_event`). It honours Global Privacy
Control and Do Not Track, sends no personal data and loads no third-party
pixel. Calls to action are tracked by marking an element with `data-cta` and
`data-placement`. `application_completed` fires only after the server confirms
a stored application. Confirmed bookings are counted from booking records in
the `site_project_funnel` view, not from clicks.
