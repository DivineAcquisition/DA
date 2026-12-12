# Intake

`/workspace/intake` (DA Admin only; managers are blocked) lists every form filled out on the public sites, newest first, with the table each submission is stored in and the desk that works it. It reads the stores directly with the service role after checking the session is DA Admin; nothing is copied, so each submission keeps one home.

| Form | Stored in | Worked on |
| --- | --- | --- |
| Careers positions (and retired roles) | `role_application`, talent track | Talent |
| SDR Placement application | `role_application`, Sales Operator track | Applicants |
| Project application, AI project inquiry, diagnostic, discovery, podcast, sales review, cleaning audit | `site_inquiry` (each also opens a lead in `da_leads`) | Pipeline |
| Acquisition applications and lead forms that reach the pipeline directly | `da_leads` (leads opened by a site inquiry are shown once, under the inquiry) | Pipeline |
| Strategy session booking (`/go`) | `go_strategy_bookings` | Intake only |
| Assessment booking from an invite | `assessment_booking` | Intake only |

The map lives in `lib/intake/sources.ts`; the reads in `lib/intake/data.ts`. To add a form, add its source there. The page shows the latest 200 per store.
