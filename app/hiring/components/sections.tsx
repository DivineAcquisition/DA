import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { RoleListing } from '@/lib/careers/listings';
import { SELECTION_PROCESS, STATUS_META, type Position } from '@/lib/careers/positions';
import { ButtonLink } from '@/app/site/components/primitives';
import { labelText } from '@/app/site/components/page-parts';
import { cn } from '@/lib/utils';
import { GlowFrame, StatusBadge, StepCards, surfaceLink } from './careers-ui';

export function submitLabel(position: Position): string | null {
  const accepts = STATUS_META[position.status].accepts;
  return accepts === 'application' ? 'Apply' : accepts === 'expression_of_interest' ? 'Register interest' : null;
}

/** Four bars and a label: how senior the role is. */
function LevelMeter({ rank, label }: { rank: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 da-mono text-[13px] text-[#b9b3d2]">
      <span className="flex items-end gap-[3px]" aria-hidden>
        {[1, 2, 3, 4].map((step) => (
          <span key={step} style={{ height: `${5 + step * 2.5}px` }} className={cn('w-[3px] rounded-full', step <= rank ? 'bg-[#9a88fc]' : 'bg-white/20')} />
        ))}
      </span>
      <span className="sr-only">Level: </span>
      {label}
    </span>
  );
}

function Tags({ tags }: { tags: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full border border-[#9a88fc]/25 bg-c-elevated px-3 py-1 da-mono text-[12px] text-[#d5d0e6]">
          {tag}
        </li>
      ))}
    </ul>
  );
}

const wholeCard = "rounded outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-[#9a88fc]";

/** The role that leads the list: framed, with its pay up front and its walkthrough. */
export function FeaturedRoleCard({ role }: { role: RoleListing }) {
  return (
    <GlowFrame>
      <article className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-center lg:gap-12">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="da-display text-2xl font-semibold text-white sm:text-3xl">{role.title}</h3>
            <StatusBadge status={role.status} />
          </div>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-pretty text-[#c9c3e0]">{role.summary}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Tags tags={role.tags} />
            <LevelMeter rank={role.levelRank} label={role.levelLabel} />
          </div>
        </div>
        <div className="rounded-xl border border-[#9a88fc]/25 bg-c-page/70 p-5">
          <p className={labelText}>Pay</p>
          <p className="mt-1 text-xl font-medium tracking-tight text-white">{role.pay}</p>
          <div className="mt-5 grid gap-2.5">
            <ButtonLink href={role.href} className="w-full">
              Watch the Walkthrough
            </ButtonLink>
            <ButtonLink href={`${role.href}#apply`} variant="ghost" className="w-full">
              Apply
            </ButtonLink>
          </div>
        </div>
      </article>
    </GlowFrame>
  );
}

/** One role as a card. The whole card opens the role. */
export function RoleCard({ role }: { role: RoleListing }) {
  return (
    <article className={cn(surfaceLink, 'flex h-full flex-col p-6')}>
      <div className="flex items-center justify-between gap-3">
        <StatusBadge status={role.status} />
        <LevelMeter rank={role.levelRank} label={role.levelLabel} />
      </div>
      <h3 className="da-display mt-6 text-2xl font-semibold text-white">
        <Link href={role.href} className={wholeCard}>
          {role.title}
        </Link>
      </h3>
      <p className="mt-1 text-[15px] text-[#c3b6fe]">{role.specialization}</p>
      <p className="mt-4 mb-6 text-base leading-relaxed text-pretty text-[#b9b3d2]">{role.summary}</p>
      <div className="mt-auto">
        <Tags tags={role.tags} />
        <div className="mt-5 flex items-end justify-between gap-4 border-t border-[#9a88fc]/20 pt-4">
          <div>
            <p className={labelText}>Pay</p>
            <p className="mt-0.5 text-[15px] font-medium text-white">{role.pay}</p>
            <p className="text-sm text-[#aaa4c4]">{role.payBasis}</p>
          </div>
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#9a88fc]/30 text-[#c3b6fe] transition-colors group-hover:border-[#7446ff] group-hover:bg-[#5a23fc] group-hover:text-white">
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function RoleCards({ roles, className }: { roles: readonly RoleListing[]; className?: string }) {
  return (
    <ul className={cn('grid gap-4', className)}>
      {roles.map((role) => (
        <li key={role.key}>
          <RoleCard role={role} />
        </li>
      ))}
    </ul>
  );
}

export function SelectionSteps({ position, columns }: { position?: Position; columns: string }) {
  const interest = position && STATUS_META[position.status].accepts === 'expression_of_interest';
  return (
    <StepCards
      label="Selection process"
      columns={columns}
      steps={SELECTION_PROCESS.map((step, index) => ({ name: index === 0 && interest ? 'Expression of interest' : step.label, body: step.detail(position) }))}
    />
  );
}
