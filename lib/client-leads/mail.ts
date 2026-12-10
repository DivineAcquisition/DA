import { EMAIL_BRAND, escapeHtml, renderEmailHtml, textFooter, type EmailDetail } from '@/lib/email/layout';
import type { LeadLinks } from './links';
import type { ClientLead } from './payload';

/** "what_size_is_your_home" → "What size is your home". */
export function questionLabel(key: string): string {
  const words = key.replace(/_/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : key;
}

/** Facebook sends multiple-choice answers as keys: "yes,_call_me_now" → "Yes, call me now". */
export function answerText(value: string): string {
  const v = value.trim();
  if (/^true$/i.test(v)) return 'Yes';
  if (/^false$/i.test(v)) return 'No';
  if (!v.includes('_') || /\s/.test(v) || v.includes('@')) return v;
  const words = v.replace(/_+/g, ' ').replace(/\s*,\s*/g, ', ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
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
 * to, with the rest of the placed team copied. With `links`, the Call, Text and
 * Email buttons are the assignee's speed-to-lead links: each tap is recorded
 * before the phone, messages or mail app opens.
 */
export function leadLetter(input: {
  clientName: string;
  lead: ClientLead;
  assignee: { name: string } | null;
  links?: LeadLinks | null;
}) {
  const { clientName, lead, assignee } = input;
  const links = assignee ? (input.links ?? null) : null;
  const who = lead.fullName ?? ([lead.firstName, lead.lastName].filter(Boolean).join(' ') || lead.email || lead.phone || 'New lead');
  const owner = assignee?.name ?? null;
  const ownerFirst = owner?.split(/\s+/)[0] ?? null;
  const subject = `New lead: ${who}${ownerFirst ? ` — assigned to ${ownerFirst}` : ''} · ${clientName}`;
  const telHref = lead.phone ? `tel:${lead.phone.replace(/[^\d+]/g, '')}` : null;
  const phoneHref = links?.call ?? telHref;
  const emailHref = lead.email ? (links?.email ?? `mailto:${lead.email}`) : null;
  const firstName = lead.firstName ?? who.split(/\s+/)[0];

  const details: EmailDetail[] = (
    [
      { label: 'Assigned to', value: owner ?? 'Unassigned' },
      { label: 'Name', value: who },
      lead.phone ? { label: 'Phone', value: lead.phone, href: phoneHref } : null,
      lead.email ? { label: 'Email', value: lead.email, href: emailHref } : null,
      lead.city || lead.region || lead.postalCode
        ? { label: 'Area', value: [lead.city, lead.region, lead.postalCode].filter(Boolean).join(', ') }
        : null,
      ...Object.entries(lead.answers).map(([key, value]) => ({ label: questionLabel(key), value: answerText(value) })),
      { label: 'Opted in', value: receivedAt(lead.createdAt) },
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
    ...(links
      ? [
          `Speed-to-lead is timed for ${ownerFirst}: from the moment they opted in to ${ownerFirst}'s first tap on Call, Text or Email below. Reached them another way? Tap Mark contacted.`,
        ]
      : []),
  ];

  const link = (href: string, label: string) =>
    `<a href="${escapeHtml(href)}" style="color:${EMAIL_BRAND.accent};text-decoration:none;font-weight:700;">${escapeHtml(label)}</a>`;
  const extra = links
    ? [
        links.text ? link(links.text, `Text ${firstName}`) : null,
        links.email ? link(links.email, `Email ${firstName}`) : null,
        link(links.contacted ?? '', 'Mark contacted'),
      ].filter((v): v is string => Boolean(v))
    : [];
  const extraHtml = extra.length
    ? `<p style="margin:0;font-size:15px;line-height:1.8;">${extra.join('&nbsp;&nbsp;&middot;&nbsp;&nbsp;')}</p>`
    : undefined;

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
    cta: phoneHref ? { href: phoneHref, label: `Call ${firstName}` } : null,
    extraHtml,
    footer,
  });

  const text = [
    owner ? `New lead for ${ownerFirst}` : 'New lead',
    '',
    ...paragraphs,
    '',
    ...details.map((d) => `${d.label}: ${d.value}`),
    '',
    ...(links
      ? [
          ...(links.call ? [`Call: ${links.call}`] : []),
          ...(links.text ? [`Text: ${links.text}`] : []),
          ...(links.email ? [`Email: ${links.email}`] : []),
          `Mark contacted: ${links.contacted}`,
          '',
        ]
      : []),
    ...textFooter(footer),
  ].join('\n');

  return { subject, html, text };
}
