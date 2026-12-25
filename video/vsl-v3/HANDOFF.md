# VSL v3: handoff

For the Claude session finishing this film. Written 25 December 2026.

**Status:** the second script draft is with Malik for approval. No voice recorded, no scenes
built, nothing rendered. The live film is still v2 (2:32, Wistia `v1bn87i8fd`).

Read `.claude/skills/explainer-video/SKILL.md` first: it covers the method, the tools
and the mistakes already made. This page covers only what is different in v3.

## What Malik asked for

1. Mainly: more on scattered systems, tools and data, and on how AI helps with acquisition
   and the other areas of the business.
2. Malik's journey kept very brief. Placement is left to us.
3. The approved portrait, `public/site/malik-sannie.webp`, in the founder scene.
4. A length of 3:00 to 3:10.
5. To examine the exact words first. **Do not record until Malik approves the script.**

Everything else stays as in v2: Malik's cloned voice, look, music, claims and ending.

## Script

`script.txt` is the full text to be spoken: 545 words, about 3:10 from v2's real pace. If the
recording runs long, raise `tempo` in `edit.json` from 1.04 to at most 1.07 before cutting.

| About | Section | Against v2 |
|---|---|---|
| 0:00 | Opening questions, running a business | Nearly the same |
| 0:27 | Scattered tools, the cost to the team, why adding an AI tool does not fix it | New |
| 1:08 | "That's precisely where we come in", then the journey in 32 words | New |
| 1:21 | Connect the tools, put AI to work across them, four areas, one clear picture | New |
| 2:00 | 100 estimates to $72,000, framed as "just one area" | Trimmed |
| 2:30 | Economics first: identify, quantify, engineer | Condensed |
| 2:40 | Discovery call and close | Trimmed |

The argument: AI can only work with what it can see, so connecting the systems comes first.
The four areas are the live landing page's capabilities (`LANDING_CAPABILITIES`), with
"sales" spoken for "conversion" and "past customers" for "retention". The journey comes from
`PRACTICES.founder` in `lib/acq/copy.ts`; Malik has not confirmed the wording. Never invent
years, clients, results or credentials.

## Build

```sh
cp -rn video/vsl/. video/vsl-v3/    # -n keeps the v3 script and mix.py already here
cd video/vsl-v3 && rm -rf out && mkdir out && npm install
pip install numpy scipy faster-whisper
```

Then follow the skill from step 3. Leave `video/vsl` alone: it is the source of the live film.

**Voice.** Record the whole script again rather than splicing new lines into the old take,
so the tone matches throughout. It is about 545 words, roughly 750 Magnific credits a take.
"DA founder (pitch)" lives in Malik's Magnific account, so the Magnific connector must be
signed in to that same account. If the voice is not listed, stop and ask. Do not substitute
another voice.

**Pauses.** Rework `edit.json`: the entries "And that's precisely" and "At Divine" no longer
match. Add about 0.5 s before "And none of them", 0.6 s before "I'm Malik", 0.3 s before
"In acquisition" and 0.5 s before "So, what could".

**Audio in git.** Malik has not agreed to publish a new recording. Keep it out of this public
repo unless Malik does.

**Music.** `scripts/mix.py` here already differs from v2. It repeats bars to fill longer
sections. A 3:09 dry run with moved markers had no gaps, held -14 LUFS and peaked at
-1.1 dBFS. Listen to the joins once the real timings exist.

## Changes in `film.js`

The order changed, so more is rebuilt than reused, and about 44 of v2's 107 cue phrases no
longer exist. Reuse the opening, the 100 estimates, the $72,000 and the closing scenes. Check
every `C()` phrase once the word timings exist, and search with `after` where words repeat.

### Scattered tools, 0:27 to 1:08

- The four panels break into separate windows that drift apart: a lead inbox, an estimate
  list, a calendar, invoices, a customer record. Generic windows, no real brands. The
  **same customer** is in all of them with details that disagree.
- "None of them talk to each other": pull back. Lines reach between windows and stop short.
  This is the strongest frame of the section, so hold it.
- "Copying the same information": a cursor carries one name from window to window. A lead's
  waiting time climbs, and a follow-up passes its date.
- "It can only work with what it can see": an AI panel lights one window, the rest stay dark.

### Founder, 1:10 to 1:21

- The portrait beside Malik's name and "Founder, Divine Acquisition". Crop or mask out the
  two people behind and quieten the bar. Never retouch the face. Quiet and still, no violet
  full frame. Then one lead goes cold, and lights up again on "building the systems".

### AI across the business, 1:21 to 2:00

- "Connect the tools": the same windows return, the broken lines join and the customer's
  details agree.
- One light travels along those lines through four stops, one per area, each a real
  interface moment: a new lead answered and booked, an open estimate followed up, a quiet
  customer noticed, an invoice filled in. Same customer throughout, so it reads as one system.
- "One clear picture": pull back to a single view, with an approval waiting for a person on
  "stays in control". Then dim all but the estimates and go into the 100 tiles.
- Label the interface moments "Illustrative example".

## Before sending it to Malik

- [ ] `align.py` reports that script and narration match, and Malik's name is said correctly.
- [ ] Length is between 3:00 and 3:10.
- [ ] Stills reviewed for the two new scenes, the payoff and every changed transition.
- [ ] No black or frozen stretches, loudness -14 LUFS, captions regenerated.
- [ ] "Illustrative example", "potential" and "before implementation and operating costs"
      still on screen.
- [ ] `README.md` in this folder updated: length, word count, beats table.

Send the master, a lighter web version and the captions straight away, because the container
is temporary. Commit the sources to a branch and open a pull request.

## Publishing

Malik uploads to Wistia and gives the new media id. Replacing the file on the existing
Wistia media also works and keeps the id. Then in `lib/acq/landing-content.ts` set
`length` (now `2:32`) and, if it changed, `mediaId`. Check whether
`NEXT_PUBLIC_ACQ_VSL_WISTIA_ID` is set in Vercel, since it overrides the code. The banner
already says "Watch 3 Min Breakdown", and the thumbnail stays. Upload the new captions to
Wistia. Merging to `main` publishes at once, so merge only when Malik says so.

The GitHub repo was still public on 25 December 2026, and a new recording of Malik's voice
would be public with it. Ask Malik before committing the audio.
