'use client';

import type { ReactNode } from 'react';
import {
  AppWindow,
  Blocks,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  Cable,
  Code2,
  Compass,
  Cpu,
  FlaskConical,
  Headset,
  Layers,
  Network,
  Quote,
  RefreshCcw,
  Rocket,
  ScanSearch,
  TrendingUp,
  UserRound,
  Users,
  Workflow,
} from 'lucide-react';

import { SiteHeader, type HeaderMenu } from '@/components/site-header/site-header';
import { DISCUSS_PATH } from '@/lib/site/corporate';
import { NAV, type NavGroup, type NavIcon, type NavLink } from '@/lib/site/content';

const ICONS: Record<NavIcon, ReactNode> = {
  apps: <AppWindow className="size-[18px]" aria-hidden />,
  agents: <Bot className="size-[18px]" aria-hidden />,
  infrastructure: <Cable className="size-[18px]" aria-hidden />,
  intelligence: <Cpu className="size-[18px]" aria-hidden />,
  revenue: <TrendingUp className="size-[18px]" aria-hidden />,
  operations: <Workflow className="size-[18px]" aria-hidden />,
  workforce: <Users className="size-[18px]" aria-hidden />,
  customer: <Headset className="size-[18px]" aria-hidden />,
  organization: <Network className="size-[18px]" aria-hidden />,
  discover: <ScanSearch className="size-[18px]" aria-hidden />,
  architect: <Blocks className="size-[18px]" aria-hidden />,
  validate: <FlaskConical className="size-[18px]" aria-hidden />,
  engineer: <Code2 className="size-[18px]" aria-hidden />,
  implement: <Rocket className="size-[18px]" aria-hidden />,
  evolve: <RefreshCcw className="size-[18px]" aria-hidden />,
  philosophy: <Quote className="size-[18px]" aria-hidden />,
  founder: <UserRound className="size-[18px]" aria-hidden />,
  about: <Building2 className="size-[18px]" aria-hidden />,
  systems: <Layers className="size-[18px]" aria-hidden />,
  engineering: <Compass className="size-[18px]" aria-hidden />,
  enterprise: <Briefcase className="size-[18px]" aria-hidden />,
  reading: <BookOpen className="size-[18px]" aria-hidden />,
};

/** The corporate site's menus, from lib/site/content NAV, in the shared header's shape. */
const MENUS: HeaderMenu[] = NAV.map((group: NavGroup) => ({
  id: group.id,
  label: group.label,
  columns: [
    {
      items: group.links.map((link: NavLink) => ({
        label: link.label,
        description: link.description,
        href: link.href,
        icon: link.icon ? ICONS[link.icon] : <Layers className="size-[18px]" aria-hidden />,
        badge: link.badge,
        external: link.external,
        muted: link.muted,
      })),
    },
  ],
  footer: group.overview,
}));

/**
 * The corporate site's header: the shared site header (Selestial's pattern)
 * with the corporate menus, the wordmark and Discuss Your Project.
 */
export function SiteNav() {
  return (
    <SiteHeader
      position="fixed"
      homeHref="/"
      homeLabel="Divine Acquisition home"
      brand={
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} className="h-[22px] w-auto sm:h-6" />
      }
      menus={MENUS}
      cta={{ label: 'Discuss Your Project', href: DISCUSS_PATH, data: { 'data-cta': 'discuss', 'data-placement': 'nav' } }}
      ctaClassName="da-btn-primary font-medium text-white"
      monoClassName="da-mono"
    />
  );
}
