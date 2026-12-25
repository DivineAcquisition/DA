# VSL v3: handoff

For the Claude session finishing this film. Written 25 December 2026.

**Status:** the script and music edit are ready. No voice recorded, no scenes built,
nothing rendered. The live film is still v2 (2:32, Wistia `v1bn87i8fd`).

Read `.claude/skills/explainer-video/SKILL.md` first: it covers the method, the tools
and the mistakes already made. This page covers only what is different in v3.

## What Malik asked for

1. A new section on scattered tools, systems and data, with nothing talking to each other.
2. A brief part about Malik and Malik's journey.
3. A length of 3:00 to 3:10.
4. To examine the exact words first. **Do not record until Malik approves the script.**

Everything else stays as in v2: Malik's cloned voice, look, music, claims and ending.

## Script

`script.txt` is the full text to be spoken. Three passages are new and one line changed:

| About | Passage | Change |
|---|---|---|
| 0:28 | "And the tools that were supposed to make this easier? They're scattered." to "slip through the gaps." | New |
| 1:05 | "I'm Malik Sannie, the founder..." | New |
| 1:17 | "**That's why** we begin by understanding..." | Two words added |
| 1:44 | "...system that **connects the tools you already use,** analyzes..." | Pays off the new section |

Estimated length is 3:10, from v2's real pace (0.336 seconds a word, pauses included)
plus 1.6 seconds of new pauses. That leaves almost no room. If the recording runs long,
raise `tempo` in `edit.json` from 1.04 to at most 1.07 before cutting words.

### The journey: drafted, waiting for Malik's approval

The founder passage is drafted from the first-person founder copy on the practices page
(`PRACTICES.founder` in `lib/acq/copy.ts`): ran ads across a few industries, leads came in
and then sat, stopped selling traffic and built the systems underneath. Malik has not yet
confirmed it. **Do not record until Malik does.** Keep the passage to about 40 words, or the
film passes 3:10. Never invent years, clients, results or credentials.

It replaced "My work brings business strategy and engineering together, and I built this firm
on one belief: technology should be judged by the value it creates, not by how new it is."

## Build

```sh
cp -rn video/vsl/. video/vsl-v3/    # -n keeps the v3 script and mix.py already here
cd video/vsl-v3 && rm -rf out && mkdir out && npm install
pip install numpy scipy faster-whisper
```

Then follow the skill from step 3. Leave `video/vsl` alone: it is the source of the live film.

**Voice.** Record the whole script again rather than splicing new lines into the old take,
so the tone matches throughout. It is 545 words, roughly 750 Magnific credits a take.
"DA founder (pitch)" lives in Malik's Magnific account, so the Magnific connector must be
signed in to that same account. If the voice is not listed, stop and ask. Do not substitute
another voice.

**Pauses.** Add to `edit.json`: about 0.5 s before "And none of them", 0.6 s before
"I'm Malik" and 0.3 s before "That's why we begin". The existing entries all still match.

**Music.** `scripts/mix.py` here already differs from v2. It repeats bars to fill longer
sections. A 3:09 dry run with moved markers had no gaps, held -14 LUFS and peaked at
-1.1 dBFS. Listen to the joins once the real timings exist.

## Changes in `film.js`

All 107 cue phrases were checked against the new script. The table lists what must change.
Everything else re-times itself.

| Where | Change |
|---|---|
| Scene `s4`, block 3 | It now has to end when the scattered section starts, at `C('And the tools that')`, and the software pile-on starts later, at `C('The last thing')`. Split it: the four panels, then the new scene, then the pile-on and the collapse into the star |
| New scene, scattered tools | See below |
| Scene `s5`, block 4 | `end` is `C('We begin by')`. Change it to the start of the founder passage, `C('I’m Malik')`, or the logo scene runs through it |
| New scene, founder | See below |
| Scene `s6`, block 5 | Starts at `C('We begin by')`. Start it at `C('That’s why we begin')` and change the lead text to match the words |
| `an` in block 8 and the `#tag` line at the end of block 6 | `C('that analyzes')` no longer exists. Use `C('analyzes those')`. Add a short beat at `C('connects the tools')` |
| `C('just three')` | Matches only if the transcript writes "three". If `align.py` returns "3", change the phrase |

### Scattered tools, about 0:28 to 0:50

- "They're scattered": the four panels break into separate app windows that drift apart,
  each with its own look: a lead inbox, an estimate list, a calendar, an invoice, a
  customer record. Use generic windows, no real brands.
- "Leads", "estimates", "schedule, invoices and customer history": the camera visits each
  window as it is named. Show the **same customer** in all of them with details that
  disagree: a different phone number, an old address, one marked "new lead".
- "None of them talk to each other": pull back. Lines reach from window to window and stop
  short. This is the strongest frame of the section, so hold it.
- "Your team becomes the connection": a cursor copies the same name from window to window.
- "Slip through the gaps": one estimate tile falls between two windows into the dark. It
  should look like the tiles in the 100 estimates scene, so the viewer meets it again.

### The payoff, about 1:46

At "connects the tools you already use", those windows return, the broken lines join, and the
customer's details agree. Keep it under two seconds, then go into the existing scene.

### Founder, about 1:05 to 1:17

- Malik's name in large type with "Founder, Divine Acquisition". Then leads arriving in an
  inbox and sitting there unanswered, and "better systems" as the statement that lights up.
- Photo is Malik's choice. The approved portrait is `public/site/malik-sannie.webp`: black
  and white, 900 x 1002, taken in a bar with two other people behind. Crop or mask them
  out. Never retouch the face. Malik may prefer a more professional photo, so ask. Type
  alone also works.
- Quiet and still. No violet full frame: the film has three, and they belong to the logo,
  the number and the closing promise.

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
