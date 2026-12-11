'use server';

import { randomUUID } from 'node:crypto';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { readable, type ActionResult } from '@/lib/ad/rpc';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabaseConfigured } from '@/lib/supabase/server';
import { serviceRoleClient } from '@/lib/workspace/db';
import { notifyCareerSubmission } from './notify';
import { STATUS_META, findPosition, resolvePositions } from './positions';
import { FIELD, RESUME_TYPES, checkResume, parseSubmission, type CareerSubmitResult, type FieldErrors } from './submission';

/**
 * The careers doors.
 *
 * An applicant has no session, so these use a sessionless client and the
 * anon-granted door functions, the same arrangement the machine doors use.
 * Everything is validated again in Postgres, which is where the constraints are.
 *
 * submitApplicationAction is the Sales Operator placement form
 * (app/hiring/sdr-placement), which feeds the Applicants desk.
 * submitCareerApplicationAction is the role-aware form for the careers
 * positions, which feeds the Talent desk.
 */

type RpcClient = {
  rpc: (
    fn: string,
    args: Record<string, unknown>,
  ) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
};

export async function submitApplicationAction(
  roleSlug: string,
  roleTitle: string,
  formData: FormData,
): Promise<ActionResult> {
  if (!supabaseConfigured) {
    // Fail visibly. Telling somebody their application was received when there is
    // nowhere to put it is what this whole change exists to stop.
    return {
      ok: false,
      error: 'Applications are not accepting submissions right now. Please try again shortly.',
    };
  }

  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === 'string' && value.trim() ? value.trim() : null;
  };

  const requestHeaders = await headers();

  const supabase = createSupabaseClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as unknown as RpcClient;

  const { error } = await supabase.rpc('submit_role_application', {
    p_role_slug: roleSlug,
    p_role_title: roleTitle,
    p_full_name: text('fullName'),
    p_email: text('email'),
    p_phone: text('phone'),
    p_linkedin_url: text('linkedin'),
    p_portfolio_url: text('portfolio'),
    p_loom_url: text('loomVideo'),
    p_experience: text('experience'),
    p_why_you: text('whyYou'),
    p_availability: text('availability'),
    p_ip: requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null,
    p_user_agent: requestHeaders.get('user-agent'),
  });

  if (error) return { ok: false, error: readable(error) };

  return {
    ok: true,
    message: 'Application received. It is on record and somebody will read it.',
  };
}

const RESUME_BUCKET = 'careers-resumes';

/**
 * A submission for one of the careers positions. The position, its status and
 * therefore whether this is an application or an expression of interest are
 * all decided here from the server's own configuration, never from the form.
 */
export async function submitCareerApplicationAction(roleSlug: string, formData: FormData): Promise<CareerSubmitResult> {
  const position = findPosition(resolvePositions(process.env), roleSlug);
  const kind = position ? STATUS_META[position.status].accepts : null;
  if (!position || !kind) {
    return { ok: false, error: 'This position is not accepting submissions at the moment.' };
  }

  const read = (name: string) => {
    const value = formData.get(name);
    return typeof value === 'string' ? value : null;
  };

  // Bots fill in every field, including the one people cannot see. Answer as
  // if it worked and keep nothing.
  if (read(FIELD.trap)?.trim()) {
    return { ok: true, kind, updated: false, resume: 'none' };
  }

  const parsed = parseSubmission(position, read);
  const fieldErrors: FieldErrors = parsed.ok ? {} : { ...parsed.errors };

  let resume: { bytes: ArrayBuffer; ext: keyof typeof RESUME_TYPES } | null = null;
  const file = formData.get(FIELD.resume);
  if (position.fields.resume !== 'hidden' && file instanceof File && file.size > 0) {
    const bytes = await file.arrayBuffer();
    const checked = checkResume(file.name, file.size, new Uint8Array(bytes.slice(0, 8)));
    if (checked.ok) resume = { bytes, ext: checked.ext };
    else fieldErrors[FIELD.resume] = checked.error;
  }

  if (!parsed.ok || Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: 'Some answers need attention. Each one is marked below.', fieldErrors };
  }

  if (!supabaseConfigured) {
    return { ok: false, error: 'Submissions are not being accepted right now. Please try again shortly.' };
  }

  const value = parsed.value;
  const requestHeaders = await headers();
  const supabase = createSupabaseClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as unknown as RpcClient;

  const { data, error } = await supabase.rpc('submit_career_application', {
    p: {
      role_slug: position.slug,
      role_title: position.title,
      full_name: value.fullName,
      email: value.email,
      submission_kind: kind,
      position_status: position.status,
      location: value.location,
      time_zone: value.timeZone,
      profile_url: value.profileUrl,
      work_url: value.workUrl,
      answers: value.answers,
      ip: requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null,
      user_agent: requestHeaders.get('user-agent'),
    },
  });
  if (error) return { ok: false, error: readable(error) };

  const record = (data ?? {}) as { id?: string; updated?: boolean };
  const applicationId = record.id ?? '';
  const updated = Boolean(record.updated);

  // The resume is stored after the submission is on record, under its id, so
  // a storage failure never costs the submission itself.
  let resumeState: 'attached' | 'none' | 'failed' = 'none';
  if (resume && applicationId) {
    resumeState = 'failed';
    const service = serviceRoleClient();
    if (service) {
      const path = `${position.slug}/${applicationId}/${randomUUID()}.${resume.ext}`;
      const uploaded = await service.storage.from(RESUME_BUCKET).upload(path, resume.bytes, {
        contentType: RESUME_TYPES[resume.ext],
        upsert: false,
      });
      if (!uploaded.error) {
        const saved = await service.from('role_application').update({ resume_path: path }).eq('id', applicationId);
        if (!saved.error) resumeState = 'attached';
      }
      if (resumeState === 'failed') console.error('careers: resume not stored', uploaded.error?.message);
    }
  }

  if (applicationId) {
    after(() =>
      notifyCareerSubmission({
        applicationId,
        position: { slug: position.slug, title: position.title },
        kind,
        updated,
        fullName: value.fullName,
        email: value.email,
        location: value.location,
      }),
    );
  }

  return { ok: true, kind, updated, resume: resumeState };
}
