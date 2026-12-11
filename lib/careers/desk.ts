import 'server-only';

import { readable } from '@/lib/ad/rpc';
import { createClient, getSessionContext } from '@/lib/supabase/server';
import { serviceRoleClient, type UntypedClient } from '@/lib/workspace/db';
import { STAGE_META, TALENT_STAGES, isTalentStage, type TalentStage } from './pipeline';

/**
 * Reads for the Talent desk: every careers submission outside the Sales
 * Operator program, current positions and retired roles alike, so historical
 * applications stay visible. DA Admin only. Writes go through
 * set_talent_stage and add_talent_note (deskActions.ts).
 */

export type TalentAnswer = { prompt: string; answer: string };

export type TalentRow = {
  id: string;
  role_slug: string;
  role_title: string;
  full_name: string;
  email: string;
  submission_kind: 'application' | 'expression_of_interest';
  position_status: string | null;
  stage: TalentStage;
  stage_changed_at: string | null;
  status: string;
  location: string | null;
  time_zone: string | null;
  received_at: string;
};

export type TalentRecord = TalentRow & {
  phone: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  github_url: string | null;
  loom_url: string | null;
  experience: string | null;
  why_you: string | null;
  availability: string | null;
  answers: Record<string, TalentAnswer>;
  resume_path: string | null;
  review_note: string | null;
  reviewed_at: string | null;
  ai_summary: string | null;
  ai_summary_at: string | null;
  ai_summary_model: string | null;
};

export type TalentNote = {
  id: string;
  author_id: string | null;
  author_name: string | null;
  kind: 'note' | 'evaluation' | 'stage';
  from_stage: string | null;
  stage: string | null;
  body: string | null;
  scores: Record<string, number> | null;
  recommendation: 'advance' | 'hold' | 'decline' | null;
  created_at: string;
};

export type TalentFilters = { role?: string; stage?: string; kind?: string; view?: 'open' | 'all' };

const ROW_COLUMNS =
  'id, role_slug, role_title, full_name, email, submission_kind, position_status, stage, stage_changed_at, status, location, time_zone, received_at';
const RECORD_COLUMNS = `${ROW_COLUMNS}, phone, linkedin_url, portfolio_url, github_url, loom_url, experience, why_you, availability, answers, resume_path, review_note, reviewed_at, ai_summary, ai_summary_at, ai_summary_model`;

const OPEN_STAGES = TALENT_STAGES.filter((stage) => STAGE_META[stage].open);

type Loaded<T> = { data: T; error: null } | { data: null; error: string };

async function adminClient(): Promise<UntypedClient | null> {
  const session = await getSessionContext();
  if (!session?.isAdmin) return null;
  return (await createClient()) as unknown as UntypedClient;
}

export async function listTalent(filters: TalentFilters = {}): Promise<Loaded<TalentRow[]>> {
  const supabase = await adminClient();
  if (!supabase) return { data: null, error: 'The Talent desk is for DA Admin.' };
  let query = supabase.from('role_application').select(ROW_COLUMNS).eq('track', 'talent');
  if (filters.role) query = query.eq('role_slug', filters.role);
  if (filters.kind === 'application' || filters.kind === 'expression_of_interest') query = query.eq('submission_kind', filters.kind);
  if (filters.stage && isTalentStage(filters.stage)) query = query.eq('stage', filters.stage);
  else if (filters.view !== 'all') query = query.in('stage', OPEN_STAGES);
  const { data, error } = await query.order('received_at', { ascending: false }).limit(500);
  if (error) return { data: null, error: readable(error) };
  return { data: (data ?? []) as unknown as TalentRow[], error: null };
}

/** Submissions still to be decided, for the nav badge. */
export async function countTalentOpen(): Promise<number> {
  const supabase = (await createClient()) as unknown as UntypedClient;
  const { count } = await supabase
    .from('role_application')
    .select('id', { count: 'exact', head: true })
    .eq('track', 'talent')
    .eq('stage', 'received');
  return count ?? 0;
}

export async function getTalent(id: string): Promise<TalentRecord | null> {
  const supabase = await adminClient();
  if (!supabase) return null;
  const { data } = await supabase.from('role_application').select(RECORD_COLUMNS).eq('id', id).eq('track', 'talent').maybeSingle();
  if (!data) return null;
  const record = data as unknown as TalentRecord;
  return { ...record, answers: record.answers && typeof record.answers === 'object' ? record.answers : {} };
}

export async function listTalentNotes(applicationId: string): Promise<TalentNote[]> {
  const supabase = await adminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('role_application_note')
    .select('id, author_id, kind, from_stage, stage, body, scores, recommendation, created_at')
    .eq('application_id', applicationId)
    .order('created_at', { ascending: false });
  const notes = (data ?? []) as unknown as Omit<TalentNote, 'author_name'>[];
  const ids = [...new Set(notes.map((note) => note.author_id).filter((id): id is string => Boolean(id)))];
  const names = new Map<string, string>();
  if (ids.length) {
    const { data: people } = await supabase.from('profile').select('id, full_name, email').in('id', ids);
    for (const person of (people ?? []) as { id: string; full_name: string | null; email: string }[]) {
      names.set(person.id, person.full_name?.trim() || person.email);
    }
  }
  return notes.map((note) => ({ ...note, author_name: note.author_id ? names.get(note.author_id) ?? null : null }));
}

/**
 * A short-lived link to a resume. The bucket is private and has no policy for
 * signed-in users, so the link is signed with the service key, after the
 * admin check, and expires in five minutes.
 */
export async function resumeLink(record: Pick<TalentRecord, 'resume_path'>): Promise<string | null> {
  if (!record.resume_path) return null;
  const session = await getSessionContext();
  if (!session?.isAdmin) return null;
  const service = serviceRoleClient();
  if (!service) return null;
  const { data } = await service.storage.from('careers-resumes').createSignedUrl(record.resume_path, 300);
  return data?.signedUrl ?? null;
}
