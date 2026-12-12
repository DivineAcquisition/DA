'use client';

/**
 * The public sites' header, after Selestial's site header: a floating bar that
 * turns to frosted glass once the page scrolls; menus that open on hover with
 * a mouse and on click or Enter everywhere, each item with an icon and a line
 * of description; a full-screen menu on phones. On a home page it marks the
 * section being read. Escape and a click outside close any menu, focus returns
 * to the button that opened it, and nothing moves for people who ask for
 * reduced motion.
 *
 * Shared by the corporate site (app/site) and the careers site (app/hiring).
 * Each passes its own menus, brand and call to action; the dark palette is
 * the one both sites already use.
 */
import Link from 'next/link';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type HeaderItem = {
  label: string;
  description: string;
  href: string;
  icon?: ReactNode;
  badge?: string;
  /** Opens another site, in a new tab. */
  external?: boolean;
  /** Shown but not clickable, e.g. a page that is not live yet. */
  muted?: boolean;
};

export type HeaderMenu = {
  id: string;
  label: string;
  columns: Array<{ title?: string; items: HeaderItem[] }>;
  footer?: { label: string; href: string };
  /** Section ids on the home page that belong to this menu, for the "you are here" dot. */
  sections?: string[];
};

export type HeaderLink = { label: string; href: string; section?: string };

export type SiteHeaderProps = {
  brand: ReactNode;
  homeHref: string;
  homeLabel: string;
  menus: HeaderMenu[];
  /** Plain links after the menus, like Selestial's Pricing. */
  links?: HeaderLink[];
  cta: { label: string; href: string; data?: Record<`data-${string}`, string> };
  /** A quieter link beside the call to action, like Selestial's Sign in. */
  secondary?: { label: string; href: string };
  /** fixed for pages that pad for the header themselves; sticky keeps it in the flow. */
  position?: 'fixed' | 'sticky';
  /** Mark the home section in view. Only on a page that has those sections. */
  trackSections?: boolean;
  /** The site's primary button and mono label classes. */
  ctaClassName: string;
  monoClassName: string;
};

const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]';

/** In-page, external and cross-host links are plain anchors so the browser scrolls or leaves; the rest use the router. */
const plainHref = (href: string) => href.includes('#') || /^(https?:|mailto:|tel:)/.test(href);

type SmartLinkProps = {
  href: string;
  external?: boolean;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
  'aria-current'?: 'location';
} & { [key: `data-${string}`]: string };

function SmartLink({ href, external, className, onClick, children, ...rest }: SmartLinkProps) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={className} {...rest}>
        {children}
      </a>
    );
  }
  return plainHref(href) ? (
    <a href={href} onClick={onClick} className={className} {...rest}>
      {children}
    </a>
  ) : (
    <Link href={href} onClick={onClick} className={className} {...rest}>
      {children}
    </Link>
  );
}

/** The home section in view, from the sections the header knows about. Null when not tracking. */
function useActiveSection(enabled: boolean, ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join('|');
  useEffect(() => {
    if (!enabled) return;
    const nodes = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null);
    if (nodes.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.25, 0.5] },
    );
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, key]);
  return active;
}

function ItemBody({ item }: { item: HeaderItem }) {
  return (
    <>
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg border border-[#9a88fc]/20 bg-[#9a88fc]/[0.08] text-[#c3b6fe]">{item.icon}</span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-white">
          {item.label}
          {item.badge ? (
            <span className="rounded-full border border-[#9a88fc]/30 bg-[#5a23fc]/20 px-1.5 py-px text-[10px] font-semibold tracking-wide text-[#c3b6fe] uppercase">{item.badge}</span>
          ) : null}
          {item.external ? <ArrowUpRight className="size-3.5 text-white/40" aria-hidden /> : null}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug text-white/55">{item.description}</span>
      </span>
    </>
  );
}

function ItemLink({ item, onNavigate }: { item: HeaderItem; onNavigate: () => void }) {
  if (item.muted) {
    return (
      <div className="flex items-start gap-3 rounded-xl p-2.5 opacity-60">
        <ItemBody item={item} />
      </div>
    );
  }
  return (
    <SmartLink
      href={item.href}
      external={item.external}
      onClick={onNavigate}
      className={cn('flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#211c30] focus-visible:bg-[#251f36]', focusRing)}
    >
      <ItemBody item={item} />
    </SmartLink>
  );
}

function MenuPanel({ menu, onNavigate, monoClassName }: { menu: HeaderMenu; onNavigate: () => void; monoClassName: string }) {
  const columns = menu.columns.length;
  const items = menu.columns.reduce((total, column) => total + column.items.length, 0);
  const width = columns > 2 ? 'w-[820px]' : columns > 1 || items > 4 ? 'w-[640px]' : 'w-[420px]';
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-[#9a88fc]/20 bg-[#13111c]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9),0_0_60px_-30px_rgba(90,35,252,0.6)] backdrop-blur-xl', width)}>
      <div className={cn('grid gap-1 p-2', columns > 2 ? 'grid-cols-3' : columns > 1 ? 'grid-cols-2' : items > 4 && 'grid-cols-2')}>
        {menu.columns.map((column, index) => (
          <div key={column.title ?? index} className={cn('grid content-start gap-0.5', columns === 1 && items > 4 && 'col-span-2 grid-cols-2')}>
            {column.title ? <p className={cn(monoClassName, 'px-2.5 pt-2 pb-1 text-[10px] tracking-[0.16em] text-white/45 uppercase', columns === 1 && items > 4 && 'col-span-2')}>{column.title}</p> : null}
            {column.items.map((item) => (
              <ItemLink key={`${item.href}-${item.label}`} item={item} onNavigate={onNavigate} />
            ))}
          </div>
        ))}
      </div>
      {menu.footer ? (
        <SmartLink
          href={menu.footer.href}
          onClick={onNavigate}
          className={cn('flex items-center justify-between border-t border-[#9a88fc]/15 bg-[#17141f] px-5 py-3 text-sm text-[#dcd3ff] transition-colors hover:bg-[#1e1a2c] focus-visible:bg-[#1e1a2c]', focusRing)}
        >
          <span className={cn(monoClassName, 'text-[11px] tracking-[0.14em] uppercase')}>{menu.footer.label}</span>
          <ArrowRight className="size-4" aria-hidden />
        </SmartLink>
      ) : null}
    </div>
  );
}

function Dropdown({
  menu,
  open,
  current,
  onOpen,
  onClose,
  monoClassName,
}: {
  menu: HeaderMenu;
  open: boolean;
  current: boolean;
  onOpen: () => void;
  onClose: () => void;
  monoClassName: string;
}) {
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const reduce = useReducedMotion();
  const enter = (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    window.clearTimeout(timer.current);
    onOpen();
  };
  const leave = (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    timer.current = window.setTimeout(onClose, 150);
  };
  const wideLeft = menu.columns.length > 2;
  return (
    <div
      className="relative"
      onPointerEnter={enter}
      onPointerLeave={leave}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          onClose();
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? onClose() : onOpen())}
        className={cn(
          'flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors xl:px-3.5',
          focusRing,
          open ? 'bg-[#28223a] text-white' : current ? 'text-white' : 'text-white/70 hover:text-white',
        )}
      >
        {menu.label}
        {current ? <span aria-hidden className="size-1 rounded-full bg-[#9a88fc]" /> : null}
        <ChevronDown className={cn('size-3.5 transition-transform duration-200', open && 'rotate-180')} aria-hidden />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={panelId}
            initial={reduce ? false : { opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.2, 0.7, 0.2, 1] }}
            className={cn('absolute top-full z-50 pt-3', wideLeft ? 'left-0' : 'left-1/2 -translate-x-1/2')}
          >
            <MenuPanel menu={menu} onNavigate={onClose} monoClassName={monoClassName} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** The call to action's analytics attributes, with the placement marked as the phone menu. */
const mobileData = (data: SiteHeaderProps['cta']['data']) =>
  data && data['data-placement'] ? { ...data, 'data-placement': `${data['data-placement']}-mobile` } : data;

function MobileMenu({ props, onClose }: { props: SiteHeaderProps; onClose: () => void }) {
  const reduce = useReducedMotion();
  const { menus, links = [], cta, secondary, ctaClassName, monoClassName } = props;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-40 overflow-y-auto bg-[#0b0a11]/97 px-4 pt-28 pb-10 backdrop-blur-xl lg:hidden"
    >
      <nav aria-label="Menu" className="mx-auto grid max-w-md gap-7">
        {menus.map((menu) => (
          <div key={menu.id}>
            <p className={cn(monoClassName, 'mb-1.5 px-2.5 text-[11px] tracking-[0.16em] text-[#c3b6fe] uppercase')}>{menu.label}</p>
            <div className="grid gap-0.5">
              {menu.columns
                .flatMap((column) => column.items)
                .map((item) => (
                  <ItemLink key={`${item.href}-${item.label}`} item={item} onNavigate={onClose} />
                ))}
              {menu.footer ? (
                <SmartLink href={menu.footer.href} onClick={onClose} className={cn('flex items-center justify-between rounded-xl px-2.5 py-2.5 text-sm font-medium text-[#c3b6fe]', focusRing)}>
                  {menu.footer.label}
                  <ArrowRight className="size-4" aria-hidden />
                </SmartLink>
              ) : null}
            </div>
          </div>
        ))}
        {links.length > 0 ? (
          <div className="grid gap-0.5">
            {links.map((link) => (
              <SmartLink key={link.href} href={link.href} onClick={onClose} className={cn('rounded-xl border border-[#9a88fc]/15 bg-[#13111c] px-4 py-3 text-[15px] font-medium text-white', focusRing)}>
                {link.label}
              </SmartLink>
            ))}
          </div>
        ) : null}
        <div className="grid gap-2">
          <SmartLink href={cta.href} onClick={onClose} className={cn(ctaClassName, 'flex h-12 w-full items-center justify-center rounded-xl text-[15px]')} {...mobileData(cta.data)}>
            <span className="relative z-[1]">{cta.label}</span>
          </SmartLink>
          {secondary ? (
            <SmartLink href={secondary.href} onClick={onClose} className="flex h-12 items-center justify-center rounded-xl border border-[#9a88fc]/20 bg-[#13111c] text-[15px] font-medium text-white">
              {secondary.label}
            </SmartLink>
          ) : null}
        </div>
      </nav>
    </motion.div>
  );
}

export function SiteHeader(props: SiteHeaderProps) {
  const { brand, homeHref, homeLabel, menus, links = [], cta, secondary, position = 'sticky', trackSections = false, ctaClassName, monoClassName } = props;
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const sectionIds = [...menus.flatMap((menu) => menu.sections ?? []), ...links.flatMap((link) => (link.section ? [link.section] : []))];
  const active = useActiveSection(trackSections, sectionIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    // A page opened part-way down gets the glass at once.
    const first = window.requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(first);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(null);
        setMobile(false);
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (bar.current && !bar.current.contains(event.target as Node)) setOpen(null);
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
      <header className={cn(position === 'fixed' ? 'fixed inset-x-0' : 'sticky', 'top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4')}>
        <div
          ref={bar}
          className={cn(
            'mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-3 rounded-2xl pr-2 pl-4 transition-[background-color,border-color,box-shadow] duration-300 sm:pl-5',
            scrolled || mobile ? 'border border-[#9a88fc]/15 bg-[#12101a]/85 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl' : 'border border-transparent',
          )}
        >
          <Link href={homeHref} aria-label={homeLabel} className={cn('flex shrink-0 items-center gap-2.5 rounded-md', focusRing)}>
            {brand}
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
            {menus.map((menu) => (
              <Dropdown
                key={menu.id}
                menu={menu}
                open={open === menu.id}
                current={active !== null && (menu.sections ?? []).includes(active)}
                onOpen={() => setOpen(menu.id)}
                onClose={() => setOpen((now) => (now === menu.id ? null : now))}
                monoClassName={monoClassName}
              />
            ))}
            {links.map((link) => {
              const current = link.section !== undefined && active === link.section;
              return (
                <SmartLink
                  key={link.href}
                  href={link.href}
                  className={cn('flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors xl:px-3.5', focusRing, current ? 'text-white' : 'text-white/70 hover:text-white')}
                  aria-current={current ? 'location' : undefined}
                >
                  {link.label}
                  {current ? <span aria-hidden className="size-1 rounded-full bg-[#9a88fc]" /> : null}
                </SmartLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            {secondary ? (
              <SmartLink href={secondary.href} className={cn('hidden h-10 items-center rounded-xl px-3.5 text-sm font-medium text-white/70 transition-colors hover:text-white sm:inline-flex', focusRing)}>
                {secondary.label}
              </SmartLink>
            ) : null}
            <SmartLink href={cta.href} className={cn(ctaClassName, 'hidden h-10 items-center rounded-xl px-4 text-sm whitespace-nowrap sm:inline-flex')} {...cta.data}>
              <span className="relative z-[1]">{cta.label}</span>
            </SmartLink>
            <button
              type="button"
              aria-label={mobile ? 'Close menu' : 'Open menu'}
              aria-expanded={mobile}
              onClick={() => setMobile((value) => !value)}
              className={cn('flex size-10 items-center justify-center rounded-xl text-white/80 hover:bg-[#251f36] lg:hidden', focusRing)}
            >
              {mobile ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>{mobile ? <MobileMenu props={props} onClose={() => setMobile(false)} /> : null}</AnimatePresence>
    </>
  );
}
