'use client';

import type { ReactNode } from 'react';
import { BookOpen, Building2, Code2, Compass, Cpu, Handshake, Headset, Image as ImageIcon, Layers, ListChecks, Network, Quote, ShieldCheck, UserRound } from 'lucide-react';
import { SiteHeader, type HeaderMenu } from '@/components/site-header/site-header';
import { btnPrimary } from './tokens';

/*
 * The careers site's header: the shared site header (Selestial's pattern) with
 * the careers menus. Role names, statuses and links are worked out on the
 * server (CareersHeader) so a status override shows here too.
 */

export type NavRole = { slug: string; title: string; href: string; description: string; badge: string };

const ROLE_ICONS: Record<string, ReactNode> = {
  'ai-solutions-consultant': <Handshake className="size-[18px]" aria-hidden />,
  'applied-ai-engineer': <Cpu className="size-[18px]" aria-hidden />,
  'full-stack-engineer': <Code2 className="size-[18px]" aria-hidden />,
  'sdr-placement': <Headset className="size-[18px]" aria-hidden />,
};

function menus(roles: NavRole[]): HeaderMenu[] {
  return [
    {
      id: 'roles',
      label: 'Roles',
      sections: ['opportunities'],
      columns: [
        {
          items: roles.map((role) => ({
            label: role.title,
            description: role.description,
            href: role.href,
            badge: role.badge,
            icon: ROLE_ICONS[role.slug] ?? <Layers className="size-[18px]" aria-hidden />,
          })),
        },
      ],
      footer: { label: 'All roles and pay', href: '/hiring#opportunities' },
    },
    {
      id: 'work',
      label: 'How we work',
      sections: ['philosophy', 'architecture', 'standards'],
      columns: [
        {
          items: [
            { label: 'Philosophy', description: 'What we believe intelligent systems should do for a business.', href: '/hiring#philosophy', icon: <Quote className="size-[18px]" aria-hidden /> },
            { label: 'How the work fits together', description: 'Six stages from discovery to implementation, and who leads each.', href: '/hiring#architecture', icon: <Network className="size-[18px]" aria-hidden /> },
            { label: 'Engineering standards', description: 'How we expect the work to be done.', href: '/hiring#standards', icon: <ShieldCheck className="size-[18px]" aria-hidden /> },
          ],
        },
      ],
    },
    {
      id: 'joining',
      label: 'Joining',
      sections: ['process', 'faq'],
      columns: [
        {
          items: [
            { label: 'Selection process', description: 'Every step from your submission to a decision.', href: '/hiring#process', icon: <ListChecks className="size-[18px]" aria-hidden /> },
            { label: 'Questions', description: 'What candidates ask us, answered plainly.', href: '/hiring#faq', icon: <BookOpen className="size-[18px]" aria-hidden /> },
            { label: 'Image credits', description: 'The public-domain artwork on this site and where it comes from.', href: '/hiring/credits', icon: <ImageIcon className="size-[18px]" aria-hidden /> },
          ],
        },
      ],
    },
    {
      id: 'company',
      label: 'Company',
      columns: [
        {
          items: [
            { label: 'Divine Acquisition', description: 'Custom AI engineering and implementation.', href: 'https://divineacquisition.io', external: true, icon: <Building2 className="size-[18px]" aria-hidden /> },
            { label: 'Our philosophy', description: 'The thinking behind the firm.', href: 'https://divineacquisition.io/philosophy', external: true, icon: <Compass className="size-[18px]" aria-hidden /> },
            { label: 'Founder', description: 'Who started Divine Acquisition, and why.', href: 'https://divineacquisition.io/founder', external: true, icon: <UserRound className="size-[18px]" aria-hidden /> },
          ],
        },
      ],
    },
  ];
}

export function CareersNav({ brand, roles, action, home }: { brand: ReactNode; roles: NavRole[]; action: { href: string; label: string }; home: boolean }) {
  return (
    <SiteHeader
      homeHref="/hiring"
      homeLabel="Divine Acquisition careers"
      brand={brand}
      menus={menus(roles)}
      cta={action}
      trackSections={home}
      ctaClassName={`${btnPrimary} !h-10 !px-4 !text-sm`}
      monoClassName="c-mono"
    />
  );
}
