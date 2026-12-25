---
name: explainer-video
description: Make a narrated Divine Acquisition explainer, VSL, promo or ad video in the style of the acq.divineacquisition.io VSL, or its thumbnails. Use when asked for a video like the last one, a new VSL, a cutdown or vertical version, a voiceover change, or video thumbnails.
---

# Explainer video

The first film is `video/vsl`: 2:32, 1080p60, live on acq.divineacquisition.io as
Wistia media `v1bn87i8fd`. It is the approved reference for style.
Reuse its system rather than copying its scenes.

A longer version is in progress: see `video/vsl-v3/HANDOFF.md`.

## How it works

The film is an HTML page animated with GSAP. Every movement is attached to a
spoken phrase: `C('only 20')` in `film.js` returns the second that phrase is
said. Change the narration and the picture, sound effects, music edit and
captions all re-time themselves. Headless Chromium renders each frame.

| File in `video/vsl` | Role | For a new film |
|---|---|---|
| `script.txt` | Exact words spoken | Rewrite |
| `audio/src/voice-take.*` | Narration and its word timings | Replace |
| `edit.json` | Tempo, lead-in, pauses before key phrases | Rewrite |
| `film.js` | The scenes | Rewrite, borrowing patterns |
| `scripts/mix.py` | Music edit from `marks` that `film.js` exports | Adjust the `EDL` |
| `lib.js`, `style.css`, other scripts, music, effects | Shared system | Keep |

## Steps

1. Copy `video/vsl` to `video/<name>`. Leave the original alone.
2. **Script.** Check length first: this narrator speaks about 180 words a minute,
   and holds add around 10 seconds (435 words is 2:32). Check any arithmetic. Tell
   the user early if the words do not fit the time they asked for.
3. **Voice** (Magnific). The user's cloned voice is in My Voices as
   "DA founder (pitch)": find it with `audio_voices_list` scope `mine`, pass
   `source: mine`, model `eleven_v4`, stability 0.5. Spell numbers as words and
   direct with tags such as `[confident, conversational]` and `[pause 1s]`. Record
   two takes. Use this voice only for the user's own content, at their request.
4. Save the take, then `python3 scripts/align.py`. It must report a match.
5. Set `edit.json`, then run `voice.py`. Read the printed sentence times.
6. **Scenes.** Plan one visual idea per sentence, then write `film.js`.
7. `node scripts/sfx.mjs`, `mix.py`, `captions.py`.
8. Review stills with `scripts/sheet.sh` before rendering: the middle of every
   scene, and several frames across every transition. Fix, repeat.
9. `node scripts/render.mjs` in the background: about 3 minutes per minute of
   film. Finished parts are kept in `out/parts`. After an edit delete the affected
   parts, or all of them if timings moved.
10. Check the encoded file: `align.py --check out/film.mp4`, black and frozen
    stretches (`blackdetect`, `freezedetect`), loudness (-14 LUFS), and frames
    pulled from the file itself.
11. Send the user the master, a lighter web version (`-crf 23`), captions and
    thumbnails. The container is temporary, so send them as soon as they exist.

## What made it good

- One recurring object: 100 estimate tiles. 20 light up, the other 80 form the
  number 80, one opens as a record, 3 come back, and they total $72,000. Find the
  equivalent for the new script.
- The opening's unanswered questions return at the end, answered.
- Real interface detail instead of icons and stock: inboxes, records, calendars.
- Three full violet frames only, on the logo, the number and the key promise. The
  music drops land on them.
- Something always moves, but nothing is on screen that the voice is not on.
- Dark violet palette from `app/site/site.css`, Inter Display, and big type that
  survives a phone.

## Mistakes already made

- `gsap.fromTo` shows the end state before its cue. Use `ft()` from `lib.js`.
- Empty beats over half a second look broken. Start the next element early.
- Watch for labels over panels, text clipped by `overflow`, and cursors that miss.
- Keep the voice 13 dB or more above the music, and pull impacts down when they
  land on a word.
- Transcribers guess: before re-recording a "wrong" word, test that phrase alone.
- Music costs about 2,700 Magnific credits, a full narration about 600, effects 5
  to 20. Reuse the existing track unless the mood is wrong.

## Claims

Label worked examples "Illustrative example". Keep "potential" and "before
implementation and operating costs" on screen with any figure. Never promise a
guaranteed ROI, and never invent clients, results or testimonials. Check offers
(call length, what happens on it) against the live landing page copy.

## Thumbnails

`video/thumbnails` holds ten layouts. Cutouts of the user belong in
`cutouts/hoodie.png` and `cutouts/beanie.png` and stay out of git, because this
repository is public. Get them from the user's Magnific library (background
removals of "portrait-hoodie" and "portrait-beanie") or ask for a photo and use
`images_remove_background`. Never retouch the face. Three to five words, readable
at 240 px wide, clear of the bottom right corner where the duration sits.

## Publishing on the landing page

The user uploads to Wistia and gives the media id. Set `mediaId`, `poster` and
`length` in `lib/acq/landing-content.ts`. Give a new poster a new filename, since
the old one stays cached. Upload the new captions too. See `docs/acq-pages.md`.
