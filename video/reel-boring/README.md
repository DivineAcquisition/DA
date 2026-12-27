# Boring wins (vertical reel)

62 seconds, 1080x1920 at 60 fps. Malik's phone clip in the look of `video/reel-control`, whose
README explains the method. The voice and face are the original recording.

Out of git, because the repository is public: the clip, frames, cutouts and audio.
Ask Malik for `IMG_2461.mp4`.

```sh
python3 scripts/studio.py                          # finished voice, see its header
python3 scripts/prep.py IMG_2461.mp4 modnet.onnx   # voice cut, word cues, frames, cutouts
node scripts/sfx.mjs && python3 scripts/mix.py     # effects, music, -14 LUFS
node scripts/render.mjs                            # out/film.mp4
python3 scripts/captions.py                        # out/captions.srt
node covers/render.mjs                             # out/covers/boring-wins.png
```

- **Cut on purpose:** "I promise you that business is going to see tenfold in ROI". Do not
  promise a return. "If you can come in" went too, so the sentence still works.
- Seven scattered pieces about one customer (`pieces()`) return in scene 7 and become one record.
- The render stops if a frame needs a cutout that is missing. `matte` in `edit.json` must cover
  the moves between full screen and card as well.
- Names, dates, counts and the ROI bars are invented for illustration.
