import { STATUS_META, type Position, type Question, type SubmissionKind } from './positions';

/**
 * Validation for the careers application, shared by the form (to say what is
 * wrong before sending) and the server action (which never trusts the form).
 * The database door checks again; this layer exists to give a person a clear,
 * field-level answer.
 */

export const LIMITS = {
  name: 200,
  email: 320,
  location: 200,
  timeZone: 80,
  url: 500,
  answerMin: 10,
  answerMax: 5000,
  resumeBytes: 8 * 1024 * 1024,
} as const;

export const FIELD = {
  fullName: 'fullName',
  email: 'email',
  location: 'location',
  timeZone: 'timeZone',
  profile: 'profile',
  work: 'work',
  resume: 'resume',
  /** A field people never see. Bots fill it in. */
  trap: 'company_website',
} as const;

export type FieldErrors = Partial<Record<string, string>>;

export type ParsedSubmission = {
  fullName: string;
  email: string;
  location: string;
  timeZone: string;
  profileUrl: string | null;
  workUrl: string | null;
  answers: Record<Question['id'], { prompt: string; answer: string }>;
};

export type CareerSubmitResult =
  | { ok: true; kind: SubmissionKind; updated: boolean; resume: 'attached' | 'none' | 'failed' }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** A web address as typed, with https:// added when the scheme was left off. Null when empty or not a web address. */
export function normalizeUrl(raw: string): string | null | 'invalid' {
  const value = raw.trim();
  if (!value) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return 'invalid';
    if (!url.hostname.includes('.')) return 'invalid';
    return url.toString().length > LIMITS.url ? 'invalid' : url.toString();
  } catch {
    return 'invalid';
  }
}

export function submissionKind(position: Position): SubmissionKind | null {
  return STATUS_META[position.status].accepts;
}

export function parseSubmission(position: Pick<Position, 'fields' | 'questions'>, read: (name: string) => string | null): { ok: true; value: ParsedSubmission } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const text = (name: string) => (read(name) ?? '').trim();

  const fullName = text(FIELD.fullName).replace(/\s+/g, ' ');
  if (!fullName) errors[FIELD.fullName] = 'Enter your full name.';
  else if (fullName.length > LIMITS.name) errors[FIELD.fullName] = 'Use 200 characters or fewer.';

  const email = text(FIELD.email).toLowerCase();
  if (!email) errors[FIELD.email] = 'Enter an email address we can reply to.';
  else if (!EMAIL.test(email) || email.length > LIMITS.email) errors[FIELD.email] = 'Enter a valid email address, with an @ and a domain.';

  const location = text(FIELD.location);
  if (!location) errors[FIELD.location] = 'Enter the city and country you work from.';
  else if (location.length > LIMITS.location) errors[FIELD.location] = 'Use 200 characters or fewer.';

  const timeZone = text(FIELD.timeZone);
  if (!timeZone) errors[FIELD.timeZone] = 'Enter your time zone.';
  else if (timeZone.length > LIMITS.timeZone) errors[FIELD.timeZone] = 'Use 80 characters or fewer.';

  const profile = normalizeUrl(text(FIELD.profile));
  if (profile === 'invalid') errors[FIELD.profile] = 'Enter a full web address, like https://linkedin.com/in/your-name.';

  let work: string | null | 'invalid' = null;
  if (position.fields.work !== 'hidden') {
    work = normalizeUrl(text(FIELD.work));
    if (work === 'invalid') errors[FIELD.work] = 'Enter a full web address, like https://github.com/your-name.';
    else if (!work && position.fields.work === 'required') errors[FIELD.work] = `Add your ${position.fields.workLabel.toLowerCase()}.`;
  }

  const answers = {} as ParsedSubmission['answers'];
  for (const question of position.questions) {
    const answer = text(question.id);
    if (answer.length < LIMITS.answerMin) {
      errors[question.id] = answer ? 'Add a little more detail: at least a sentence.' : 'Answer this question.';
    } else if (answer.length > LIMITS.answerMax) {
      errors[question.id] = 'Keep this answer under 5,000 characters.';
    }
    answers[question.id] = { prompt: question.prompt, answer };
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      fullName,
      email,
      location,
      timeZone,
      profileUrl: profile === 'invalid' ? null : profile,
      workUrl: work === 'invalid' ? null : work,
      answers,
    },
  };
}

/* ---------------------------------------------------------------------------
 * Resumes
 * ------------------------------------------------------------------------- */

export const RESUME_TYPES = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
} as const;

export type ResumeExtension = keyof typeof RESUME_TYPES;

/**
 * Checks a resume by what the bytes are, not by what the name or the browser
 * says: PDF starts with %PDF, DOCX is a zip, DOC is an OLE compound file.
 */
export function checkResume(name: string, size: number, head: Uint8Array): { ok: true; ext: ResumeExtension } | { ok: false; error: string } {
  if (size === 0) return { ok: false, error: 'The file is empty.' };
  if (size > LIMITS.resumeBytes) return { ok: false, error: 'Use a file of 8 MB or less.' };
  const ext = name.toLowerCase().split('.').pop() ?? '';
  const starts = (...bytes: number[]) => bytes.every((byte, index) => head[index] === byte);
  if (ext === 'pdf' && starts(0x25, 0x50, 0x44, 0x46)) return { ok: true, ext: 'pdf' };
  if (ext === 'docx' && starts(0x50, 0x4b, 0x03, 0x04)) return { ok: true, ext: 'docx' };
  if (ext === 'doc' && starts(0xd0, 0xcf, 0x11, 0xe0)) return { ok: true, ext: 'doc' };
  return { ok: false, error: 'Upload a PDF or Word document (.pdf, .doc or .docx).' };
}
