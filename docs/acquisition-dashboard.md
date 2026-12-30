# Acquisition dashboard

One place to watch the whole acquisition funnel: YouTube and other channels in,
landing page, Free AI Assessment, Solution Demo & Scope Review, proposal, and
confirmed revenue out. Built December 2026.

| | |
|---|---|
| URL | `admin.divineacquisition.io/workspace/acquisition` (previews: `<deploy>.vercel.app/workspace/acquisition`) |
| Files | `app/workspace/(staff)/acquisition/`, data in `lib/acq-dashboard/` |
| Access | The admin workspace login and MFA, and on top of that only the emails in `ACQ_DASHBOARD_EMAILS` (default `malik@divineacquisition.io`). Other admins see a closed door |
| Data | Read-only over HighLevel location `pNbNaLXpftikGN2jOFKG` with the existing `GHL_PIT_TOKEN` (`lib/ghl/pit.ts`). The dashboard never writes to HighLevel — no contact, tag, note, opportunity or appointment is touched |
| Caching | Live reads are cached in memory for 5 minutes per date range; YouTube stats for an hour |

## What it reads

- Pipeline `DA | Acquisition Systems` (`2pZzrTEZfLsITn3hr754`) opportunities,
  with the DA Proposal Value, DA Signed Value, DA Net Collected Cash, DA Loss
  Reason and DA Acquisition Problem custom fields matched by name.
- Calendars `Free AI Assessment` (`hfI5zqJTXRxrq3hGnnDg`) and
  `DA | Solution Demo & Scope Review` (`QAyHwjSKuDxPNpJgqRcN`):
  booked / confirmed / showed / no-show / cancelled.
- Contacts created in the range (plus any contact an appointment or opportunity
  references), with the attribution custom fields (DA Video ID, DA Click ID,
  DA Landing URL Clean, DA Original/Latest Attributable Channel, DA Booking
  Channel, DA Self-Reported Source) and `da:*` tags.
- Contact notes of converting contacts, to read back the ordered
  "YouTube videos (in order)" journey the `da_attr` cookie writes on form
  submission (`lib/attribution/journey.ts`).
- Form `DA | Assessment Form` (`0L8SJ4V0PEXSQJLYq1ky`) submission counts.
- YouTube Data API v3 for @MalikSannie (`UC7kVq7eKAN97d5ObhSwq_Hw`) per-video
  views, when `YOUTUBE_API_KEY` is set. Without the key everything else works;
  video rows show raw video ids.

## Counting rules

- New leads: contacts created in the range.
- Assessments / demos booked: bookings made in the range, cancelled and invalid
  excluded. Status pills show the full breakdown including cancelled.
- Show rate: showed vs no-show over assessment slots due inside the range.
- Proposals sent: opportunities at or past the "Proposal sent" stage, or
  carrying a DA Proposal Value, that moved (or were created) in the range.
- Won revenue sums DA Signed Value; cash sums DA Net Collected Cash; pipeline
  value sums DA Proposal Value on open deals. HighLevel's generic
  `monetaryValue` is never read, so an assumed deal value cannot appear.
- Channel: DA Latest Attributable Channel, then the original channel, then the
  booking channel, then video evidence, UTMs, `da:src:*` tags, then
  "Direct / unknown".
- Per-video credit: the DA Video ID field, else the latest video in the
  journey.

## Environment

Everything below is optional; the dashboard reuses the HighLevel and Supabase
configuration the app already has.

| Variable | What it does |
|---|---|
| `ACQ_DASHBOARD_EMAILS` | Who may open the page (comma-separated). Defaults to `malik@divineacquisition.io` |
| `YOUTUBE_API_KEY` | YouTube Data API v3 key for titles and view counts |
| `ACQ_DASHBOARD_PIPELINE_ID`, `ACQ_DASHBOARD_ASSESSMENT_CALENDAR_ID`, `ACQ_DASHBOARD_DEMO_CALENDAR_ID`, `ACQ_DASHBOARD_FORM_ID`, `ACQ_DASHBOARD_YOUTUBE_CHANNEL_ID`, `ACQ_DASHBOARD_LOCATION_ID` | Override a HighLevel/YouTube id without a code change |

Without a `GHL_PIT_TOKEN` (for example a preview deploy without secrets) the
page renders a clearly-bannered "Illustrative example" with made-up figures,
the same convention as the landing page demonstrations, so the layout can be
reviewed. No live data is ever mixed into that view.

Preview deploys carry no Supabase credentials, so the workspace login cannot
run there. For design review, `/acq-dashboard-preview` renders the dashboard
with the illustrative dataset only — it never calls HighLevel or YouTube and
is a 404 everywhere except preview deploys and local dev.

## Later

The "Apollo / LinkedIn outreach" section is a reserved placeholder for the
outbound motion.
