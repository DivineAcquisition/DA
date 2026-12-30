import type { Metadata } from 'next';
import { acqDashboardAllowed } from '@/lib/acq-dashboard/config';
import { loadDashboard } from '@/lib/acq-dashboard/load';
import { getSessionContext } from '@/lib/supabase/server';
import { DeskHeader, Empty } from '../components/desk';
import { DashboardView } from './view';

export const metadata: Metadata = { title: 'Acquisition' };
export const dynamic = 'force-dynamic';

/**
 * The full-funnel acquisition dashboard: YouTube in, landing page, Free AI
 * Assessment, Solution Demo & Scope Review, proposal, won. Read-only over
 * HighLevel and the YouTube Data API; the admin login and MFA come from the
 * workspace, and on top of that only the emails in ACQ_DASHBOARD_EMAILS
 * (Malik, initially) may open it.
 */
export default async function AcquisitionPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const session = await getSessionContext();
  if (!session || !acqDashboardAllowed(session.email)) {
    return (
      <div>
        <DeskHeader title="Acquisition" />
        <Empty>This dashboard is limited to the owner. Ask Malik to add your email to ACQ_DASHBOARD_EMAILS.</Empty>
      </div>
    );
  }

  const query = await searchParams;
  const result = await loadDashboard(query);
  return <DashboardView result={result} />;
}
