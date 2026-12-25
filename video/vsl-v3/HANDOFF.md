# VSL v3: handoff

For the Claude session finishing this film. Written 25 December 2026.

**Status:** the sixth script draft is with Malik for approval. No voice recorded, no scenes
built, nothing rendered. The live film is still v2 (2:32, Wistia `v1bn87i8fd`).

Read `.claude/skills/explainer-video/SKILL.md` first: it covers the method, the tools
and the mistakes already made. This page covers only what is different in v3.

## What Malik asked for

1. **The v2 script stays word for word. Only add to it.** One exception, at Malik's request: the
   closing "Divine Acquisition." is gone, because it felt like a commercial. No tagline either. A rewritten draft was rejected: it
   made the offer sound like generic AI. Describe specific lost growth, not lists of what AI does.
2. The offer, in Malik's words: "We identify opportunities for profitable growth and engineer custom AI systems to capitalize on them."
   The goal is AI for acquisition and growth. Other areas are an extension.
3. More on scattered systems, tools and data.
4. Malik's journey, very brief but specific, opening with "My name is Malik". It says what
   the systems do for the companies Malik has helped. Placement is left to us.
   **Positioning is horizontal: name no industry, in the words or on screen.** Show relevance by
   function (new leads, proposals, past clients). The buyers are digital companies,
   professional service providers and high-end general contractors. Avoid home service words such
   as "quotes", in the voice and on screen.
5. The approved portrait, `public/site/malik-sannie.webp`, in the founder scene.
6. A length of 3:00 to 3:10.
7. To examine the exact words first. **Do not record until Malik approves the script.**

Everything else stays as in v2: Malik's cloned voice, look, music, claims and ending.

## Script

`script.txt` is the full text to be spoken: v2 plus four added passages and without its last
line, 541 words. Check with
`diff video/vsl/script.txt video/vsl-v3/script.txt`: it must show those
additions and that one removal only.

| About | Added passage | After |
|---|---|---|
| 0:27 | "Meanwhile, your client data is scattered..." | "profit margins to protect." |
| 0:55 | "My name is Malik..." | "opportunities for profitable growth." |
| 1:47 | "It connects the tools you already use..." | "with your sales team." |
| 2:15 | "We can also find new clients showing signs..." | "around your existing business." |

At v2's tempo of 1.04 this runs about 3:09, so leave `tempo` alone.

**Open question for Malik:** the worked example still says "100 estimates", which is v2's
wording. "Proposals" would suit these buyers better. If Malik agrees, change it in the script,
in the cue `100 estimates` and on every estimate shown on screen (`Estimate 1047` and others).

Viewers arrive from Malik's YouTube videos, which promise an acquisition system the business
owns. That is why the film covers finding new customers and says "you own the system".

**Sources.** The journey: `PRACTICES.founder` in `lib/acq/copy.ts`. What the systems do: the
client quotes and system list in `lib/go/copy.ts`. Ownership: `BUILD_STRIP` in
`lib/site/content.ts`. Finding new customers: "Acquisition" in `LANDING_CAPABILITIES`; it is an
offer, not a client result. Malik has not confirmed the wording. Leave client figures out:
"$16K" and "41%" are credited to two different clients on two pages.

## Build

```sh
cp -rn video/vsl/. video/vsl-v3/    # -n keeps the v3 script and mix.py already here
cd video/vsl-v3 && rm -rf out && mkdir out && npm install
pip install numpy scipy faster-whisper
```

Then follow the skill from step 3. Leave `video/vsl` alone: it is the source of the live film.

**Voice.** Record the whole script again rather than splicing new lines into the old take,
so the tone matches throughout. It is about 541 words, roughly 750 Magnific credits a take.
"DA founder (pitch)" lives in Malik's Magnific account, so the Magnific connector must be
signed in to that same account. If the voice is not listed, stop and ask. Do not substitute
another voice.

**Pauses.** v2's entries all still match, except `-2`, which counts from the end and was for the
closing name: remove it. Add about 0.5 s before "My name is Malik".

**Audio in git.** Malik has not agreed to publish a new recording. Keep it out of this public
repo unless Malik does.

**Music.** `scripts/mix.py` here already differs from v2. It repeats bars to fill longer
sections. A 3:09 dry run with moved markers had no gaps, held -14 LUFS and peaked at
-1.1 dBFS. Listen to the joins once the real timings exist.

## Changes in `film.js`

All of v2's cue phrases still exist (`just three` depends on how the transcript writes 3), so its scenes stay and re-time themselves. Check that no
phrase now matches an added line first. `the right way` does: give it an `after` time. Make room for:

- **Scattered tools, 0:27.** Ends before "The last thing". The panels break into separate
  windows that drift apart: a lead inbox, a proposal list, an email inbox. Generic windows, no
  real brands, the same customer in each with details that disagree. Lines reach between them
  and stop short. "Slips away": one tile falls between two windows into the dark. It
  matches the tiles in the 100 estimates scene.
- **Founder, 0:55.** Between the logo scene and "We begin by". The portrait beside "Malik
  Sannie" and "Founder, Divine Acquisition", since the voice says neither. Crop or mask out the
  two people behind. Never retouch the face. No violet full frame. Then three quick interface
  moments, one per phrase: a new lead answered, a proposal followed up, a past client back. Label
  them "Illustrative example".
- **Connected, 1:47.** Before "Now, imagine". The windows return, the lines join, and the
  customer's details agree.
- **New customers, 2:15.** Before "So, if you're interested". New tiles appear outside the 100 and
  a few light up. No industry named.
- **The ending.** The last scene ends on `C('Divine acquisition.', 140)`, which no longer exists.
  End on "what's actually worth building" with the call button held on screen, and let the music
  finish under it. No spoken name, no tagline, no logo flourish.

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
