import { SDR_PROGRAM } from './legacy';
import { STATUS_META, formatCompensation, type Position, type RecruitmentStatus } from './positions';

/**
 * One row of the careers homepage's role list: the three positions and the
 * SDR Placement program, in one shape the list can filter and sort. Pay is
 * what has really been set: a published figure, or "Not yet published".
 */
export type RoleListing = {
  key: string;
  number: string;
  href: string;
  title: string;
  specialization: string;
  department: string;
  /** 1 entry to 4 lead, for the level meter and the seniority sort. */
  levelRank: 1 | 2 | 3 | 4;
  levelLabel: string;
  summary: string;
  tags: string[];
  pay: string;
  payBasis: string;
  status: RecruitmentStatus;
  statusLabel: string;
  /** The SDR Placement program leads the list, as it did before the redesign, with its walkthrough. */
  featured: boolean;
};

export function levelRank(seniority: string): RoleListing['levelRank'] {
  if (/lead|principal|head/i.test(seniority)) return 4;
  if (/senior/i.test(seniority)) return 3;
  if (/mid/i.test(seniority)) return 2;
  return 1;
}

const tagsOf = (engagement: string) =>
  engagement
    .split(' · ')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => tag.charAt(0).toUpperCase() + tag.slice(1));

export function roleListings(positions: Position[]): RoleListing[] {
  return [
    {
      key: SDR_PROGRAM.slug,
      number: SDR_PROGRAM.number,
      href: SDR_PROGRAM.href,
      title: SDR_PROGRAM.title,
      specialization: SDR_PROGRAM.specialization,
      department: SDR_PROGRAM.department,
      levelRank: 1,
      levelLabel: 'Entry',
      summary: SDR_PROGRAM.summary,
      tags: tagsOf(SDR_PROGRAM.engagement),
      pay: SDR_PROGRAM.payHeadline,
      payBasis: SDR_PROGRAM.payBasis,
      status: 'open',
      statusLabel: STATUS_META.open.label,
      featured: true,
    },
    ...positions.map((position) => ({
      key: position.slug,
      number: position.number,
      href: `/hiring/${position.slug}`,
      title: position.title,
      specialization: position.specialization,
      department: position.department,
      levelRank: levelRank(position.seniority),
      levelLabel: position.seniority,
      summary: position.mission,
      tags: tagsOf(position.engagement.summary),
      pay: formatCompensation(position.compensation),
      payBasis: position.compensation.kind === 'range' ? position.compensation.basis : 'Agreed per candidate',
      status: position.status,
      statusLabel: STATUS_META[position.status].label,
      featured: false,
    })),
  ];
}
