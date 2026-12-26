# VSL v4: the longer cut

**Status:** script approved and film built, 26 December 2026. Waiting for Malik to publish.

Malik asked to add about a minute or more, ideally 4 to 5 minutes in all, by applying Alex
Hormozi's VSL framework (intro, unique mechanism, FAQs, small ask, proof) to what is already built.
**Only add.** `diff video/vsl-v3/script.txt video/vsl-v4/script.txt` must show additions only.

840 words, 4:34.

| About | Added | Framework part |
|---|---|---|
| 1:08 | What the film will cover, and a picture of the result | Intro: promise, plan, picture |
| 1:22 | Tool first versus growth first | Unique mechanism |
| 2:45 | Replacing software, AI saying the wrong thing, cost and size | FAQs |
| 3:47 | Two numbers in the page's calculator | Small ask |
| 4:02 | Two client results | Proof |

Sources: in-control and scope-before-work claims come from `LANDING_FAQ` and
`lib/site/ai-engineering.ts`. The calculator is `LANDING_CALCULATOR` on the same page, and it opens
on the film's own example. The two results are the published testimonials in `lib/go/copy.ts`.
**Both are cleaning companies.** Malik approved the script with them but did not separately confirm
the figures. Keep their
industry out of the film, show "Individual client results. Not typical or guaranteed." with them,
and prefer results from professional firms if Malik supplies any.

**Calculator, before publishing.** The film asks viewers to enter their opportunities and win
percentage. On the live page, a win rate of 23% or more pushes the target up to the same number, so
the result reads $0 (`setField` in `lib/acq/opportunity.ts`). Keep the target above the current
rate first.

When it goes live, the banner "Watch 3 Min Breakdown" and `length` on the landing page both change.
Everything else in `video/vsl-v3/HANDOFF.md` and `README.md` still applies: voice, music,
horizontal wording, no closing tagline, recordings kept out of this public repository.
