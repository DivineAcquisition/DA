# The burden of control (vertical reel)

42 seconds, 1080x1920 at 60 fps. Malik's phone clip, recut with the look and animation
system of `video/vsl`. The voice and face are the original recording. The cut removes
"you know" and pauses.

The clip and anything made from it (frames, cutouts, audio) stay out of git, because the
repository is public. Ask Malik for `IMG_2450.mp4`.

```sh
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
- The clip says "very people talk about". The caption reads "very few people".
- Token count, cost bars, alerts and times are invented for illustration.
