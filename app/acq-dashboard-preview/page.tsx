import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { assembleDashboard } from '@/lib/acq-dashboard/assemble';
import { illustrativeInputs } from '@/lib/acq-dashboard/illustrative';
import { resolveRange } from '@/lib/acq-dashboard/range';
import { DashboardView } from '@/app/workspace/(staff)/acquisition/view';
import { interDisplay } from '@/app/fonts/inter-display';
import '@/app/workspace/(staff)/workspace.css';
import '@/app/workspace/theme.css';

export const metadata: Metadata = {
  title: 'Acquisition dashboard preview',
  robots: { index: false, follow: false, nocache: true },
};
export const dynamic = 'force-dynamic';

/**
 * Design review of the acquisition dashboard on preview deploys, which carry
 * no Supabase credentials and therefore no login. Everything rendered here is
 * the illustrative dataset, assembled directly — this route never calls
 * HighLevel or YouTube, whatever credentials a deploy holds, so it cannot show
 * a real lead or a real dollar. Outside preview and local dev it is a 404, and
 * in production the host allow-lists in proxy.ts hide the path as well. The
 * real dashboard lives at /workspace/acquisition behind the admin login.
 */
export default async function AcquisitionDashboardPreview({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const environment = process.env.VERCEL_ENV ?? (process.env.NODE_ENV === 'development' ? 'development' : '');
  if (environment !== 'preview' && environment !== 'development') notFound();

  const range = resolveRange(await searchParams);
  const result = {
    data: assembleDashboard(illustrativeInputs(new Date().toISOString()), range),
    source: 'illustrative' as const,
    warnings: [],
  };

  return (
    <div className={`da-workspace da-admin-type ${interDisplay.variable}`}>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <DashboardView
          result={result}
          basePath="/acq-dashboard-preview"
          banner="Illustrative preview — this review route exists on preview deploys only and always renders made-up figures. It never reads HighLevel. The real dashboard is /workspace/acquisition on the admin portal, behind the login."
        />
      </div>
    </div>
  );
}
