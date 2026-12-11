/**
 * Positions the careers site used to advertise. They are no longer published,
 * but their slugs stay resolvable and their applications stay on record, so
 * each is kept here by slug and title only. A legacy role page says plainly
 * that the position is closed and points to the current positions.
 *
 * sdr-placement is the exception: it is the Sales Operator placement program,
 * served by its own page (app/hiring/sdr-placement) and the Applicants desk.
 * It is not part of the primary careers site and is not listed there.
 */

export type LegacyRole = {
  slug: string;
  title: string;
  department: string;
};

export const LEGACY_ROLES: LegacyRole[] = [
  { slug: 'sdr-placement', title: 'SDR Placement Role', department: 'Sales' },
  { slug: 'system-integrator', title: 'Systems Architect', department: 'Operations' },
  { slug: 'media-buyer', title: 'Media Buyer', department: 'Growth' },
  { slug: 'setter', title: 'SDR / Setter', department: 'Sales' },
  { slug: 'closer', title: 'Closer', department: 'Sales' },
  { slug: 'client-success', title: 'Client Success Manager', department: 'Client Success' },
];

export function findLegacyRole(slug: string): LegacyRole | undefined {
  return LEGACY_ROLES.find((role) => role.slug === slug);
}

/** The Sales Operator placement program's monthly base, shown on its own page. */
export const SDR_MONTHLY_BASE = '$400–$600';

export const SDR_PLACEMENT_DESCRIPTION = `Get trained, certified, and placed inside a real business as a Sales Development Representative. ${SDR_MONTHLY_BASE.replace(
  '–',
  ' to ',
)} a month base, plus commission on every appointment you book. Remote, full-time, paid twice a month.`;
