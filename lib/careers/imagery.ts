/**
 * Every image on the careers site, with where it came from and the terms it is
 * used under. The careers pages, the image credits page and docs/careers-imagery.md
 * all read this list, so an image cannot be shown without its credit on record.
 *
 * The museum works are from the Smithsonian Open Access release (Cooper Hewitt,
 * Smithsonian Design Museum), designated CC0 by the Smithsonian. Each was
 * downloaded from the Smithsonian Open Access dataset, cropped, converted to
 * light line work on a transparent ground to sit on the dark page, and saved as
 * WebP. Credit is not legally required under CC0; it is given anyway.
 */

export type CareerImage = {
  key: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Short caption shown beside the image. */
  caption: string;
  title: string;
  creator: string;
  date: string;
  medium: string;
  institution: string;
  accession: string;
  /** Smithsonian Open Access media id the file was made from. */
  mediaId?: string;
  /** The museum's record for the object, where there is one. */
  recordUrl?: string;
  license: 'CC0 1.0' | 'Public domain';
  /** How the file on this site differs from the source. */
  treatment: string;
};

const SMITHSONIAN_TREATMENT =
  'Downloaded from the Smithsonian Open Access dataset; cropped, converted to light line work on a transparent ground, resized and saved as WebP.';

export const CAREER_IMAGES = {
  athena: {
    key: 'athena',
    src: '/careers/athena.webp',
    width: 900,
    height: 1170,
    alt: 'Charcoal study of the head of Athena in a crested helmet, seen in profile, drawn from a classical plaster cast and rendered as pale lines on the dark page.',
    caption: 'Athena, goddess of wisdom and craft, drawn from a classical cast.',
    title: 'Head of Athena (from a cast)',
    creator: 'Adile Marie Osborne, student at the Cooper Union Art School',
    date: 'ca. 1895',
    medium: 'Charcoal on paper',
    institution: 'Cooper Hewitt, Smithsonian Design Museum',
    accession: '1953-31-36',
    mediaId: 'CHSDM-5300D424FEE82-000001',
    recordUrl: 'https://collection.cooperhewitt.org/view/objects/asitem/id/109101',
    license: 'CC0 1.0',
    treatment: SMITHSONIAN_TREATMENT,
  },
  academy: {
    key: 'academy',
    src: '/careers/academy-of-plato.webp',
    width: 640,
    height: 1032,
    alt: 'Etching of philosophers in robes gathered in debate beneath tall trees, one gesturing as the others listen: The Academy of Plato.',
    caption: 'The Academy of Plato: inquiry as a shared discipline.',
    title: 'The Academy of Plato',
    creator: 'Salvator Rosa (Italian, 1615–1673), designer and etcher',
    date: '1662',
    medium: 'Etching and drypoint',
    institution: 'Cooper Hewitt, Smithsonian Design Museum',
    accession: '1938-88-8789',
    mediaId: 'CHSDM-86A4DD8B091F2_02-000001',
    recordUrl: 'https://collection.cooperhewitt.org/view/objects/asitem/id/69892',
    license: 'CC0 1.0',
    treatment: SMITHSONIAN_TREATMENT,
  },
  polyhedra: {
    key: 'polyhedra',
    src: '/careers/jamnitzer-polyhedra.webp',
    width: 1200,
    height: 689,
    alt: 'Two intricate geometric solids, a rhombic triacontahedron and a stellated icosahedron, each balanced on a faceted pedestal, engraved in perspective.',
    caption: 'Perspectiva Corporum Regularium: geometry made visible.',
    title: 'Plate O, Rhombic Triacontahedron and Icosahedron, from Perspectiva Corporum Regularium',
    creator: 'Wenzel Jamnitzer (German, 1508–1585), designer; Jost Amman (Swiss, 1539–1591), engraver',
    date: '1568',
    medium: 'Etching on laid paper',
    institution: 'Cooper Hewitt, Smithsonian Design Museum',
    accession: '1957-192-3-37',
    mediaId: 'CHSDM-119305_01-000001',
    recordUrl: 'https://collection.cooperhewitt.org/view/objects/asitem/id/119305',
    license: 'CC0 1.0',
    treatment: SMITHSONIAN_TREATMENT,
  },
  machines: {
    key: 'machines',
    src: '/careers/encyclopedie-machines.webp',
    width: 1200,
    height: 966,
    alt: 'Engraved cross-section of a theatre roof truss with pulleys, drums and counterweights that raise painted clouds, from the Encyclopédie of Diderot.',
    caption: 'Machines de Théâtres, from the Encyclopédie: a system documented so others can build it.',
    title: 'Machines de Théâtres (Theatrical Machinery), pl. XV, vol. 10, from the Encyclopédie',
    creator: 'Denis Diderot (French, 1713–1784), publisher; Robert Bénard (French, 1734–1772), engraver; after Radel',
    date: '1772',
    medium: 'Engraving on paper',
    institution: 'Cooper Hewitt, Smithsonian Design Museum',
    accession: '1977-86-34',
    mediaId: 'CHSDM-35CF619C02ED2-000001',
    recordUrl: 'https://collection.cooperhewitt.org/view/objects/asitem/id/157609',
    license: 'CC0 1.0',
    treatment: SMITHSONIAN_TREATMENT,
  },
  staircase: {
    key: 'staircase',
    src: '/careers/double-spiral-staircase.webp',
    width: 900,
    height: 1106,
    alt: 'Architectural drawing of a double spiral staircase in perspective elevation above its plan, two flights winding around each other without meeting.',
    caption: 'A double spiral staircase, in elevation and plan: each step considered before it is built.',
    title: 'Perspective Elevation and Plan View of a Double Spiral Staircase',
    creator: 'Adolph Bordeaux (French, active 1880–1890)',
    date: 'February 13, 1883',
    medium: 'Graphite, pen and black ink, brush and blue, grey watercolor on cream laid paper',
    institution: 'Cooper Hewitt, Smithsonian Design Museum',
    accession: '2007-53-3',
    mediaId: 'CHSDM-CHP5166',
    recordUrl: 'https://collection.cooperhewitt.org/view/objects/asitem/id/228638',
    license: 'CC0 1.0',
    treatment: SMITHSONIAN_TREATMENT,
  },
  marcus: {
    key: 'marcus',
    src: '/site/marcus-aurelius.webp',
    width: 900,
    height: 1140,
    alt: 'White line drawing of a marble bust of Marcus Aurelius, fading into the page.',
    caption: 'Marcus Aurelius: duty, disciplined judgment, and acting for the benefit of others.',
    title: 'Bust of Marcus Aurelius',
    creator: 'Photograph by Bibi Saint-Pol',
    date: 'Roman, 2nd century',
    medium: 'Marble (photograph, redrawn as line work)',
    institution: 'Glyptothek, Munich',
    accession: '—',
    license: 'Public domain',
    treatment: 'Shared with the company website (public/site/marcus-aurelius.webp), where its credit is recorded.',
  },
} as const satisfies Record<string, CareerImage>;

export type CareerImageKey = keyof typeof CAREER_IMAGES;

export function imageCredit(image: CareerImage): string {
  return `${image.title}, ${image.creator}, ${image.date}. ${image.institution}${image.accession !== '—' ? `, ${image.accession}` : ''}. ${image.license}.`;
}
