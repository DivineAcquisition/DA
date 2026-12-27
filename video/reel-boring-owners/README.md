# Boring wins, cut for business owners

58.5 seconds. The same film as `video/reel-boring` with its own `edit.json`: everything here except
the edit and the files made from it is a link to that folder. `"version": "owners"` in `edit.json`
switches `film.js` to this ending.

- Leaves out the advice for people who sell AI ("a fair price they can afford", "foot in the door").
- Ends on "Comment BUILD for your free plan", on screen only. Malik does not say it.
- The first 45 seconds match the first reel, so those rendered parts can be linked into `out/parts`.
- Cover: `call-them-back` in `video/reel-boring/covers`.

To build, prepare `video/reel-boring` first, then link `out/f`, `out/m` and `out/studio.wav` from it, and run
`python3 scripts/prep.py x --audio`, `node scripts/sfx.mjs`, `python3 scripts/mix.py`, `node scripts/render.mjs`.
