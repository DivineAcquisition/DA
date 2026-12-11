import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTalent, listTalentNotes, resumeLink, type TalentRecord } from '@/lib/careers/desk';
import { addTalentNoteAction, draftTalentSummaryAction, setTalentStageAction } from '@/lib/careers/deskActions';
import { findLegacyRole } from '@/lib/careers/legacy';
import { RECOMMENDATIONS, SCORE_LABELS, STAGE_META, TALENT_STAGES, isTalentStage } from '@/lib/careers/pipeline';
import { POSITIONS, STATUS_META, findPosition, isRecruitmentStatus } from '@/lib/careers/positions';
import DeskForm from '../../components/DeskForm';
import { DeskHeader, Fact, Pill, Section, area, field, primary, secondary, when } from '../../components/desk';

export const metadata: Metadata = { title: 'Candidate' };
export const dynamic = 'force-dynamic';

/** What they sent: the four questions as they were asked, or the fields of the form a retired role used. */
function answersOf(record: TalentRecord): { prompt: string; answer: string }[] {
  const asked = (['q1', 'q2', 'q3', 'q4'] as const).map((key) => record.answers[key]).filter(Boolean);
  if (asked.length) return asked;
  return [
    { prompt: 'Relevant experience', answer: record.experience ?? '' },
    { prompt: 'Why they fit', answer: record.why_you ?? '' },
    { prompt: 'Availability', answer: record.availability ?? '' },
  ].filter((item) => item.answer);
}

export default async function TalentRecordPage({ params }: { params: Promise<{ applicationId: string }> }) {
  const { applicationId } = await params;
  const record = await getTalent(applicationId);
  if (!record) notFound();
  const [notes, resume] = await Promise.all([listTalentNotes(record.id), resumeLink(record)]);
  const position = findPosition(POSITIONS, record.role_slug);
  const legacy = position ? null : findLegacyRole(record.role_slug);
  const stage = isTalentStage(record.stage) ? STAGE_META[record.stage] : null;
  const criteria = position?.criteria ?? ['Relevant experience', 'Communication', 'Judgment'];
  const links = [
    { label: 'Profile', href: record.linkedin_url },
    { label: 'GitHub or portfolio', href: record.github_url ?? record.portfolio_url },
    { label: 'Loom', href: record.loom_url },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));
  const statusAtSubmission = record.position_status && isRecruitmentStatus(record.position_status) ? STATUS_META[record.position_status].label : null;

  return (
    <div className="space-y-5">
      <Link href="/workspace/talent" className="text-sm text-neutral-400 hover:text-white">
        Talent
      </Link>
      <DeskHeader
        title={record.full_name}
        description={`${record.role_title}${legacy ? ' (retired role)' : ''} · received ${when(record.received_at)}`}
        actions={
          <span className="flex flex-wrap gap-2">
            {stage ? <Pill tone={stage.tone}>{stage.label}</Pill> : null}
            <Pill tone={record.submission_kind === 'application' ? 'brand' : 'neutral'}>
              {record.submission_kind === 'application' ? 'Application' : 'Expression of interest'}
            </Pill>
          </span>
        }
      />

      <dl className="panel grid gap-4 rounded-2xl px-5 py-4 sm:grid-cols-3 lg:grid-cols-6">
        <Fact label="Email">
          <a href={`mailto:${record.email}`} className="break-all text-brand-200 hover:text-white">
            {record.email}
          </a>
        </Fact>
        <Fact label="Location">{record.location ?? '—'}</Fact>
        <Fact label="Time zone">{record.time_zone ?? '—'}</Fact>
        <Fact label="Phone">{record.phone ?? '—'}</Fact>
        <Fact label="Position status then">{statusAtSubmission ?? '—'}</Fact>
        <Fact label="Stage since">{when(record.stage_changed_at ?? record.received_at)}</Fact>
      </dl>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Section title="What they sent" hint="Read-only, exactly as submitted.">
            <div className="space-y-5 text-sm">
              {links.length || resume ? (
                <div className="flex flex-wrap gap-4">
                  {links.map((link) => (
                    <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="text-brand-200 hover:text-white">
                      {link.label}
                    </a>
                  ))}
                  {resume ? (
                    <a href={resume} target="_blank" rel="noopener noreferrer" className="text-brand-200 hover:text-white">
                      Resume (link expires in 5 minutes)
                    </a>
                  ) : record.resume_path ? (
                    <span className="text-neutral-500">Resume on file; the service key is needed to open it.</span>
                  ) : null}
                </div>
              ) : null}
              {answersOf(record).map((item, index) => (
                <div key={`${index}-${item.prompt}`}>
                  <h3 className="text-[11px] uppercase tracking-wide text-neutral-500">
                    {index + 1}. {item.prompt}
                  </h3>
                  <p className="mt-1 whitespace-pre-wrap text-neutral-200">{item.answer || '—'}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section
            title="AI summary"
            hint="Drafted by AI from what the candidate wrote, to help you read it. Advisory only: it does not score, rank or decide anything, and it can be wrong. Check it against the answers."
          >
            {record.ai_summary ? (
              <div className="space-y-2">
                <p className="whitespace-pre-wrap text-sm text-neutral-200">{record.ai_summary}</p>
                <p className="text-xs text-neutral-500">
                  AI-drafted {when(record.ai_summary_at)}
                  {record.ai_summary_model ? ` · ${record.ai_summary_model}` : ''}
                </p>
              </div>
            ) : (
              <p className="text-sm text-neutral-400">No summary yet.</p>
            )}
            <DeskForm action={draftTalentSummaryAction} className="mt-4 flex flex-wrap gap-2">
              <input type="hidden" name="application_id" value={record.id} />
              <button type="submit" className={secondary}>
                {record.ai_summary ? 'Draft again' : 'Draft a summary'}
              </button>
            </DeskForm>
          </Section>

          <Section title="Record" hint="Stage changes, notes and evaluations, newest first. Append-only.">
            {notes.length === 0 ? (
              <p className="text-sm text-neutral-400">Nothing recorded yet.</p>
            ) : (
              <ol className="space-y-3">
                {notes.map((note) => (
                  <li key={note.id} className="rounded-xl border border-white/[0.06] px-4 py-3 text-sm">
                    <p className="text-xs text-neutral-500">
                      {note.author_name ?? 'Unknown'} · {when(note.created_at)} ·{' '}
                      {note.kind === 'stage'
                        ? `Stage: ${labelOf(note.from_stage)} → ${labelOf(note.stage)}`
                        : note.kind === 'evaluation'
                          ? `Evaluation at ${labelOf(note.stage)}`
                          : `Note at ${labelOf(note.stage)}`}
                    </p>
                    {note.scores ? (
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {Object.entries(note.scores).map(([criterion, score]) => (
                          <li key={criterion} className="rounded-full border border-white/10 px-2 py-0.5 text-xs text-neutral-300">
                            {criterion}: {score} · {SCORE_LABELS[score] ?? ''}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {note.recommendation ? <p className="mt-2 text-xs text-neutral-300">Reviewer suggests: {note.recommendation}</p> : null}
                    {note.body ? <p className="mt-2 whitespace-pre-wrap text-neutral-200">{note.body}</p> : null}
                  </li>
                ))}
              </ol>
            )}
          </Section>
        </div>

        <div className="space-y-5">
          <Section title="Stage" hint={stage ? stage.hint : undefined}>
            <DeskForm action={setTalentStageAction} className="grid gap-3">
              <input type="hidden" name="application_id" value={record.id} />
              <label className="grid gap-1 text-sm text-neutral-300">
                Move to
                <select name="stage" defaultValue={record.stage} className={field}>
                  {TALENT_STAGES.map((value) => (
                    <option key={value} value={value}>
                      {STAGE_META[value].label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm text-neutral-300">
                Note
                <textarea name="note" className={area} placeholder="Required when declining" maxLength={5000} />
              </label>
              <button type="submit" className={primary}>
                Save stage
              </button>
              <p className="text-xs text-neutral-500">
                Moving a candidate does not email them. Reply from your own inbox; the alert email&apos;s reply-to is the candidate.
              </p>
            </DeskForm>
          </Section>

          <Section title="Evaluate" hint="Score what you have evidence for: 1 Concern, 2 Mixed, 3 Solid, 4 Strong. Leave the rest blank.">
            <DeskForm action={addTalentNoteAction} className="grid gap-3">
              <input type="hidden" name="application_id" value={record.id} />
              {criteria.map((criterion) => (
                <label key={criterion} className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-3 text-sm text-neutral-300">
                  {criterion}
                  <select name={`score:${criterion}`} defaultValue="" className={field}>
                    <option value="">—</option>
                    {[1, 2, 3, 4].map((score) => (
                      <option key={score} value={score}>
                        {score} · {SCORE_LABELS[score]}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label className="grid gap-1 text-sm text-neutral-300">
                Your suggestion
                <select name="recommendation" defaultValue="" className={field}>
                  <option value="">None</option>
                  {RECOMMENDATIONS.map((value) => (
                    <option key={value} value={value}>
                      {value[0].toUpperCase() + value.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm text-neutral-300">
                Note
                <textarea name="body" className={area} maxLength={5000} placeholder="What you saw, and what it rests on" />
              </label>
              <button type="submit" className={secondary}>
                Add to the record
              </button>
            </DeskForm>
          </Section>
        </div>
      </div>
    </div>
  );
}

function labelOf(stage: string | null): string {
  return stage && isTalentStage(stage) ? STAGE_META[stage].label : stage ?? '—';
}
