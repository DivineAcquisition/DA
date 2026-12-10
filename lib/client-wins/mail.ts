import { renderEmailHtml, textFooter, type EmailDetail } from '@/lib/email/layout';
import type { ClientWin } from './payload';

const usd = (n: number | null) =>
  n === null ? null : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function prettyDate(iso: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function titleCase(value: string | null): string | null {
  if (!value) return null;
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function source(win: ClientWin): string {
  const a = win.attribution;
  const parts = [a.utm_source, a.utm_medium, a.utm_campaign].filter((p): p is string => typeof p === 'string' && !!p);
  if (parts.length) return parts.join(' / ');
  if (a.facebook_lead_id) return 'Facebook lead form';
  if (a.meta_click === true) return 'Meta ad click';
  if (win.channel === 'internal') return 'Booked by the team';
  return win.channel === 'web' ? 'Website (no campaign tag)' : titleCase(win.channel) ?? 'Unknown';
}

/** The internal win email for every operator placed on the client. */
export function winLetter(input: { clientName: string; win: ClientWin }) {
  const { clientName, win } = input;
  const amount = usd(win.amount);
  const service = win.service ?? titleCase(win.serviceType) ?? 'Cleaning';
  const subject = `Win: ${service}${amount ? ` · ${amount}` : ''} — ${clientName}`;
  const first = win.customerName?.split(/\s+/)[0] ?? 'A customer';

  const details: EmailDetail[] = (
    [
      { label: 'Customer', value: win.customerName ?? '—' },
      win.customerPhone ? { label: 'Phone', value: win.customerPhone, href: `tel:${win.customerPhone.replace(/[^\d+]/g, '')}` } : null,
      win.customerEmail ? { label: 'Email', value: win.customerEmail, href: `mailto:${win.customerEmail}` } : null,
      { label: 'Service', value: [service, win.homeSize].filter(Boolean).join(' · ') },
      win.frequency ? { label: 'Frequency', value: titleCase(win.frequency) ?? win.frequency } : null,
      amount ? { label: 'Booking value', value: amount } : null,
      win.collected !== null ? { label: 'Collected today', value: usd(win.collected) ?? '' } : null,
      win.serviceDate ? { label: 'Clean date', value: [prettyDate(win.serviceDate), win.serviceWindow].filter(Boolean).join(', ') } : null,
      win.city || win.postalCode ? { label: 'Area', value: [win.city, win.region, win.postalCode].filter(Boolean).join(', ') } : null,
      win.reference ? { label: 'Booking ref', value: win.reference } : null,
      { label: 'Source', value: source(win) },
      win.promoCode ? { label: 'Promo', value: win.promoCode } : null,
    ] as Array<EmailDetail | null>
  ).filter((d): d is EmailDetail => d !== null);

  const paragraphs = [
    `${first} just paid for ${service.toLowerCase().startsWith('a ') ? service : `a ${service}`} with ${clientName}${amount ? ` (${amount})` : ''}.`,
    win.isRecurring
      ? 'This is a recurring plan, so it keeps paying after the first clean.'
      : 'One-time clean — a good candidate for a recurring plan after the visit.',
  ];

  const footer = {
    reason: `You received this because you are a Sales Operator placed with ${clientName}. Every paid booking on the account is sent to the whole team.`,
  };

  const html = renderEmailHtml({
    subject,
    preheader: paragraphs[0],
    eyebrow: `${clientName} · New win`,
    title: 'A booking just got paid',
    paragraphs,
    details,
    footer,
  });

  const text = [
    'A booking just got paid',
    '',
    ...paragraphs,
    '',
    ...details.map((d) => `${d.label}: ${d.value}`),
    '',
    ...textFooter(footer),
  ].join('\n');

  return { subject, html, text };
}
