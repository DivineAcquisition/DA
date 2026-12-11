import { CAREERS_ORIGIN } from './content';
import { STATUS_META, type Position } from './positions';

/**
 * schema.org JobPosting data for a position, or null. Only a genuine active
 * vacancy (status open, with its published pay range and posting date) is
 * described as a job posting; a Talent Network, paused, closed or draft
 * position never is, because search engines would present it as a job a
 * person can be hired into today.
 */
export function jobPostingJsonLd(position: Position): Record<string, unknown> | null {
  if (!STATUS_META[position.status].activeVacancy) return null;
  if (position.compensation.kind !== 'range' || !position.postedOn) return null;

  const description = [
    `<p>${escapeHtml(position.mission)}</p>`,
    '<h3>Responsibilities</h3>',
    `<ul>${position.responsibilities.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`,
    '<h3>Required competencies</h3>',
    `<ul>${position.competencies.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`,
  ].join('');

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: position.title,
    description,
    identifier: { '@type': 'PropertyValue', name: 'Divine Acquisition', value: position.slug },
    datePosted: position.postedOn,
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Divine Acquisition',
      sameAs: 'https://divineacquisition.io',
      logo: `${CAREERS_ORIGIN}/icon-512.png`,
    },
    jobLocationType: 'TELECOMMUTE',
    directApply: true,
    url: `${CAREERS_ORIGIN}/hiring/${position.slug}`,
    baseSalary: {
      '@type': 'MonetaryAmount',
      currency: position.compensation.currency,
      value: {
        '@type': 'QuantitativeValue',
        minValue: position.compensation.min,
        maxValue: position.compensation.max,
        unitText: position.compensation.unit,
      },
    },
  };
  if (position.validThrough) data.validThrough = position.validThrough;
  if (position.engagement.employmentTypes?.length) data.employmentType = position.engagement.employmentTypes;
  if (position.engagement.applicantCountries?.length) {
    data.applicantLocationRequirements = position.engagement.applicantCountries.map((name) => ({ '@type': 'Country', name }));
  }
  return data;
}

/** JSON for a <script type="application/ld+json">, safe against a closing tag in the data. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
