'use server';

import { revalidatePath } from 'next/cache';
import { controlRpc, readable, type ActionResult } from '@/lib/ad/rpc';
import { createClient, getSessionContext } from '@/lib/supabase/server';
import { serviceRoleClient } from '@/lib/workspace/db';
import { getTalent } from './desk';
import { STAGE_META, isTalentStage, RECOMMENDATIONS, type Recommendation } from './pipeline';
import { POSITIONS, findPosition } from './positions';
import { summarizeCandidate } from './summary-ai';

/**
 * Talent desk actions. Each one is a person's decision, recorded with their
 * name: the database refuses anyone who is not DA Admin, keeps every stage
 * change and note, and writes the audit entry.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function admin() {
  const session = await getSessionContext();
  if (!session?.isAdmin || session.impersonation) return null;
  return session;
}

function text(fd: FormData, name: string): string {
  const value = fd.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

function refresh(id: string) {
  revalidatePath('/workspace/talent');
  revalidatePath(`/workspace/talent/${id}`);
}

export async function setTalentStageAction(fd: FormData): Promise<ActionResult> {
  if (!(await admin())) return { ok: false, error: 'DA Admin only.' };
  const id = text(fd, 'application_id');
  const stage = text(fd, 'stage');
  const note = text(fd, 'note');
  if (!UUID.test(id)) return { ok: false, error: 'Submission not found.' };
  if (!isTalentStage(stage)) return { ok: false, error: 'Choose a stage.' };
  if (stage === 'declined' && note.length < 3) return { ok: false, error: 'Write why, so the next reader knows.' };
  const supabase = await createClient();
  const { error } = await controlRpc(supabase, 'set_talent_stage', { p_application_id: id, p_stage: stage, p_note: note || null });
  if (error) return { ok: false, error: readable(error) };
  refresh(id);
  return { ok: true, message: `Moved to ${STAGE_META[stage].label}.` };
}

export async function addTalentNoteAction(fd: FormData): Promise<ActionResult> {
  if (!(await admin())) return { ok: false, error: 'DA Admin only.' };
  const id = text(fd, 'application_id');
  if (!UUID.test(id)) return { ok: false, error: 'Submission not found.' };
  const body = text(fd, 'body');
  const recommendation = text(fd, 'recommendation');
  const scores: Record<string, number> = {};
  for (const [key, value] of fd.entries()) {
    if (!key.startsWith('score:') || typeof value !== 'string' || !value) continue;
    const score = Number(value);
    if (Number.isInteger(score) && score >= 1 && score <= 4) scores[key.slice(6).slice(0, 80)] = score;
  }
  if (!body && Object.keys(scores).length === 0) return { ok: false, error: 'Write a note or score at least one criterion.' };
  if (body.length > 5000) return { ok: false, error: 'Keep the note under 5,000 characters.' };
  const rec = (RECOMMENDATIONS as readonly string[]).includes(recommendation) ? (recommendation as Recommendation) : null;
  const supabase = await createClient();
  const { error } = await controlRpc(supabase, 'add_talent_note', {
    p_application_id: id,
    p_body: body || null,
    p_scores: Object.keys(scores).length ? scores : null,
    p_recommendation: rec,
  });
  if (error) return { ok: false, error: readable(error) };
  refresh(id);
  return { ok: true, message: 'Saved to the record.' };
}

/**
 * Drafts the reviewer summary with Claude. It reads only what the candidate
 * sent (no email, phone or location) and is stored beside the submission,
 * labelled as AI-drafted. It never changes the stage.
 */
export async function draftTalentSummaryAction(fd: FormData): Promise<ActionResult> {
  if (!(await admin())) return { ok: false, error: 'DA Admin only.' };
  const id = text(fd, 'application_id');
  if (!UUID.test(id)) return { ok: false, error: 'Submission not found.' };
  if (!process.env.ANTHROPIC_API_KEY?.trim()) return { ok: false, error: 'AI summaries are not configured on this deployment.' };
  const record = await getTalent(id);
  if (!record) return { ok: false, error: 'Submission not found.' };
  const position = findPosition(POSITIONS, record.role_slug);
  const answers = Object.values(record.answers);
  const input = {
    position: position
      ? { title: position.title, mission: position.mission, responsibilities: position.responsibilities, competencies: position.competencies }
      : { title: record.role_title },
    submission: answers.length
      ? answers
      : [
          { prompt: 'Relevant experience', answer: record.experience ?? '' },
          { prompt: 'Why they fit', answer: record.why_you ?? '' },
          { prompt: 'Availability', answer: record.availability ?? '' },
        ].filter((item) => item.answer),
    links: [record.linkedin_url, record.github_url, record.portfolio_url].filter(Boolean),
  };
  const summary = await summarizeCandidate(input);
  if (!summary) return { ok: false, error: 'The summary could not be drafted. Try again in a minute.' };
  const service = serviceRoleClient();
  if (!service) return { ok: false, error: 'The service key is not configured, so the summary cannot be saved.' };
  const { error } = await service
    .from('role_application')
    .update({ ai_summary: summary.text, ai_summary_at: new Date().toISOString(), ai_summary_model: summary.model.slice(0, 120) })
    .eq('id', id);
  if (error) return { ok: false, error: readable(error) };
  refresh(id);
  return { ok: true, message: 'Summary drafted.' };
}
