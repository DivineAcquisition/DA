# Company site image manifest

Artwork for divineacquisition.io (`app/site`). The pages show the original plates below. The editorial works that came before them are no longer on any page; their files (`public/site/editorial/`) and registry (`lib/site/imagery.ts`) are kept.

## Licence

Every work below is in the **public domain**. The Metropolitan Museum of Art releases images of public-domain works in its collection under its Open Access policy as **Creative Commons Zero (CC0)**: they may be copied, modified and used commercially without permission or fee. Attribution is not required, and the plates are new drawings; this file records what each was drawn after.

- The Met Open Access policy: https://www.metmuseum.org/policies/image-resources
- Each row's object page shows "Public Domain" and the Open Access badge. Each was checked through the collection API on 2026-12-11, and `isPublicDomain` was `true` for every work listed.

No image is hotlinked. Each file was downloaded from the Met's `primaryImage` URL, then cropped, graded and exported to WebP locally (see Treatment below).

## Works

| File | Work | Artist / maker | Date | Met object | Credit line (Met) | Formerly on |
|---|---|---|---|---|---|---|
| `aristotle-homer.webp` | Aristotle with a Bust of Homer | Rembrandt van Rijn | 1653 | [437394](https://www.metmuseum.org/art/collection/search/437394), acc. 61.198 | Purchase, special contributions and funds given or bequeathed by friends of the Museum, 1961 | Home §02 Perspective |
| `death-of-socrates.webp` | The Death of Socrates | Jacques-Louis David | 1787 | [436105](https://www.metmuseum.org/art/collection/search/436105), acc. 31.45 | Catharine Lorillard Wolfe Collection, Wolfe Fund, 1931 | Philosophy page, home §09 |
| `school-of-athens.webp` | The School of Athens, after the fresco by Raphael | Giovanni Volpato | ca. 1781 | [716834](https://www.metmuseum.org/art/collection/search/716834), acc. 35.85.45 | Gift of Lucy Chauncey, in memory of her father, Henry Chauncey, 1935 | Insights, home §11 |
| `school-of-athens-group.webp` | The Group, from Raphael's "The School of Athens" | Agostino Veneziano | 1523 | [342969](https://www.metmuseum.org/art/collection/search/342969), acc. 49.97.171 | The Elisha Whittelsey Collection, The Elisha Whittelsey Fund, 1949 | About page |
| `melencolia.webp` | Melencolia I | Albrecht Dürer | 1514 | [336228](https://www.metmuseum.org/art/collection/search/336228), acc. 43.106.1 | Harris Brisbane Dick Fund, 1943 | Principle II · Innovation |
| `divina-proportione.webp` | Divina proportione (constructed capital M) | Luca Pacioli; the Met catalogues the volume under Leonardo da Vinci, who illustrated it | 1509 | [336656](https://www.metmuseum.org/art/collection/search/336656), acc. 19.50 | Rogers Fund, 1919 | Home §06 Architecture, Capabilities |
| `carceri-round-tower.webp` | The Round Tower, from "Carceri d'invenzione" | Giovanni Battista Piranesi | ca. 1749–50 | [337725](https://www.metmuseum.org/art/collection/search/337725), acc. 37.45.3(27) | Harris Brisbane Dick Fund, 1937 | Home §03 Challenge, Applications |
| `carceri-giant-wheel.webp` | The Giant Wheel, from "Carceri d'invenzione" | Giovanni Battista Piranesi | ca. 1749–50 | [362675](https://www.metmuseum.org/art/collection/search/362675), acc. 37.45.3(26) | Harris Brisbane Dick Fund, 1937 | Principle III · Value, Approach |
| `sangallo-temple.webp` | Temple Types: in Antis and Prostyle (Vitruvius, Book 3, ch. 2) | Sangallo family | 1530–45 | [383095](https://www.metmuseum.org/art/collection/search/383095), acc. 2008.105.2 | Purchase, Bequest of W. Gedney Beatty, by exchange, 2008 | Principle IV · Exclusivity |

Already in the repository:

| File | Work | Source | Licence | Used on |
|---|---|---|---|---|
| `public/site/marcus-aurelius.webp` | Bust of Marcus Aurelius, Glyptothek, Munich (line drawing derived from photograph) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Marcus_Aurelius_Glyptothek_Munich.jpg), photo by Bibi Saint-Pol | Public domain (re-checked 2026-12-11) | Formerly Principle I · Devotion |
| `public/site/malik-sannie.webp` | Founder portrait | Divine Acquisition | Company-owned, approved | Founder |

## Original plates

Drawn for the site by `scripts/site-art/engrave.py` and saved in `public/site/art/`. They are new works: the script reads the light and form of a marble from a photograph, grows engraved lines along that form, and paints a violet band over it. Nothing of the photograph itself is shown.

| File | Plate | Drawn after (Met Open Access, CC0) | Used on |
|---|---|---|---|
| `two-faces.webp` | **Two Faces.** Janus, one face toward who is arriving (acquisition), one toward the work inside (operations), joined by one band | [Marble bust of a youth](https://www.metmuseum.org/art/collection/search/250675), Roman, ca. 140 CE, and [Marble head of Epikouros](https://www.metmuseum.org/art/collection/search/248475), acc. 11.90, Roman, 2nd century CE | Home, Solutions; share image `public/site/og-home.jpg` |
| `the-veil.webp` | **The Veil.** A philosopher whose blindfold is slipping from one eye, beside "See what we would build before you commit." | Marble head of Epikouros, as above | Home, Our process; About |
| `the-dialogue.webp` | **The Dialogue.** The philosopher and the youth face to face, joined at the brow by one band | Marble head of Epikouros and Marble bust of a youth, as above | Careers homepage |
| `the-measure.webp` | **The Measure.** A youth in profile inside one drawn arc | Marble bust of a youth, as above | Approach, careers homepage |
| `the-teacher.webp` | **The Teacher.** Antoninus Pius, whom Marcus Aurelius thanks in Meditations, book 1 | [Marble portrait of the emperor Antoninus Pius](https://www.metmuseum.org/art/collection/search/253386), acc. 33.11.3, Roman, ca. 138–161 CE | Philosophy |

The photographs came from the Met's public bucket (`gcs-public-data--met`), where every image of these objects is marked `isOasc: true` (checked 2027-01-01). To redraw: `python3 scripts/site-art/engrave.py <plate>`, where the plate is `janus`, `veil`, `dialogue`, `measure` or `teacher`.

Instagram posts and stories are laid out from the same plates by `scripts/site-art/instagram.mjs`; its header has the commands.

Plates drawn only for social posts (not stored in the repository; `engrave.py <plate> <out dir>` redraws them). Each work is marked public domain in the Met's Open Access catalogue (checked 2027-01-02).

| Plate | Subject | Drawn after (Met Open Access, CC0) |
|---|---|---|
| `devotion` | Faustina the Younger, wife of Marcus Aurelius; the veil is violet | [Marble portrait of the Empress Faustina the Younger](https://www.metmuseum.org/art/collection/search/255868), acc. 1986.40, ca. 161–180 CE |
| `innovation` | Athena, goddess of craft and wisdom; the crown | [Marble head of Athena](https://www.metmuseum.org/art/collection/search/248642), acc. 12.157, ca. 27 BCE–68 CE |
| `value` | Hermes, god of commerce; the headband | [Marble statue of Hermes](https://www.metmuseum.org/art/collection/search/254925), acc. 56.234.15, 1st or 2nd century CE |
| `exclusivity` | Zeus Ammon; the horn | [Marble head of Zeus Ammon](https://www.metmuseum.org/art/collection/search/257864), acc. 2012.22, ca. 120–160 CE |
| `philosopher` | A philosopher inside a halo | [Marble head of a philosopher](https://www.metmuseum.org/art/collection/search/252887), acc. 26.269, 1st or 2nd century CE |
| `judgment` | Demosthenes, blindfolded | [Marble head of Demosthenes](https://www.metmuseum.org/art/collection/search/257882), acc. 2012.479.9, 2nd century CE |
| `discipline` | Hercules; the knot of the lion skin | [Marble statue of a bearded Hercules](https://www.metmuseum.org/art/collection/search/247001), acc. 03.12.14, 68–98 CE |

## Treatment

- **Paintings** (Rembrandt, David): colour kept. Slight contrast lift and 8% darkening. Shadows are toned toward deep violet (#28165a at ≤35%). A faint grain is baked in.
- **Engravings, etchings, woodcuts and drawings**: converted to greyscale and lightly softened (Gaussian 0.9px, to keep the file sizes sane). The tones are then inverted, so the ink becomes light line work on a dark ground. A gamma curve pushes mid-tones down. A violet duotone is applied (#0B0A11 → #5440AA → #D6CCFF). Crops remove plate borders and lettering margins where noted. The credit line says "Tonally inverted" so the treatment is disclosed.
- On the page, a CSS vignette and grain finish each image (`.da-editorial` in `app/site/site.css`).
- Export: WebP, 1000–1800px on the long edge, quality 58–80. `next/image` serves responsive sizes from these sources.

## Sources that were tried and not used

- **Wikimedia Commons API**: returned HTTP 429 to automated search from the build environment, so no Codex Atlanticus or other Leonardo machine drawings were downloaded. The Pacioli/Leonardo *Divina proportione* plate stands in for "Renaissance studies of structure".
- **Art Institute of Chicago API**: search requests returned no data from the build environment.

Nothing was fabricated or hotlinked in their place.

## Captions and quotations

Captions say what each work shows. No quotation is attributed to Socrates, Plato, Aristotle or Marcus Aurelius anywhere on the site.

## Logo art for Instagram and YouTube

`scripts/site-art/logo.py` engraves the company's own logo and `logo-layouts.mjs` lays out the posts, profile picture and channel banners. The shapes in `scripts/site-art/brand/` were taken unchanged from the brand files supplied on 2027-01-02. The banner with sculptures uses the `value` and `innovation` plates above (Athena is mirrored).
