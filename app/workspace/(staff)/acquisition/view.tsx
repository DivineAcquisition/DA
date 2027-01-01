import { BarChart3, CalendarClock, Film, Funnel as FunnelIcon, Info, Landmark, Route, Users } from 'lucide-react';
import type { DashboardResult } from '@/lib/acq-dashboard/types';
import { DeskHeader, Pill } from '../components/desk';
import {
  ChannelTable,
  Funnel,
  JourneyList,
  KpiRow,
  LossReasons,
  RangePicker,
  Section,
  StageValues,
  StatusPills,
  UpcomingList,
  VideoTable,
} from './ui';

/** The dashboard body, below the access gate. Pure presentation over DashboardResult. */
export function DashboardView({
  result,
  basePath = '/workspace/acquisition',
  banner,
}: {
  result: DashboardResult;
  /** Where the range links submit — the preview route passes itself. */
  basePath?: string;
  /** Overrides the illustrative banner wording. */
  banner?: string;
}) {
  const { data, source, warnings } = result;

  return (
    <div>
      <DeskHeader
        title="Acquisition"
        description="The whole funnel in one place: YouTube and other channels in, assessments, demos, proposals, and confirmed revenue out. Read-only over HighLevel."
        actions={source === 'live' ? <Pill tone="good">Live HighLevel data</Pill> : undefined}
      />

      {source === 'illustrative' ? (
        <div className="mb-5 rounded-xl border border-flag-warning/40 bg-flag-warning/10 px-4 py-3 text-sm text-flag-warning">
          {banner ??
            'Illustrative example — this deploy has no HighLevel credential (GHL_PIT_TOKEN), so every figure below is made up to show the layout. Nothing here is a real lead or a real dollar.'}
        </div>
      ) : null}
      {warnings.map((warning) => (
        <p key={warning} className="mb-2 rounded-xl border border-flag-warning/30 bg-flag-warning/[0.06] px-4 py-2 text-xs text-flag-warning">
          {warning}
        </p>
      ))}

      <RangePicker preset={data.range.preset} from={data.range.from} to={data.range.to} basePath={basePath} />

      <KpiRow data={data} />

      <div className="grid gap-4 xl:grid-cols-2">
        <Section
          title="Funnel"
          hint={`Stage-to-stage conversion, ${data.range.label.toLowerCase()}. Proposals count opportunities at or past Proposal sent.`}
          icon={FunnelIcon}
        >
          <Funnel steps={data.funnel} />
        </Section>

        <Section
          title="Pipeline value by stage"
          hint="Open opportunities and their DA Proposal Value — confirmed quotes only, never an assumed deal value."
          icon={Landmark}
        >
          <StageValues rows={data.stageValues} />
          <div className="mt-5 border-t border-white/[0.07] pt-4">
            <h3 className="mb-2 text-[13px] font-medium text-white">Loss reasons (DA Loss Reason)</h3>
            <LossReasons rows={data.lossReasons} />
          </div>
        </Section>

        <Section title="By channel" hint="DA Latest Attributable Channel, falling back to the original channel and UTMs." icon={BarChart3}>
          {data.channels.length ? <ChannelTable rows={data.channels} /> : <p className="text-sm text-neutral-500">No attributed leads in this range.</p>}
        </Section>

        <Section
          title="Bookings"
          hint="Free AI Assessment and Solution Demo & Scope Review calendars, for bookings made in this range."
          icon={CalendarClock}
        >
          <div className="space-y-4">
            <div>
              <h3 className="mb-2 text-[13px] font-medium text-white">Free AI Assessment</h3>
              <StatusPills breakdown={data.assessmentStatuses} />
            </div>
            <div>
              <h3 className="mb-2 text-[13px] font-medium text-white">Solution Demo &amp; Scope Review</h3>
              <StatusPills breakdown={data.demoStatuses} />
            </div>
            <div className="border-t border-white/[0.07] pt-4">
              <h3 className="mb-2 text-[13px] font-medium text-white">Upcoming calls</h3>
              <UpcomingList rows={data.upcoming} />
            </div>
          </div>
        </Section>
      </div>

      <div className="mt-4 space-y-4">
        <Section
          title="By YouTube video"
          hint="Leads are credited to their DA Video ID (or the latest video in their journey). Views come from the YouTube Data API."
          icon={Film}
        >
          {data.videos.length ? <VideoTable rows={data.videos} /> : <p className="text-sm text-neutral-500">No video-attributed leads yet, and no YOUTUBE_API_KEY to list the channel.</p>}
        </Section>

        <Section
          title="Videos watched before converting"
          hint="The ordered da_attr journey for every contact that booked a call or entered the pipeline."
          icon={Route}
        >
          {data.journeys.length ? <JourneyList rows={data.journeys} /> : <p className="text-sm text-neutral-500">No converting contact has a recorded video journey yet.</p>}
        </Section>

        <Section
          title="Apollo / LinkedIn outreach"
          hint="Reserved: outbound numbers will appear here once that motion starts."
          icon={Users}
        >
          <p className="text-sm text-neutral-500">Not wired up yet — by design.</p>
        </Section>

        <Section title="How these numbers are counted" icon={Info}>
          <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-neutral-500">
            <li>New leads: contacts created in the range on the Divine Acquisition location.</li>
            <li>Assessments / demos booked: bookings made in the range (cancelled and invalid excluded).</li>
            <li>Show rate: showed vs no-show over assessment slots that were due inside the range.</li>
            <li>Proposals sent: opportunities at or past the Proposal sent stage (or carrying a DA Proposal Value) that moved in the range.</li>
            <li>Won revenue is the sum of DA Signed Value; cash is DA Net Collected Cash. HighLevel&apos;s generic opportunity value is never used.</li>
            <li>Live reads are cached for five minutes.</li>
          </ul>
        </Section>
      </div>
    </div>
  );
}
