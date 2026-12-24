# Divine Acquisition VSL

Explainer film, 2:32, 1920×1080 at 60 fps. The film is an HTML composition
driven by the narration's word timings: every reveal is attached to a spoken
phrase, so re-recording the voice re-times the picture.

## Script

`script.txt` is spoken in full, 435 words. The narrator is the founder's own voice,
cloned in Magnific with their permission from recordings they supplied.

The figures are consistent: 3 customers × $2,000 × 12 months = $72,000. The film
labels the worked example "Illustrative example" and keeps "potential" and
"before implementation and operating costs" on screen beside the number.

| Time | Beat | Picture |
|---|---|---|
| 0:00 | The viewer's question | Prompt bar types "How do I implement AI in my business?" |
| 0:08 | Where, how much, what return | Three cards, none with an answer |
| 0:18 | You're running a business | Team, customers, overhead and margin panels |
| 0:26 | Another subscription | Software cards bury the operation |
| 0:31 | Where we come in | It all collapses into the star, then the logo |
| 0:43 | Your economics | Camera travels a driver tree, one branch per question |
| 0:55 | 100 estimates, 20 customers | 100 tiles, 20 light up |
| 1:00 | The remaining 80 | The other 80 tiles form the number 80 |
| 1:03 | Who's following up? | One estimate's record: nobody, once, unknown |
| 1:07 | The system | Reads, scores, follows up, books the call |
| 1:19 | Just 3 more | 3 of the 80 come back, $2,000 each |
| 1:27 | $72,000 | Twelve months of bars |
| 1:34 | The method | Identify, quantify, engineer |
| 1:43 | Greatest return, then booking | One function stands out, a call gets booked |
| 1:51 | On the call | A 30 minute timer: examine, identify, decide |
| 2:07 | Even if we never work together | The opening's question cards return, answered |
| 2:17 | Built to earn a return | Return crosses the investment line |
| 2:22 | That clarity is yours to keep | Violet statement card |
| 2:24 | Schedule, and end card | Points to the calendar below |

The call section matches the live landing page: 30 minutes, map the process, check
the economics, find what to improve. Costs and rankings shown are labelled as an
illustrative example.

## Build

Needs Node, Playwright with Chromium, ffmpeg with librubberband, and Python with
numpy and scipy (and faster-whisper for a new voice take).

```sh
npm install && mkdir -p out
python3 scripts/voice.py      # narration edit  → out/vo.wav, cues.json
node scripts/sfx.mjs          # effect cues     → sfx.json
python3 scripts/mix.py        # soundtrack      → out/mix.wav (-14 LUFS)
python3 scripts/captions.py   # captions        → out/captions.vtt, .srt
node scripts/render.mjs       # film            → out/film.mp4
scripts/sheet.sh out/check 12 34.5 61   # stills at given seconds
```

`render.mjs` keeps finished five second parts in `out/parts`; delete the folder
after changing the picture.

## Changing the voice

Replace `audio/src/voice-take.mp3`, run `python3 scripts/align.py` to time it and check
it against `script.txt`, adjust the pauses in `edit.json`, then run the build. `mix.py`
finds the drops from the picture, so the music follows.

Making a different film: `.claude/skills/explainer-video/SKILL.md`.

## Files

- `film.js`: scenes in order. `lib.js`: timing helpers. `style.css`: brand tokens
- `audio/src`: voice, music and effects, generated with Magnific
- `out/` is not committed; the finished film is hosted, not stored in git
