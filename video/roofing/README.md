# Roofing films

Malik's scripts for roofing companies, spoken word for word in Malik's own cloned voice (voice C,
"DA founder (natural)" in Magnific), recorded 26 December 2026.

| Cut | Size | Length | Script | Use |
|---|---|---|---|---|
| `vsl` | 1920x1080 | 2:24 | `script-vsl.txt` | Landing page video |
| `reel` | 1080x1920 | 0:51 | `script-ad.txt` | Facebook and Instagram Reels |
| `feed` | 1080x1350 | 0:51 | `script-ad.txt` | Facebook main feed |

One composition, `film.js`, draws all three: `index.html?cut=reel`. The tall cuts are laid out for
their shape, not cropped, with captions in the picture. In `reel`, everything that matters stays
between 266 and 1248 px, clear of the platform's buttons.

The running picture is a house for every estimate. 2 x $15,000 x 30% = $9,000. Keep "a potential",
"before system costs" and "Illustrative example" on screen. Addresses and people are made up. Unlike
the main film, home service words are right here: Malik wrote them for roofers.

The recordings, `audio/src/voice-vsl.mp3` (2:14) and `voice-ad.mp3` (0:46), are not in this public
repository. Get them from Malik's Magnific library.

```sh
ln -s ../vsl-v3/node_modules node_modules      # or npm install
python3 scripts/align_words.py ad              # vsl or ad: exact word timings
python3 scripts/voice.py ad                    # pauses from edit-ad.json
node scripts/sfx.mjs reel                      # vsl, or reel for both tall cuts
python3 scripts/captions.py ad && python3 scripts/mix.py ad
node scripts/sheet.mjs reel 6 0 4 8            # contact sheet at those seconds
node scripts/render.mjs reel                   # out/reel.mp4
```

`node scripts/poster.mjs out/poster.png` renders `poster.html`, the landing page thumbnail
(`public/acq/roofing-vsl-unsold-isnt-gone.webp`). The three promises in the VSL are also on the
roofing page (`lib/acq/roofing-page.ts`), and a test keeps the wording the same in both.
