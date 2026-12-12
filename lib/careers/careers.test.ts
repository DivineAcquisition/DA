import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARCHITECTURE } from './architecture';
import { FAQS } from './content';
import { CAREER_IMAGES } from './imagery';
import { jobPostingJsonLd, serializeJsonLd } from './jobposting';
import { LEGACY_ROLES, SDR_MONTHLY_BASE, SDR_PROGRAM, findLegacyRole } from './legacy';
import { levelRank, roleListings } from './listings';
import { STAGE_META, TALENT_STAGES } from './pipeline';
import {
  POSITIONS,
  SELECTION_PROCESS,
  STATUS_META,
  formatCompensation,
  listedPositions,
  parseStatusOverrides,
  resolvePositions,
  validatePosition,
  type Position,
} from './positions';
import { SALES_OPERATOR_ROLE_SLUGS, isSalesOperatorRole } from './roles';
import { LIMITS, checkResume, normalizeUrl, parseSubmission } from './submission';

const MIGRATION = readFileSync(path.resolve(__dirname, '../../supabase/migrations/20261211145918_careers_talent_pipeline.sql'), 'utf8');
const AVAILABILITY = 'What is your availability and expected compensation arrangement?';

const openWithRange = (position: Position): Position => ({
  ...position,
  status: 'open',
  postedOn: '2026-12-01',
  compensation: { kind: 'range', currency: 'USD', min: 120000, max: 160000, unit: 'YEAR', basis: 'Base salary' },
});

describe('positions', () => {
  it('publishes exactly the three positions, in order', () => {
    expect(listedPositions(resolvePositions({})).map((position) => position.slug)).toEqual([
      'ai-solutions-consultant',
      'applied-ai-engineer',
      'full-stack-engineer',
    ]);
  });

  it('starts every position in the Talent Network, with no fabricated pay', () => {
    for (const position of POSITIONS) {
      expect(position.status).toBe('talent_network');
      expect(position.compensation.kind).toBe('undisclosed');
      expect(formatCompensation(position.compensation)).toBe('Not yet published');
      expect(validatePosition(position)).toEqual([]);
    }
  });

  it('asks four questions per role, ending with availability and compensation', () => {
    for (const position of POSITIONS) {
      expect(position.questions).toHaveLength(4);
      expect(position.questions.map((question) => question.id)).toEqual(['q1', 'q2', 'q3', 'q4']);
      expect(position.questions[3].prompt).toBe(AVAILABILITY);
    }
    const prompts = (slug: string) => POSITIONS.find((position) => position.slug === slug)!.questions.map((question) => question.prompt);
    expect(prompts('ai-solutions-consultant').slice(0, 3)).toEqual([
      'Describe your experience selling complex B2B solutions.',
      "How do you conduct discovery to understand an organization's business challenges?",
      'How do you handle objections when selling a technical solution?',
    ]);
    expect(prompts('applied-ai-engineer').slice(0, 3)).toEqual([
      'Describe an intelligent system you have personally engineered and your contribution.',
      'How would you architect an AI agent that interacts reliably with business systems?',
      'How do you evaluate the reliability and accuracy of AI-powered functionality?',
    ]);
    expect(prompts('full-stack-engineer')).toHaveLength(4);
  });

  it('states that the consultant is not an SDR and needs founder approval for commitments', () => {
    const consultant = POSITIONS.find((position) => position.slug === 'ai-solutions-consultant')!;
    expect(consultant.authority?.join(' ')).toMatch(/not an appointment-setting or SDR role/);
    expect(consultant.authority?.join(' ')).toMatch(/founder approval/);
  });

  it('applies a deployment status override, and ignores unknown or unsafe ones', () => {
    expect(parseStatusOverrides('applied-ai-engineer=paused, x=nope ,full-stack-engineer:closed')).toEqual(
      new Map([
        ['applied-ai-engineer', 'paused'],
        ['full-stack-engineer', 'closed'],
      ]),
    );
    const resolved = resolvePositions({ CAREERS_POSITION_STATUS: 'applied-ai-engineer=paused,ai-solutions-consultant=open' });
    expect(resolved.find((position) => position.slug === 'applied-ai-engineer')!.status).toBe('paused');
    // Open needs a published range and a posting date; without them the override is refused.
    expect(resolved.find((position) => position.slug === 'ai-solutions-consultant')!.status).toBe('talent_network');
  });

  it('hides drafts and keeps paused and closed positions readable but closed to submissions', () => {
    const resolved = resolvePositions({ CAREERS_POSITION_STATUS: 'applied-ai-engineer=draft,full-stack-engineer=closed' });
    expect(listedPositions(resolved).map((position) => position.slug)).toEqual(['ai-solutions-consultant', 'full-stack-engineer']);
    expect(STATUS_META.closed.accepts).toBeNull();
    expect(STATUS_META.paused.accepts).toBeNull();
    expect(STATUS_META.talent_network.accepts).toBe('expression_of_interest');
    expect(STATUS_META.open.accepts).toBe('application');
  });

  it('marks only an open vacancy as active', () => {
    expect(Object.entries(STATUS_META).filter(([, meta]) => meta.activeVacancy).map(([status]) => status)).toEqual(['open']);
  });

  it('requires a positive, ordered range and a posting date to open', () => {
    expect(validatePosition(openWithRange(POSITIONS[0]))).toEqual([]);
    expect(validatePosition({ ...POSITIONS[0], status: 'open' })).toEqual(
      expect.arrayContaining(['an open vacancy must publish a good-faith pay range', 'an open vacancy needs its posting date']),
    );
    const backwards = openWithRange(POSITIONS[0]);
    expect(validatePosition({ ...backwards, compensation: { ...backwards.compensation, min: 10, max: 5 } as Position['compensation'] })).toContain(
      'the pay range must be positive and ordered',
    );
  });

  it('keeps the selection process in the stated order with no timeline', () => {
    expect(SELECTION_PROCESS.map((step) => step.label)).toEqual([
      'Application',
      'Initial Conversation',
      'Experience Review',
      'Role-Specific Evaluation',
      'Final Discussion',
      'Offer or Engagement',
    ]);
    const text = SELECTION_PROCESS.map((step) => step.detail(POSITIONS[1])).join(' ');
    expect(text).not.toMatch(/\b\d+\s*(?:–|-|to)?\s*\d*\s*(?:business )?(?:days?|weeks?)\b/i);
  });
});

describe('JobPosting data', () => {
  it('is never published for a position that is not an open vacancy', () => {
    for (const status of ['draft', 'talent_network', 'paused', 'closed'] as const) {
      expect(jobPostingJsonLd({ ...openWithRange(POSITIONS[1]), status })).toBeNull();
    }
    for (const position of POSITIONS) expect(jobPostingJsonLd(position)).toBeNull();
  });

  it('describes an open vacancy with its published range', () => {
    const data = jobPostingJsonLd(openWithRange(POSITIONS[1]))!;
    expect(data['@type']).toBe('JobPosting');
    expect(data.jobLocationType).toBe('TELECOMMUTE');
    expect(data.datePosted).toBe('2026-12-01');
    expect(data.baseSalary).toMatchObject({ currency: 'USD', value: { minValue: 120000, maxValue: 160000, unitText: 'YEAR' } });
    expect(data).not.toHaveProperty('employmentType');
    expect(serializeJsonLd({ a: '</script>' })).not.toContain('</script>');
  });
});

describe('submission', () => {
  const engineer = POSITIONS.find((position) => position.slug === 'applied-ai-engineer')!;
  const valid: Record<string, string> = {
    fullName: '  Ada   Lovelace ',
    email: 'Ada@Example.com',
    location: 'London, United Kingdom',
    timeZone: 'Europe/London',
    profile: 'linkedin.com/in/ada',
    work: 'https://github.com/ada',
    q1: 'An analytical engine program for Bernoulli numbers.',
    q2: 'Context, tools, permissions and approvals, with logs.',
    q3: 'Golden datasets and review of every regression.',
    q4: 'Available in January; contract rate.',
  };
  const read = (values: Record<string, string>) => (name: string) => values[name] ?? null;

  it('normalises a valid submission and records each prompt as asked', () => {
    const parsed = parseSubmission(engineer, read(valid));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.fullName).toBe('Ada Lovelace');
    expect(parsed.value.email).toBe('ada@example.com');
    expect(parsed.value.profileUrl).toBe('https://linkedin.com/in/ada');
    expect(parsed.value.answers.q4).toEqual({ prompt: AVAILABILITY, answer: valid.q4 });
  });

  it('says what is wrong, field by field', () => {
    const parsed = parseSubmission(engineer, read({ ...valid, email: 'nope', q2: 'short', q3: '', profile: 'not a url' }));
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(Object.keys(parsed.errors).sort()).toEqual(['email', 'profile', 'q2', 'q3']);
  });

  it('ignores the work link where the role does not ask for it', () => {
    const consultant = POSITIONS.find((position) => position.slug === 'ai-solutions-consultant')!;
    const parsed = parseSubmission(consultant, read({ ...valid, work: 'not a url' }));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value.workUrl).toBeNull();
  });

  it('caps answers', () => {
    const parsed = parseSubmission(engineer, read({ ...valid, q1: 'x'.repeat(LIMITS.answerMax + 1) }));
    expect(parsed.ok).toBe(false);
  });

  it('accepts web addresses only', () => {
    expect(normalizeUrl('javascript:alert(1)')).toBe('invalid');
    expect(normalizeUrl('localhost')).toBe('invalid');
    expect(normalizeUrl('')).toBeNull();
    expect(normalizeUrl('example.com/me')).toBe('https://example.com/me');
  });

  it('checks a resume by its bytes, not its name', () => {
    const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
    expect(checkResume('cv.pdf', 1000, pdf)).toEqual({ ok: true, ext: 'pdf' });
    expect(checkResume('cv.docx', 1000, pdf).ok).toBe(false);
    expect(checkResume('cv.pdf', 0, pdf).ok).toBe(false);
    expect(checkResume('cv.pdf', LIMITS.resumeBytes + 1, pdf).ok).toBe(false);
    expect(checkResume('cv.exe', 1000, new Uint8Array([0x4d, 0x5a])).ok).toBe(false);
  });
});

describe('the database mirrors', () => {
  it('maps every stage to the same status as the migration', () => {
    const body = MIGRATION.slice(MIGRATION.indexOf('v_status := case p_stage'));
    for (const stage of TALENT_STAGES) {
      expect(body).toMatch(new RegExp(`when '${stage}' then '${STAGE_META[stage].status}'`));
    }
    const check = MIGRATION.match(/stage in \(([^)]+)\)/)?.[1] ?? '';
    expect(check.split(',').map((value) => value.trim().replace(/'/g, '')).sort()).toEqual([...TALENT_STAGES].sort());
  });

  it('agrees on which slugs hire a Sales Operator', () => {
    const sql = MIGRATION.match(/lower\(btrim\(p_role_slug\)\) in \(([^)]+)\)/)?.[1] ?? '';
    expect(sql.split(',').map((value) => value.trim().replace(/'/g, ''))).toEqual([...SALES_OPERATOR_ROLE_SLUGS]);
    for (const position of POSITIONS) expect(isSalesOperatorRole(position.slug)).toBe(false);
  });
});

describe('legacy roles', () => {
  it('keeps every retired slug resolvable and distinct from the current positions', () => {
    expect(LEGACY_ROLES.map((role) => role.slug)).toEqual(['sdr-placement', 'system-integrator', 'media-buyer', 'setter', 'closer', 'client-success']);
    for (const position of POSITIONS) expect(findLegacyRole(position.slug)).toBeUndefined();
  });
});

describe('SDR Placement program', () => {
  it('is listed beside the positions with the pay its own page states, and stays on the Sales Operator track', () => {
    expect(SDR_PROGRAM.href).toBe('/hiring/sdr-placement');
    expect(SDR_PROGRAM.pay).toContain(SDR_MONTHLY_BASE);
    expect(SDR_PROGRAM.payNote).toMatch(/commission/);
    expect(isSalesOperatorRole(SDR_PROGRAM.slug)).toBe(true);
    for (const position of POSITIONS) expect(position.number).not.toBe(SDR_PROGRAM.number);
  });
});

describe('role listings', () => {
  it('lead with the SDR Placement program, then the positions, with pay only where it is set', () => {
    const listings = roleListings(POSITIONS);
    expect(listings.map((role) => role.key)).toEqual(['sdr-placement', ...POSITIONS.map((position) => position.slug)]);
    expect(listings.filter((role) => role.featured).map((role) => role.key)).toEqual(['sdr-placement']);
    expect(listings[0].pay).toContain(SDR_MONTHLY_BASE);
    for (const role of listings.slice(1)) {
      expect(role.pay).toBe('Not yet published');
      expect(role.href).toBe(`/hiring/${role.key}`);
    }
    expect(listings[1].tags[0]).toBe('Remote');
  });

  it('ranks seniority for the level meter', () => {
    expect(levelRank('Mid–Senior')).toBe(3);
    expect(levelRank('Mid')).toBe(2);
    expect(levelRank('Lead')).toBe(4);
    expect(levelRank('No experience required')).toBe(1);
  });
});

describe('homepage content', () => {
  it('does not advertise SDR, placement or media-buying work', () => {
    const text = JSON.stringify({ FAQS, POSITIONS: POSITIONS.map(({ mission, responsibilities }) => ({ mission, responsibilities })) });
    expect(text).not.toMatch(/media buy|lead gen|placement program|appointment setter\b(?! or)/i);
  });

  it('shows all six stages of the architecture, each with a lead role', () => {
    expect(ARCHITECTURE.map((stage) => stage.label)).toEqual([
      'Commercial Discovery',
      'Solution Architecture',
      'Applied Intelligence',
      'Software Engineering',
      'Validation',
      'Implementation',
    ]);
    for (const stage of ARCHITECTURE) expect(stage.duties.some((duty) => duty.lead)).toBe(true);
  });

  it('credits every image with a license and an existing file', () => {
    for (const image of Object.values(CAREER_IMAGES)) {
      expect(['CC0 1.0', 'Public domain']).toContain(image.license);
      expect(image.alt.length).toBeGreaterThan(20);
      expect(() => readFileSync(path.resolve(__dirname, '../../public', `.${image.src}`))).not.toThrow();
    }
  });
});
