import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { RoleListing } from '@/lib/careers/listings';
import { SELECTION_PROCESS, STATUS_META, type Position } from '@/lib/careers/positions';
import { NumberedRows } from '@/app/site/components/page-parts';
import { StatusBadge } from './careers-ui';

export function submitLabel(position: Position): string | null {
  const accepts = STATUS_META[position.status].accepts;
  return accepts === 'application' ? 'Apply' : accepts === 'expression_of_interest' ? 'Register interest' : null;
}

/** "1 role hiring now, 3 in the Talent Network": the real recruitment position, counted from the list. */
export function statusLine(roles: readonly RoleListing[]): string {
  const count = (status: RoleListing['status']) => roles.filter((role) => role.status === status).length;
  const open = count('open');
  const network = count('talent_network');
  const quiet = roles.length - open - network;
  return [
    open ? `${open} ${open === 1 ? 'role' : 'roles'} hiring now` : 'No open vacancies today',
    network ? `${network} in the Talent Network` : '',
    quiet ? `${quiet} not taking submissions` : '',
  ]
    .filter(Boolean)
    .join(', ');
}

/** Roles as ruled rows: what each is, where, and its pay. The whole row opens the role. */
export function RoleList({ roles, heading: Heading = 'h3' }: { roles: readonly RoleListing[]; heading?: 'h2' | 'h3' }) {
  return (
    <ul>
      {roles.map((role) => (
        <li key={role.key} className="group relative grid gap-x-10 gap-y-4 border-t border-[#9a88fc]/20 py-7 last:border-b md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Heading className="da-display text-2xl font-semibold tracking-tight text-white sm:text-[1.75rem]">
                <Link href={role.href} className="rounded outline-none after:absolute after:inset-0 after:content-[''] focus-visible:ring-2 focus-visible:ring-[#9a88fc]">
                  {role.title}
                </Link>
              </Heading>
              <StatusBadge status={role.status} />
            </div>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-pretty text-[#b9b3d2]">{role.summary}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-[#c3b6fe]">
              {[...role.tags, role.pay === 'Not yet published' ? 'Pay not yet published' : role.pay].map((fact, index) => (
                <span key={fact}>
                  {index ? ' · ' : ''}
                  <span className="whitespace-nowrap">{fact}</span>
                </span>
              ))}
            </p>
          </div>
          <span aria-hidden className="inline-flex items-center gap-2 text-[15px] font-medium text-white transition-transform group-hover:translate-x-1">
            {role.featured ? 'Watch the walkthrough' : 'Read the role'}
            <ArrowRight className="size-4 text-[#9a88fc]" />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SelectionSteps({ position, className }: { position?: Position; className?: string }) {
  const interest = position && STATUS_META[position.status].accepts === 'expression_of_interest';
  return <NumberedRows className={className} rows={SELECTION_PROCESS.map((step, index) => ({ name: index === 0 && interest ? 'Expression of interest' : step.label, body: step.detail(position) }))} />;
}
