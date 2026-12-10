import { renderEmailHtml, textFooter, type EmailDetail } from '@/lib/email/layout';
import type { ClientLead } from './payload';

/** "what_size_is_your_home" → "What size is your home". */
export function questionLabel(key: string): string {
  const words = key.replace(/_/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : key;
}

function receivedAt(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/Chicago',
    timeZoneName: 'short',
  });
}

/**
 * The internal new-lead email: addressed to the operator the lead is assigned
 * to, with the rest of the placed team copied.
 */
export function leadLetter(input: { clientName: string; lead: ClientLead; assignee: { name: string } | null }) {
  const { clientName, lead, assignee } = input;
  const who = lead.fullName ?? ([lead.firstName, lead.lastName].filter(Boolean).join(' ') || lead.email || lead.phone || 'New lead');
  const owner = assignee?.name ?? null;
  const ownerFirst = owner?.split(/\s+/)[0] ?? null;
  const subject = `New lead: ${who}${ownerFirst ? ` — assigned to ${ownerFirst}` : ''} · ${clientName}`;
  const phoneHref = lead.phone ? `tel:${lead.phone.replace(/[^\d+]/g, '')}` : null;

  const details: EmailDetail[] = (
    [
      { label: 'Assigned to', value: owner ?? 'Unassigned' },
      { label: 'Name', value: who },
      lead.phone ? { label: 'Phone', value: lead.phone, href: phoneHref } : null,
      lead.email ? { label: 'Email', value: lead.email, href: `mailto:${lead.email}` } : null,
      lead.city || lead.region || lead.postalCode
        ? { label: 'Area', value: [lead.city, lead.region, lead.postalCode].filter(Boolean).join(', ') }
        : null,
      ...Object.entries(lead.answers).map(([key, value]) => ({ label: questionLabel(key), value })),
      { label: 'Came in', value: receivedAt(lead.createdAt) },
      lead.campaignName ? { label: 'Campaign', value: lead.campaignName } : null,
      lead.adsetName ? { label: 'Ad set', value: lead.adsetName } : null,
      lead.adName ? { label: 'Ad', value: lead.adName } : null,
      lead.formName ? { label: 'Form', value: lead.formName } : null,
      lead.isOrganic === true ? { label: 'Paid or organic', value: 'Organic' } : null,
    ] as Array<EmailDetail | null>
  ).filter((d): d is EmailDetail => d !== null);

  const paragraphs = [
    `${who} just filled in a ${clientName} Facebook lead form.`,
    owner
      ? `${owner} owns this lead: reach out now — the first few minutes decide most bookings. Everyone else is copied for visibility.`
      : 'No Sales Operator is placed on this account right now, so nobody owns this lead yet.',
  ];

  const footer = {
    reason: `You received this because you are a Sales Operator placed with ${clientName}. Every new lead is assigned to one operator in turn and sent to the whole team.`,
  };

  const html = renderEmailHtml({
    subject,
    preheader: paragraphs[0],
    eyebrow: `${clientName} · New lead`,
    title: owner ? `New lead for ${ownerFirst}` : 'New lead',
    paragraphs,
    details,
    cta: phoneHref ? { href: phoneHref, label: `Call ${lead.firstName ?? who.split(/\s+/)[0]}` } : null,
    footer,
  });

  const text = [
    owner ? `New lead for ${ownerFirst}` : 'New lead',
    '',
    ...paragraphs,
    '',
    ...details.map((d) => `${d.label}: ${d.value}`),
    '',
    ...textFooter(footer),
  ].join('\n');

  return { subject, html, text };
}
