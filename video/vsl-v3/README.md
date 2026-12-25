# Divine Acquisition VSL v3

Explainer film, 3:07, 1920×1080 at 60 fps. Same system as `video/vsl`: an HTML composition
driven by the narration's word timings, so re-recording the voice re-times the picture.

## Script

`script.txt` is spoken in full, 541 words. It is the v2 script with "estimates" changed to
"proposals", the closing company name removed, and four passages added: scattered tools, Malik,
connected tools, and new clients. The narrator is Malik's own voice, cloned in Magnific with
Malik's permission.

Positioning is horizontal: digital companies, professional service providers and high-end
general contractors. No industry is named, and home service words are avoided on screen too.

The figures are consistent: 3 customers × $2,000 × 12 months = $72,000. The film labels worked
examples "Illustrative example" and keeps "potential" and "before implementation and operating
costs" beside the number. Reeves Group and the other names on screen are made up.

| Time | Beat | Picture |
|---|---|---|
| 0:00 | The viewer's question | Prompt bar types "How do I implement AI in my business?" |
| 0:09 | Where, how much, what return | Three cards, none with an answer |
| 0:18 | You're running a business | Team, customers, overhead and margin panels |
| 0:26 | Scattered tools | One client splits into five windows that never connect; a proposal falls through the gap |
| 0:37 | Another subscription | Software cards bury the windows |
| 0:42 | Where we come in | It all collapses into the star, then the logo |
| 0:54 | Malik | Portrait; three leads go cold, then get answered |
| 1:08 | Your economics | Camera travels a driver tree, one branch per question |
| 1:19 | 100 proposals, 20 customers | 100 tiles, 20 light up, the other 80 form the number 80 |
| 1:27 | Who's following up? | One proposal's record: nobody, once, unknown |
| 1:32 | The system | Reads, scores, follows up, books the call |
| 1:43 | Connected, and yours | The same five windows join and agree; "You own the system." |
| 1:49 | Just 3 more | 3 of the 80 come back, $2,000 each |
| 1:57 | $72,000 | Twelve months of bars |
| 2:04 | The method | Identify, quantify, engineer |
| 2:14 | New clients | Buying signals outside the pipeline are drawn into it |
| 2:19 | Your greatest return, and booking | Heat map, then the calendar |
| 2:27 | On the call | Examine, identify, decide |
| 2:43 | Yours either way | The opening questions return, answered |
| 2:58 | That clarity is yours to keep | Violet full frame |
| 3:01 | Schedule your discovery call | The arrow opens into the button and stays to the last frame |

## Build

The recording is **not in this repository**, because the repository is public. Download it from
Magnific ("DA founder (pitch)", recorded 25 December 2026, 3:07 long, starts "You're probably
watching this") to `audio/src/voice-take.mp3`. Without it, everything except the sound can still
be built from the saved timings.

```sh
npm install && pip install numpy scipy pocketsphinx && mkdir -p out
python3 scripts/align_words.py   # only for a new recording: exact word timings
python3 scripts/voice.py         # pauses and tempo from edit.json, writes cues.json
node scripts/sfx.mjs && python3 scripts/captions.py && python3 scripts/mix.py
bash scripts/sheet.sh out/s 30 58 107   # stills at those seconds
node scripts/render.mjs          # out/film.mp4
```

`align.py` checks that the recording says what the script says. It downloads a model from
huggingface.co; `align_words.py` works offline but assumes the words are right.
