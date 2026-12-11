/**
 * Editorial imagery for the company site. Every work here is in the public
 * domain and was downloaded from The Metropolitan Museum of Art's Open Access
 * collection (CC0), except Marcus Aurelius, which was already in the repo.
 * docs/site-image-manifest.md records the source, licence and treatment of
 * each file. The files live in public/site/editorial/ (WebP, graded locally).
 *
 * Captions describe what is shown. They never attribute a quotation to a
 * historical figure.
 */

export type EditorialImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Short line under the image: what the work is. */
  caption: string;
  /** Attribution line kept with the image wherever it appears. */
  credit: string;
  /** The museum's page for the work. */
  source: string;
  /** Engravings are shown tonally inverted with a violet duotone; paintings keep their colour. */
  treatment: 'inverted-duotone' | 'graded' | 'line-drawing';
  /** Focal point (CSS object-position) when the work is cropped to a fixed ratio. */
  focus?: string;
};

const MET = 'The Metropolitan Museum of Art, Open Access (CC0)';

export const IMAGERY = {
  aristotle: {
    src: '/site/editorial/aristotle-homer.webp',
    width: 1400,
    height: 1717,
    alt: 'Rembrandt’s painting of Aristotle in a dark studio, his hand resting on a marble bust of Homer, lit from the left.',
    caption: 'Rembrandt, Aristotle with a Bust of Homer, 1653.',
    credit: `Rembrandt van Rijn, Aristotle with a Bust of Homer (1653), oil on canvas. ${MET}.`,
    source: 'https://www.metmuseum.org/art/collection/search/437394',
    treatment: 'graded',
  },
  socrates: {
    src: '/site/editorial/death-of-socrates.webp',
    width: 1800,
    height: 1161,
    alt: 'Jacques-Louis David’s painting of Socrates seated on his bed, one hand raised mid-argument, surrounded by grieving students.',
    caption: 'Jacques-Louis David, The Death of Socrates, 1787.',
    credit: `Jacques-Louis David, The Death of Socrates (1787), oil on canvas. ${MET}.`,
    source: 'https://www.metmuseum.org/art/collection/search/436105',
    treatment: 'graded',
  },
  schoolOfAthens: {
    src: '/site/editorial/school-of-athens.webp',
    width: 1500,
    height: 882,
    alt: 'Engraving of Raphael’s School of Athens: philosophers gathered beneath a receding sequence of vaulted arches, shown as pale line work on a dark ground.',
    caption: 'Giovanni Volpato, The School of Athens, after Raphael, ca. 1781.',
    credit: `Giovanni Volpato, The School of Athens, after the fresco by Raphael (ca. 1781), engraving and etching. ${MET}. Tonally inverted.`,
    source: 'https://www.metmuseum.org/art/collection/search/716834',
    treatment: 'inverted-duotone',
  },
  schoolOfAthensGroup: {
    src: '/site/editorial/school-of-athens-group.webp',
    width: 1100,
    height: 1490,
    alt: 'Engraved detail from Raphael’s School of Athens: a seated scholar writes in a book while others lean in to read over his shoulder.',
    caption: 'Agostino Veneziano, The Group, from Raphael’s School of Athens, 1523.',
    credit: `Agostino Veneziano, The Group, from Raphael’s “The School of Athens” (1523), engraving. ${MET}. Tonally inverted.`,
    source: 'https://www.metmuseum.org/art/collection/search/342969',
    treatment: 'inverted-duotone',
  },
  melencolia: {
    src: '/site/editorial/melencolia.webp',
    width: 1100,
    height: 1404,
    alt: 'Dürer’s engraving Melencolia I: a winged figure sits among geometric instruments, a polyhedron, a sphere, a magic square and a ladder.',
    caption: 'Albrecht Dürer, Melencolia I, 1514.',
    credit: `Albrecht Dürer, Melencolia I (1514), engraving. ${MET}. Tonally inverted.`,
    source: 'https://www.metmuseum.org/art/collection/search/336228',
    treatment: 'inverted-duotone',
  },
  divinaProportione: {
    src: '/site/editorial/divina-proportione.webp',
    width: 1100,
    height: 932,
    alt: 'A capital letter M constructed with compass arcs and ruled lines, from a Renaissance treatise on proportion.',
    caption: 'Constructed capital M, from Luca Pacioli’s Divina proportione, Venice, 1509.',
    credit: `Divina proportione (Venice, 1509), Luca Pacioli’s treatise illustrated by Leonardo da Vinci; woodcut. ${MET}. Tonally inverted.`,
    source: 'https://www.metmuseum.org/art/collection/search/336656',
    treatment: 'inverted-duotone',
  },
  carceriTower: {
    src: '/site/editorial/carceri-round-tower.webp',
    width: 1000,
    height: 1330,
    alt: 'Piranesi’s etching of an imaginary prison: stairways, bridges and galleries interlock around a massive round tower.',
    caption: 'Giovanni Battista Piranesi, The Round Tower, from the Carceri d’invenzione, ca. 1749–50.',
    credit: `Giovanni Battista Piranesi, The Round Tower, from “Carceri d’invenzione” (ca. 1749–50), etching and engraving. ${MET}. Tonally inverted.`,
    source: 'https://www.metmuseum.org/art/collection/search/337725',
    treatment: 'inverted-duotone',
  },
  carceriWheel: {
    src: '/site/editorial/carceri-giant-wheel.webp',
    width: 1000,
    height: 1370,
    alt: 'Piranesi’s etching of a vast vaulted interior dominated by a giant wheel, with beams, ropes and figures below.',
    caption: 'Giovanni Battista Piranesi, The Giant Wheel, from the Carceri d’invenzione, ca. 1749–50.',
    credit: `Giovanni Battista Piranesi, The Giant Wheel, from “Carceri d’invenzione” (ca. 1749–50), etching and engraving. ${MET}. Tonally inverted.`,
    source: 'https://www.metmuseum.org/art/collection/search/362675',
    treatment: 'inverted-duotone',
  },
  sangallo: {
    src: '/site/editorial/sangallo-temple.webp',
    width: 1100,
    height: 710,
    alt: 'A Renaissance pen drawing of a prostyle temple in elevation, with columns, pediment and measured bays.',
    caption: 'Sangallo family, Temple types after Vitruvius, 1530–45.',
    credit: `Sangallo family, Temple Types: in Antis and Prostyle (Vitruvius, Book 3, Chapter 2), 1530–45, pen and ink. ${MET}. Tonally inverted.`,
    source: 'https://www.metmuseum.org/art/collection/search/383095',
    treatment: 'inverted-duotone',
    focus: '14% 62%',
  },
  marcusAurelius: {
    src: '/site/marcus-aurelius.webp',
    width: 900,
    height: 1140,
    alt: 'White line drawing of a marble bust of Marcus Aurelius, fading into the page.',
    caption: 'Bust of Marcus Aurelius, Glyptothek, Munich.',
    credit: 'Bust of Marcus Aurelius, Glyptothek Munich. Photo: Bibi Saint-Pol, public domain. Rendered as a line drawing.',
    source: 'https://commons.wikimedia.org/wiki/File:Marcus_Aurelius_Glyptothek_Munich.jpg',
    treatment: 'line-drawing',
  },
} as const satisfies Record<string, EditorialImage>;

export type ImageKey = keyof typeof IMAGERY;
