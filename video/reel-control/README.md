# The burden of control (vertical reel)

42 seconds, 1080x1920 at 60 fps. Malik's phone clip, recut with the look and animation
system of `video/vsl`. The voice and face are the original recording. The cut removes
"you know" and pauses.

The clip and anything made from it (frames, cutouts, audio) stay out of git, because the
repository is public. Ask Malik for `IMG_2450.mp4`.

```sh
python3 scripts/studio.py                          # finished voice, see its header
python3 scripts/prep.py IMG_2450.mp4 modnet.onnx   # voice, word cues, frames, cutouts
node scripts/sfx.mjs && python3 scripts/mix.py     # effects, music, -14 LUFS
scripts/sheet.sh out/check 1 5 12                  # stills at given seconds
node scripts/render.mjs                            # out/film.mp4
python3 scripts/captions.py                        # out/captions.srt
```

`modnet.onnx` is `onnx/model.onnx` from `Xenova/modnet` on Hugging Face (portrait cutout).
`edit.json` holds the cut list, the ranges that need a cutout, and the words with their
times in the source clip. `video/vsl` must have run `npm install` first.

- `#head` is the footage. `toFull` and `toCard` move it between full screen and a card.
  Text in `#behind` sits between the background and the cutout.
- The cutout is only used above the chest. Below that it blends into the original frame.
- The clip says "very people talk about". "Few" was added at Malik's request with the cloned
  voice (`insert` in `edit.json`). The rest of the voice is the original recording.
- Token count, cost bars, alerts and times are invented for illustration.

## Voice

`studio.py` reads three files from `out/au`: `orig.wav` (the clip's audio), `iso.wav` (the same
after Magnific's `audio_isolate`) and `b.wav` (a take that contains "few"). It sets the tone,
compresses, lowers breaths and noise in the gaps, and matches the added word to its neighbours.

- Pick an added word by pitch. Malik says that line at about 85 Hz, and normal takes stress
  "few" at 220 Hz. Eleven v3 with `[deep, tired, monotone]` and stability 1 matched.
- Check the gaps after compressing: breaths came up 10 dB while transcript and loudness
  both still looked right.
- Do not boost above 8 kHz on phone clips. It lifts compression noise, not detail.

## Covers

`node covers/render.mjs` writes three 1080x1920 covers to `out/covers`. Text, face and labels stay
between y 240 and 1680, the part Instagram's grid shows. The cutouts belong in `out/th`:
`me436c.png` (frame 436 of the clip), `hoodie.png` and `beanie.png` (see the explainer-video
skill). Check skin tone against the source after any color change: brightening lightens it.
