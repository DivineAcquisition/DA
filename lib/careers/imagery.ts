import { PAGE_ART } from '@/lib/site/corporate';
import { CAREERS_ART } from './content';

/**
 * Every image the careers site uses, with where it came from and the terms it
 * is used under, read by the image credits page. The engravings are drawn by
 * scripts/site-art/engrave.py from Metropolitan Museum of Art Open Access
 * photographs (docs/site-image-manifest.md). Credit is not legally required
 * under CC0; it is given anyway.
 */

export type CareerImage = {
  key: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Where the site shows it. */
  use: string;
  title: string;
  creator: string;
  date: string;
  medium: string;
  institution: string;
  accession: string;
  /** Smithsonian Open Access media id the file was made from. */
  mediaId?: string;
  /** The museum's record for each object. */
  recordUrls: readonly string[];
  license: 'CC0 1.0' | 'Public domain';
  /** How the file on this site differs from the source. */
  treatment: string;
};

const SMITHSONIAN_TREATMENT =
  'Downloaded from the Smithsonian Open Access dataset; cropped, converted to light line work on a transparent ground, resized and saved as WebP.';

const ENGRAVED = 'Redrawn from the museum’s photograph as engraved lines on a transparent ground, with the violet band added.';

export const CAREER_IMAGES = {
  dialogue: {
    key: 'dialogue',
    ...CAREERS_ART.dialogue,
    use: 'The opening of the careers homepage.',
    title: 'The Dialogue, after the Marble head of Epikouros and a Marble bust of a youth',
    creator: 'Unknown Roman sculptors; drawing by Divine Acquisition',
    date: 'Roman, 2nd century CE and ca. 140 CE',
    medium: 'Marble (photographs, redrawn as line work)',
    institution: 'The Metropolitan Museum of Art',
    accession: '11.90 (Epikouros)',
    recordUrls: ['https://www.metmuseum.org/art/collection/search/248475', 'https://www.metmuseum.org/art/collection/search/250675'],
    license: 'CC0 1.0',
    treatment: ENGRAVED,
  },
  measure: {
    key: 'measure',
    ...PAGE_ART.measure,
    use: 'Beside the selection process on the careers homepage.',
    title: 'The Measure, after a Marble bust of a youth',
    creator: 'Unknown Roman sculptor; drawing by Divine Acquisition',
    date: 'Roman, ca. 140 CE',
    medium: 'Marble (photograph, redrawn as line work)',
    institution: 'The Metropolitan Museum of Art',
    accession: '—',
    recordUrls: ['https://www.metmuseum.org/art/collection/search/250675'],
    license: 'CC0 1.0',
    treatment: 'Redrawn from the museum’s photograph as engraved lines on a transparent ground, with the violet arc added.',
  },
  athena: {
    key: 'athena',
    src: '/careers/athena.webp',
    width: 900,
    height: 1170,
    alt: 'Charcoal study of the head of Athena in a crested helmet, seen in profile, drawn from a classical plaster cast and rendered as pale lines on the dark page.',
    use: 'The image shown when a careers page is shared.',
    title: 'Head of Athena (from a cast)',
    creator: 'Adile Marie Osborne, student at the Cooper Union Art School',
    date: 'ca. 1895',
    medium: 'Charcoal on paper',
    institution: 'Cooper Hewitt, Smithsonian Design Museum',
    accession: '1953-31-36',
    mediaId: 'CHSDM-5300D424FEE82-000001',
    recordUrls: ['https://collection.cooperhewitt.org/view/objects/asitem/id/109101'],
    license: 'CC0 1.0',
    treatment: SMITHSONIAN_TREATMENT,
  },
} as const satisfies Record<string, CareerImage>;
