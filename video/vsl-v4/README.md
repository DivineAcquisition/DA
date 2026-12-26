# Divine Acquisition VSL v4: the longer cut

Explainer film, 4:34, 1920×1080 at 60 fps. It is `video/vsl-v3` with seven scenes added, using
Alex Hormozi's VSL framework. Every line of v3's script is unchanged: see `HANDOFF.md` for the
additions, their sources and what to check before publishing.

`script.txt` is spoken in full, 840 words, in Malik's own cloned voice, with permission.
Positioning is horizontal: no industry is named and home service words are avoided on screen too.
Worked examples are labelled "Illustrative example". The two client results carry "Individual
client results. Not typical or guaranteed."

| Time | Added scene | Picture |
|---|---|---|
| 1:07 | What the film covers | Three cards: what we'd build, questions, worth |
| 1:14 | Picture starting your day | A Monday list with who to call first, and why |
| 1:19 | The usual way, our way | Two paths, the second starting from lost growth |
| 2:45 | Replacing software | Five tools stay; the gaps between them close |
| 2:57 | AI saying the wrong thing | A risky draft is edited and approved by a person |
| 3:05 | Not big enough | Return against cost, then scope, milestones and price up front |
| 3:40 | One small thing | The landing page's own calculator, two numbers |
| 3:52 | Client results | 32% and $50,000, then "That's why we start with them" |

## Build

Malik's voice recording, `audio/src/voice-take.mp3`, is **not in this repository**, because the
repository is public. It is "DA founder (natural)" in Magnific: eleven_v4, stability 0.55,
similarity 0.9, directed as "relaxed, natural, low steady voice, brisk conversational pace".
Recorded 26 December 2026. Malik chose this voice over the earlier, higher "pitch" recording. The take is in Malik's Magnific
library, 4:22 long. Leave `tempo` at 1.0: no speeding up. Without it, everything except the sound
can still be built from the saved timings.

The music is the same track as v2, recut by `scripts/mix.py`, with quieter stretches under the
questions and the client results.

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
