'use client';

import Link from 'next/link';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AppWindow,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  Cable,
  ChevronDown,
  Code2,
  Compass,
  Cpu,
  FlaskConical,
  Headset,
  Landmark,
  Layers,
  LineChart,
  Menu,
  Network,
  Quote,
  RefreshCcw,
  Rocket,
  ScanSearch,
  TrendingUp,
  UserRound,
  Users,
  Workflow,
  X,
} from 'lucide-react';

import { DISCUSS_PATH } from '@/lib/site/corporate';
import { NAV, type NavGroup, type NavIcon, type NavLink } from '@/lib/site/content';
import { cn } from '@/lib/utils';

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

const GROUP_ICONS: Record<NavGroup['id'], ReactNode> = {
  capabilities: <Cpu className="size-4" aria-hidden />,
  applications: <LineChart className="size-4" aria-hidden />,
  approach: <Workflow className="size-4" aria-hidden />,
  company: <Landmark className="size-4" aria-hidden />,
  insights: <BookOpen className="size-4" aria-hidden />,
};

function linkProps(link: NavLink) {
  return link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}

function DropdownItem({ link, onNavigate }: { link: NavLink; onNavigate: () => void }) {
  const body = (
    <>
      <span className="da-icon-tile mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg">
        {link.icon ? ICONS[link.icon] : <Layers className="size-[18px]" aria-hidden />}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-sm font-medium text-white">
          {link.label}
          {link.badge ? (
            <span className="da-mono rounded-full bg-[#5a23fc]/20 px-2 py-0.5 text-[9px] tracking-[0.14em] text-[#c3b6fe] uppercase">{link.badge}</span>
          ) : null}
          {link.external ? <ArrowUpRight className="size-3.5 text-white/40" aria-hidden /> : null}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug text-white/50">{link.description}</span>
      </span>
    </>
  );
  if (link.muted) {
    return <div className="flex items-start gap-3 rounded-xl p-3 opacity-60">{body}</div>;
  }
  return (
    <a
      href={link.href}
      {...linkProps(link)}
      onClick={onNavigate}
      className="flex items-start gap-3 rounded-xl p-3 outline-none transition-colors hover:bg-[#211c30] focus-visible:bg-[#251f36]"
    >
      {body}
    </a>
  );
}

function Dropdown({
  group,
  open,
  onOpen,
  onClose,
}: {
  group: NavGroup;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const panelId = useId();
  const closeTimer = useRef<number | undefined>(undefined);
  const wide = group.links.length > 4;

  const hoverOpen = (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    window.clearTimeout(closeTimer.current);
    onOpen();
  };
  const hoverClose = (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    closeTimer.current = window.setTimeout(onClose, 140);
  };

  return (
    <div className="relative" onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? onClose() : onOpen())}
        className={cn(
          'flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#9a88fc] xl:px-3.5',
          open ? 'bg-[#28223a] text-white' : 'text-white/75 hover:text-white',
        )}
      >
        {group.label}
        <ChevronDown className={cn('size-3.5 transition-transform duration-200', open && 'rotate-180')} aria-hidden />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.2, 0.7, 0.2, 1] }}
            className="absolute top-full left-1/2 z-50 -translate-x-1/2 pt-3"
          >
            <div className="da-hairline-top overflow-hidden rounded-2xl border border-[#9a88fc]/20 bg-[#13111c] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9),0_0_60px_-30px_rgba(90,35,252,0.6)]">
              <div className={cn('p-2', wide ? 'grid w-[600px] grid-cols-2 gap-1' : 'w-[400px]')}>
                {group.links.map((link) => (
                  <DropdownItem key={link.label} link={link} onNavigate={onClose} />
                ))}
              </div>
              <a
                href={group.overview.href}
                onClick={onClose}
                className="flex items-center justify-between border-t border-[#9a88fc]/15 bg-[#17141f] px-5 py-3 text-sm text-[#dcd3ff] outline-none transition-colors hover:bg-[#1e1a2c] focus-visible:bg-[#1e1a2c]"
              >
                <span className="da-mono text-[11px] tracking-[0.14em] uppercase">{group.overview.label}</span>
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function MobileGroup({ group, onNavigate }: { group: NavGroup; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="border-b border-[#9a88fc]/12">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 px-1 py-4 text-left text-base font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
      >
        <span className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#1c1828] text-[#c3b6fe]">{GROUP_ICONS[group.id]}</span>
          {group.label}
        </span>
        <ChevronDown className={cn('size-4 text-white/50 transition-transform duration-200', open && 'rotate-180')} aria-hidden />
      </button>
      <div id={panelId} hidden={!open} className="pb-3">
        <div className="space-y-1">
          {group.links.map((link) => (
            <DropdownItem key={link.label} link={link} onNavigate={onNavigate} />
          ))}
        </div>
        <a
          href={group.overview.href}
          onClick={onNavigate}
          className="da-mono mt-2 flex items-center gap-2 px-3 py-2 text-[11px] tracking-[0.14em] text-[#c3b6fe] uppercase"
        >
          {group.overview.label}
          <ArrowRight className="size-3.5" aria-hidden />
        </a>
      </div>
    </div>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-40 overflow-y-auto bg-[#0b0a11] px-4 pt-24 pb-10 lg:hidden"
    >
      <nav aria-label="Mobile" className="mx-auto max-w-md">
        {NAV.map((group) => (
          <MobileGroup key={group.id} group={group} onNavigate={onClose} />
        ))}
        <a
          href={DISCUSS_PATH}
          data-cta="discuss"
          data-placement="nav-mobile"
          className="da-btn-primary mt-8 flex h-12 items-center justify-center rounded-xl text-[15px] font-medium text-white"
        >
          <span className="relative z-[1]">Discuss Your Project</span>
        </a>
      </nav>
    </motion.div>
  );
}

export function SiteNav() {
  const [open, setOpen] = useState<NavGroup['id'] | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(null);
        setMobile(false);
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(event.target as Node)) setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = mobile ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [mobile]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          ref={barRef}
          className={cn(
            'mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-3 rounded-2xl pr-2 pl-4 transition-all duration-300 sm:pl-5',
            scrolled || mobile
              ? 'border border-[#9a88fc]/15 bg-[#12101a]/90 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl'
              : 'border border-transparent',
          )}
        >
          <Link href="/" aria-label="Divine Acquisition home" className="flex shrink-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/brand/da-wordmark.png" alt="Divine Acquisition" width={900} height={138} className="h-[22px] w-auto sm:h-6" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {NAV.map((group) => (
              <Dropdown
                key={group.id}
                group={group}
                open={open === group.id}
                onOpen={() => setOpen(group.id)}
                onClose={() => setOpen((current) => (current === group.id ? null : current))}
              />
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={DISCUSS_PATH}
              data-cta="discuss"
              data-placement="nav"
              className="da-btn-primary hidden h-10 items-center rounded-xl px-4 text-sm font-medium whitespace-nowrap text-white sm:inline-flex"
            >
              <span className="relative z-[1]">Discuss Your Project</span>
            </a>
            <button
              type="button"
              aria-label={mobile ? 'Close menu' : 'Open menu'}
              aria-expanded={mobile}
              onClick={() => setMobile((value) => !value)}
              className="flex size-10 items-center justify-center rounded-xl text-white/80 outline-none hover:bg-[#251f36] focus-visible:ring-2 focus-visible:ring-[#9a88fc] lg:hidden"
            >
              {mobile ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>{mobile ? <MobileMenu onClose={() => setMobile(false)} /> : null}</AnimatePresence>
    </>
  );
}
