import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { appHosts, appUrl, isTeamAppPath, sessionRules, type AppKey } from './lib/apps';
import { hostRole, loadOperatorWorkspaceDomain, servingHosts } from './lib/operator-workspace/domain';
import { legacyAdminRedirect, normalizePath } from './lib/workspace/legacyRoutes';
import { REVENUE_LEAK_NOINDEX } from './lib/acq/revenue-leak-content';

/**
 * Strict host-based routing plus Supabase session refresh.
 *
 * Each Divine Acquisition property is a dedicated host. On that host only its
 * surface is reachable — every other app path returns 404. Previews and
 * localhost keep path-based access so development still works without DNS.
 *
 *   admin.divineacquisition.io      -> unified admin portal
 *                                       /workspace (agreements)
 *                                       /da (growth)
 *                                       /ad (control)
 *                                       /admin (assessment)
 *                                       /vistrial (ops)
 *   da.divineacquisition.io         -> redirects to the admin workspace (legacy)
 *   ad.divineacquisition.io         -> /ad
 *   acct.divineacquisition.io       -> /acct
 *   operator workspace host         -> /vistrial, VA and SDR pages only (the portal,
 *                                       sign-in, password reset). Any staff path
 *                                       redirects to admin., path preserved.
 *   admin.divineacquisition.io/vistrial -> the staff side of /vistrial (team board,
 *                                       queues, GHL, admin views). The VA portal is
 *                                       reachable there too, for staff View As.
 *   ops. and vistrial. hosts        -> redirect to team. (VA paths) or admin. (staff)
 *   talent.divineacquisition.io     -> /assessment
 *   acq.divineacquisition.io        -> /acq  (AI engineering at /, coaches offer at /coaching, /ai, /leak, /operations; see docs/acq-pages.md)
 *   go.divineacquisition.io         -> /go   (cleaning-company funnel, coaches layout)
 *   calls.divineacquisition.io      -> /calls
 *   onboard.divineacquisition.io    -> /onboard
 *   careers / apex                  -> /hiring (and /)
 *   training.divineacquisition.io   -> /academy (trainee shell only)
 */

const hosts = (value: string | undefined, fallback: string) =>
  (value ?? fallback)
    .split(',')
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);

const CONTROL_HOSTS = hosts(process.env.VISTRIAL_CONTROL_HOSTS, 'ad.divineacquisition.io');
const ADMIN_HOSTS = hosts(process.env.VISTRIAL_ADMIN_HOSTS, 'da.divineacquisition.io');
const ACCT_HOSTS = hosts(process.env.VISTRIAL_ACCT_HOSTS, 'acct.divineacquisition.io');
// The staff app's permanent home. Login sessions stay private to it: the
// Supabase cookies are host-only (no Domain attribute), so no other subdomain
// can read them.
const TEAM_HOSTS = appHosts('team');
const TEAM_ORIGIN = appUrl('team');
// Staff screens live on the admin portal; the team host is for VAs and SDRs.
const ADMIN_PORTAL_ORIGIN = appUrl('admin');
// Former addresses of the staff app. They redirect to TEAM_ORIGIN or the admin portal.
const OPS_HOSTS = hosts(
  process.env.VISTRIAL_OPS_HOSTS,
  'ops.divineacquisition.io,vistrial.divineacquisition.io',
);
const CAREERS_HOSTS = hosts(
  process.env.VISTRIAL_CAREERS_HOSTS,
  'divineacquisition.io,www.divineacquisition.io',
);
// The company homepage (app/site) on the apex and www. It is matched before
// careers, so these hosts serve the homepage, not /hiring. Careers stays on
// hiring.divineacquisition.io. DA_SITE_HOSTS overrides the list.
const SITE_HOSTS = hosts(process.env.DA_SITE_HOSTS, 'divineacquisition.io,www.divineacquisition.io');
const TALENT_HOSTS = hosts(process.env.VISTRIAL_TALENT_HOSTS, 'talent.divineacquisition.io');
const ASSESSMENT_ADMIN_HOSTS = hosts(process.env.VISTRIAL_ASSESSMENT_ADMIN_HOSTS, '');
// The admin app: ADMIN_APP_URL (lib/apps), plus any DA_WORKSPACE_HOSTS.
const WORKSPACE_HOSTS = appHosts('admin');
// acq. is the coaches offer. go. is the cleaning-company funnel with that same layout.
// Keep each default even when its env var lists only one host, and never let go.
// fall through onto the coaches surface.
const ACQ_HOST_DEFAULTS = ['acq.divineacquisition.io'];
const GO_HOST_DEFAULTS = ['go.divineacquisition.io'];
const GO_HOSTS = [
  ...new Set([...hosts(process.env.VISTRIAL_GO_HOSTS, GO_HOST_DEFAULTS.join(',')), ...GO_HOST_DEFAULTS]),
];
const ACQ_HOSTS = [
  ...new Set([...hosts(process.env.VISTRIAL_ACQ_HOSTS, ACQ_HOST_DEFAULTS.join(',')), ...ACQ_HOST_DEFAULTS]),
].filter((host) => !GO_HOSTS.includes(host));
const CALLS_HOSTS = hosts(process.env.VISTRIAL_CALLS_HOSTS, 'calls.divineacquisition.io');
const ONBOARD_HOSTS = hosts(process.env.VISTRIAL_ONBOARD_HOSTS, 'onboard.divineacquisition.io');
const TRAINING_HOSTS = appHosts('training');

const CONTROL_PREFIX = '/ad';
const ADMIN_PREFIX = '/da';
const ACCT_PREFIX = '/acct';
const OPS_PREFIX = '/vistrial';
const HIRING_PREFIX = '/hiring';
const SITE_PREFIX = '/site';
/** Homepage pages served at the root of the site host, e.g. /diagnostic -> /site/diagnostic. */
const SITE_PAGES = [
  // Corporate pages.
  '/capabilities',
  '/applications',
  '/approach',
  '/about',
  '/insights',
  '/philosophy',
  '/founder',
  // The project application: /discuss, /discuss/book, /discuss/received.
  '/discuss',
  '/robots.txt',
  '/sitemap.xml',
  // Earlier pages and campaign funnels, kept so existing links still work.
  '/diagnostic',
  '/discovery',
  '/sales-operations',
  '/biv',
  '/ai-engineering',
  '/ai-engineer',
];
/**
 * Whether a path is already inside a surface prefix, by whole segment:
 * /site and /site/x are, /sitemap.xml is not.
 */
const underPrefix = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);
const isSitePage = (pathname: string) =>
  SITE_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`));

/**
 * /AI-Engineer and /ai-engineer are one offer. The App Router folder is
 * lowercase, so every casing is rewritten onto /ai-engineer before the site
 * host prefixes /site.
 */
export function normalizeAiEngineerPath(pathname: string): string {
  const lower = pathname.toLowerCase();
  if (lower === '/ai-engineer' || lower.startsWith('/ai-engineer/')) {
    return `/ai-engineer${pathname.slice('/ai-engineer'.length)}`;
  }
  if (lower === '/site/ai-engineer' || lower.startsWith('/site/ai-engineer/')) {
    return `/site/ai-engineer${pathname.slice('/site/ai-engineer'.length)}`;
  }
  return pathname;
}
const ASSESSMENT_PREFIX = '/assessment';
const ASSESSMENT_ADMIN_PREFIX = '/admin';
const WORKSPACE_PREFIX = '/workspace';
const ACQ_PREFIX = '/acq';
const GO_PREFIX = '/go';
const CALLS_PREFIX = '/calls';
const ONBOARD_PREFIX = '/onboard';
const ACADEMY_PREFIX = '/academy';

const SURFACE_PREFIXES = [
  CONTROL_PREFIX,
  ADMIN_PREFIX,
  ACCT_PREFIX,
  OPS_PREFIX,
  HIRING_PREFIX,
  SITE_PREFIX,
  ASSESSMENT_PREFIX,
  ASSESSMENT_ADMIN_PREFIX,
  WORKSPACE_PREFIX,
  ACQ_PREFIX,
  GO_PREFIX,
  CALLS_PREFIX,
  ONBOARD_PREFIX,
  ACADEMY_PREFIX,
];

/** Surfaces co-hosted on admin.divineacquisition.io under one sidebar. */
function isUnifiedAdminPath(pathname: string): boolean {
  return (
    pathname === CONTROL_PREFIX ||
    pathname.startsWith(`${CONTROL_PREFIX}/`) ||
    pathname === ADMIN_PREFIX ||
    pathname.startsWith(`${ADMIN_PREFIX}/`) ||
    pathname === ASSESSMENT_ADMIN_PREFIX ||
    pathname.startsWith(`${ASSESSMENT_ADMIN_PREFIX}/`) ||
    pathname === OPS_PREFIX ||
    pathname.startsWith(`${OPS_PREFIX}/`)
  );
}

type Surface = {
  hosts: string[];
  prefix: string;
  /** Paths on this host that are allowed besides the surface prefix (e.g. invite). */
  allow?: (pathname: string) => boolean;
};

const isPublicTokenPath = (pathname: string) =>
  pathname.startsWith('/p/') ||
  pathname.startsWith('/c/') ||
  pathname.startsWith('/s/') ||
  pathname.startsWith('/o/') ||
  pathname.startsWith('/r/') ||
  // Speed-to-lead buttons in the new-lead email (app/l/[token]).
  pathname.startsWith('/l/') ||
  pathname.startsWith('/eod/');

const SURFACES: Surface[] = [
  { hosts: CONTROL_HOSTS, prefix: CONTROL_PREFIX },
  { hosts: ADMIN_HOSTS, prefix: ADMIN_PREFIX },
  { hosts: ACCT_HOSTS, prefix: ACCT_PREFIX },
  { hosts: TEAM_HOSTS, prefix: WORKSPACE_PREFIX },
  {
    hosts: SITE_HOSTS,
    prefix: SITE_PREFIX,
    allow: (pathname) => pathname === '/' || pathname.startsWith(SITE_PREFIX) || isSitePage(pathname),
  },
  {
    hosts: CAREERS_HOSTS,
    prefix: HIRING_PREFIX,
    allow: (pathname) => pathname === '/' || pathname.startsWith('/hiring'),
  },
  {
    hosts: TALENT_HOSTS,
    prefix: ASSESSMENT_PREFIX,
    // Assessment booking plus public agreement / page / calendar tokens.
    allow: (pathname) =>
      pathname === '/' ||
      pathname.startsWith('/assessment') ||
      pathname.startsWith('/thankyou') ||
      isPublicTokenPath(pathname),
  },
  { hosts: ASSESSMENT_ADMIN_HOSTS, prefix: ASSESSMENT_ADMIN_PREFIX },
  {
    hosts: WORKSPACE_HOSTS,
    prefix: WORKSPACE_PREFIX,
    // Unified admin portal: agreements plus the former Vistrial admin surfaces.
    // Public token routes stay at /p, /c, /s without the workspace prefix.
    // /calls on this host is the 15-minute qualifying workspace (rewritten to
    // /workspace/calls). calls.divineacquisition.io keeps Call Intelligence.
    // /accounts on this host is the audit/debrief/requirements workspace
    // (rewritten to /workspace/accounts). /practices and /hs/companies still
    // open existing records. acq.divineacquisition.io keeps the public
    // practices landing.
    // /hs/calls on this host is the home-services qualifying workspace
    // (rewritten to /workspace/hs/calls).
    // /hs/companies on this host is the home-services audit/debrief/requirements
    // workspace (rewritten to /workspace/hs/companies).
    allow: (pathname) =>
      pathname === '/' ||
      pathname.startsWith('/workspace') ||
      isUnifiedAdminPath(pathname) ||
      isPublicTokenPath(pathname) ||
      pathname.startsWith('/onboard') ||
      pathname === '/login' ||
      pathname.startsWith('/overview') ||
      pathname.startsWith('/recipients') ||
      pathname.startsWith('/agreements') ||
      pathname.startsWith('/templates') ||
      pathname.startsWith('/mapping') ||
      pathname.startsWith('/calendar-links') ||
      pathname.startsWith('/bookings') ||
      pathname === '/calls' ||
      pathname.startsWith('/calls/') ||
      pathname === '/accounts' ||
      pathname.startsWith('/accounts/') ||
      pathname === '/practices' ||
      pathname.startsWith('/practices/') ||
      pathname === '/hs/calls' ||
      pathname.startsWith('/hs/calls/') ||
      pathname === '/hs/companies' ||
      pathname.startsWith('/hs/companies/') ||
      pathname.startsWith('/settings'),
  },
  {
    hosts: GO_HOSTS,
    prefix: GO_PREFIX,
    allow: (pathname) =>
      pathname === '/' ||
      pathname === '/precall' ||
      pathname.startsWith('/precall/') ||
      pathname === '/invite' ||
      pathname.startsWith('/invite/') ||
      pathname === '/cleaning' ||
      pathname.startsWith('/cleaning/') ||
      pathname.startsWith('/go'),
  },
  {
    hosts: ACQ_HOSTS,
    prefix: ACQ_PREFIX,
    // Bare legal paths rewrite into /acq/*; keep the surface locked otherwise.
    allow: (pathname) =>
      pathname === '/' ||
      pathname === '/terms' ||
      pathname === '/disclaimer' ||
      pathname === '/privacy' ||
      pathname === '/thank-you' ||
      pathname.startsWith('/thank-you') ||
      pathname === '/schedule' ||
      pathname.startsWith('/schedule/') ||
      pathname === '/book' ||
      pathname.startsWith('/book') ||
      pathname === '/precall' ||
      pathname.startsWith('/precall') ||
      pathname === '/practices' ||
      pathname.startsWith('/practices') ||
      pathname === '/coaching' ||
      pathname.startsWith('/coaching/') ||
      pathname === '/roofing' ||
      pathname.startsWith('/roofing/') ||
      pathname === '/ai' ||
      pathname.startsWith('/ai/') ||
      pathname === '/leak' ||
      pathname.startsWith('/leak/') ||
      pathname === '/operations' ||
      pathname.startsWith('/operations/') ||
      pathname === '/plan' ||
      pathname.startsWith('/plan/') ||
      pathname === '/api/meta/acq-capi' ||
      pathname === '/api/submit-lead' ||
      pathname === '/api/meta/capi' ||
      pathname.startsWith('/api/acq/') ||
      pathname.startsWith('/acq') ||
      pathname.startsWith('/onboard'),
  },
  {
    hosts: CALLS_HOSTS,
    prefix: CALLS_PREFIX,
    allow: (pathname) => pathname === '/' || pathname.startsWith('/calls'),
  },
  {
    hosts: ONBOARD_HOSTS,
    prefix: ONBOARD_PREFIX,
    allow: (pathname) => pathname === '/' || pathname.startsWith('/onboard'),
  },
  {
    hosts: TRAINING_HOSTS,
    prefix: ACADEMY_PREFIX,
    allow: (pathname) => pathname === '/' || pathname.startsWith('/academy'),
  },
];

const isLocalHost = (host: string) =>
  host === 'localhost' ||
  host === '127.0.0.1' ||
  host.endsWith('.localhost') ||
  host.endsWith('.vercel.app');

function surfaceForHost(host: string, teamHosts: string[]): Surface | null {
  let replaced = false;
  const surfaces = SURFACES.map((surface) => {
    if (!replaced && surface.prefix === WORKSPACE_PREFIX && surface.hosts === TEAM_HOSTS) {
      replaced = true;
      return { ...surface, hosts: teamHosts };
    }
    return surface;
  });
  return surfaces.find((surface) => surface.hosts.includes(host)) ?? null;
}

function isOnboardOnLiveHost(prefix: string | null, pathname: string): boolean {
  return (
    pathname.startsWith(ONBOARD_PREFIX) &&
    (prefix === ACQ_PREFIX || prefix === WORKSPACE_PREFIX)
  );
}

function isForeignSurfacePath(pathname: string, ownPrefix: string): boolean {
  return SURFACE_PREFIXES.some(
    (prefix) => prefix !== ownPrefix && (pathname === prefix || pathname.startsWith(`${prefix}/`)),
  );
}

const MACHINE_DOOR_PREFIX = '/api/webhooks/';
const CRON_PREFIX = '/api/cron/';

/** Branded Academy 404. Other hosts keep the plain response they already had. */
function rewriteAcademyNotFound(request: NextRequest, host: string) {
  const url = request.nextUrl.clone();
  url.pathname = '/academy/not-found';
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', '/academy/not-found');
  requestHeaders.set('x-vistrial-host', host);
  requestHeaders.set('x-vistrial-surface', ACADEMY_PREFIX);
  const response = NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  return response;
}

export async function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').toLowerCase().split(':')[0];
  const originalPath = request.nextUrl.pathname;
  const pathname = normalizeAiEngineerPath(originalPath);

  // Machine doors, cron workers, and the acq lead APIs are not surfaces.
  // They must not be rewritten into a host surface prefix. /api/acq/apply is
  // the coaches application; without this pass the acq host answers 404.
  if (
    pathname.startsWith(MACHINE_DOOR_PREFIX) ||
    pathname.startsWith(CRON_PREFIX) ||
    pathname === '/api/submit-lead' ||
    pathname === '/api/meta/capi' ||
    pathname === '/api/go/cleaning-audit' ||
    pathname.startsWith('/api/acq/') ||
    pathname.startsWith('/api/site/')
  ) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return response;
  }

  const local = isLocalHost(host);
  // Previews and localhost have no site host, so the homepage's form pages
  // answer at the same root paths they use in production.
  if (local && isSitePage(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = `${SITE_PREFIX}${pathname}`;
    return NextResponse.rewrite(url);
  }
  const domain = local ? null : await loadOperatorWorkspaceDomain();
  if (domain && hostRole(host, domain) === 'retired' && domain.origin) {
    return NextResponse.redirect(new URL(`${pathname}${request.nextUrl.search}`, domain.origin), 308);
  }
  const teamHosts = domain ? servingHosts(domain, TEAM_HOSTS) : TEAM_HOSTS;
  const teamOrigin = domain?.origin || TEAM_ORIGIN;
  const surface = surfaceForHost(host, teamHosts);

  // The team app serves its own screens and nothing else: an admin screen asked
  // for there is "not found", so the team app does not even reveal that admin
  // pages exist. Former single-address hosts (ops., vistrial.) redirect with the
  // path kept: team screens to the team app, everything else to the admin app.
  const legacyOpsHost = !local && OPS_HOSTS.includes(host);
  const onTeamHost = !local && teamHosts.includes(host);
  const isServicePath = pathname.startsWith('/_next') || pathname.startsWith('/api/');
  // Old /vistrial addresses. The screens now live under /workspace.
  if (!isServicePath && (pathname === '/vistrial' || pathname.startsWith('/vistrial/'))) {
    const next =
      pathname === '/vistrial' || pathname === '/vistrial/'
        ? onTeamHost
          ? '/workspace/operator'
          : '/workspace/operations'
        : pathname === '/vistrial/ops' || pathname.startsWith('/vistrial/ops/')
          ? `/workspace/operations${pathname.slice('/vistrial/ops'.length)}`
          : `/workspace${pathname.slice('/vistrial'.length)}`;
    return NextResponse.redirect(new URL(`${next}${request.nextUrl.search}`, request.url), 308);
  }
  if ((onTeamHost || local) && (pathname.startsWith('/r/') || pathname.startsWith('/eod/'))) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }
  if ((legacyOpsHost || onTeamHost) && !isServicePath) {
    const internal = pathname === '/' ? '/workspace/operator' : pathname.startsWith('/workspace') ? pathname : `/workspace${pathname}`;
    if (legacyOpsHost) {
      const target = isTeamAppPath(internal) ? `${teamOrigin}${internal}` : `${ADMIN_PORTAL_ORIGIN}${internal}`;
      return NextResponse.redirect(`${target}${request.nextUrl.search}`, 308);
    }
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/workspace/operator', request.url), 307);
    }
    // Sign-in, sign-out, and a new password used to continue at /workspace.
    // That address is not a team screen, so the team host answered "Not found".
    if (onTeamHost && (pathname === '/workspace' || pathname === '/workspace/')) {
      const next = new URL('/workspace/operator', request.url);
      next.search = request.nextUrl.search;
      return NextResponse.redirect(next, 307);
    }
    if (!isTeamAppPath(internal)) {
      return new NextResponse('Not found', { status: 404, headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' } });
    }
  }

  // The old growth host (da.) and control host (ad.) were a second admin,
  // with their own Vistrial shells. One admin workspace lives on admin.
  if (!local && !isServicePath && !WORKSPACE_HOSTS.includes(host)) {
    const search = request.nextUrl.search;
    if (ADMIN_HOSTS.includes(host)) {
      const growthPath =
        pathname === '/' || pathname === ADMIN_PREFIX
          ? '/workspace/growth'
          : pathname.startsWith(`${ADMIN_PREFIX}/`)
            ? `/workspace/growth${pathname.slice(ADMIN_PREFIX.length)}`
            : '/workspace/growth';
      return NextResponse.redirect(`${ADMIN_PORTAL_ORIGIN}${growthPath}${search}`, 308);
    }
    if (CONTROL_HOSTS.includes(host)) {
      const controlPath =
        pathname === '/' || pathname === CONTROL_PREFIX
          ? CONTROL_PREFIX
          : pathname.startsWith(`${CONTROL_PREFIX}/`)
            ? pathname
            : `${CONTROL_PREFIX}${pathname}`;
      return NextResponse.redirect(`${ADMIN_PORTAL_ORIGIN}${controlPath}${search}`, 308);
    }
  }

  // The admin app's home is the Operators desk.
  if (!local && WORKSPACE_HOSTS.includes(host) && pathname === '/') {
    return NextResponse.redirect(new URL('/workspace/placements', request.url), 307);
  }

  // Old admin addresses land on the desk that owns the object now. The admin
  // host also answers bare paths, so they are read in their /workspace form.
  if (!isServicePath && (local || WORKSPACE_HOSTS.includes(host))) {
    const legacy = legacyAdminRedirect(local ? pathname : normalizePath(pathname));
    if (legacy) {
      const next = new URL(legacy, request.url);
      request.nextUrl.searchParams.forEach((value, key) => next.searchParams.set(key, value));
      return NextResponse.redirect(next, 307);
    }
  }

  // Strict host isolation: on a dedicated host, other surfaces are not reachable.
  // The workspace host is the exception — it is the unified admin portal.
  if (
    surface &&
    !local &&
    isForeignSurfacePath(pathname, surface.prefix) &&
    !(surface.prefix === WORKSPACE_PREFIX && isUnifiedAdminPath(pathname)) &&
    !(
      surface.prefix === WORKSPACE_PREFIX &&
      (pathname === '/calls' || pathname.startsWith('/calls/'))
    ) &&
    !isOnboardOnLiveHost(surface.prefix, pathname)
  ) {
    if (surface.prefix === ACADEMY_PREFIX) return rewriteAcademyNotFound(request, host);
    return new NextResponse('Not found', {
      status: 404,
      headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
    });
  }

  if (
    surface &&
    !local &&
    surface.allow &&
    !surface.allow(pathname) &&
    !pathname.startsWith(surface.prefix) &&
    pathname !== '/'
  ) {
    // Public marketing hosts: anything outside the surface is 404.
    if (
      surface.prefix === HIRING_PREFIX ||
      surface.prefix === SITE_PREFIX ||
      surface.prefix === ACQ_PREFIX ||
      surface.prefix === GO_PREFIX ||
      surface.prefix === WORKSPACE_PREFIX
    ) {
      return new NextResponse('Not found', {
        status: 404,
        headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
      });
    }
  }

  const prefix = surface?.prefix ?? null;
  const skipRewrite =
    Boolean(prefix && isPublicTokenPath(pathname)) ||
    Boolean(prefix === WORKSPACE_PREFIX && isUnifiedAdminPath(pathname)) ||
    isOnboardOnLiveHost(prefix, pathname) ||
    // The private end-of-day link autosaves here. A team-host rewrite would
    // hide the route under /workspace and the draft would 404.
    pathname.startsWith('/api/eod/');

  const isInternal =
    prefix !== null ||
    [
      CONTROL_PREFIX,
      ADMIN_PREFIX,
      ACCT_PREFIX,
      OPS_PREFIX,
      ASSESSMENT_ADMIN_PREFIX,
      WORKSPACE_PREFIX,
      CALLS_PREFIX,
      ONBOARD_PREFIX,
      ACADEMY_PREFIX,
    ].some((candidate) => pathname.startsWith(candidate)) ||
    isPublicTokenPath(pathname);

  const requestHeaders = new Headers(request.headers);
  let stampedPath = pathname;
  if (prefix && prefix !== HIRING_PREFIX && !underPrefix(pathname, prefix) && !skipRewrite) {
    stampedPath = `${prefix}${pathname === '/' ? '' : pathname}`;
  }
  requestHeaders.set('x-pathname', stampedPath);
  requestHeaders.set('x-vistrial-host', host);
  if (request.nextUrl.searchParams.get('link') === 'expired') {
    requestHeaders.set('x-academy-link', 'expired');
  }
  if (prefix) requestHeaders.set('x-vistrial-surface', prefix);
  if (!local && teamHosts.includes(host)) requestHeaders.set('x-da-app', 'team');
  if (prefix === WORKSPACE_PREFIX || (local && isUnifiedAdminPath(pathname))) {
    requestHeaders.set('x-da-unified-admin', '1');
  }

  let response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  // Dedicated hosts rewrite bare paths into their surface. Careers keeps `/`
  // as the board and `/hiring/*` as role pages — no rewrite needed for `/`.
  // Public token routes (/p, /c) stay unprefixed on the workspace host.
  // A case-only change (/AI-Engineer, /site/AI-Engineer) still has to rewrite
  // onto the lowercase app route, or Linux serves a 404.
  const prefixRewrite = Boolean(prefix && prefix !== HIRING_PREFIX && !underPrefix(pathname, prefix) && !skipRewrite);
  if (prefixRewrite || pathname !== originalPath) {
    const url = request.nextUrl.clone();
    url.pathname = stampedPath;
    response = NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  }

  // From the environment only. A fallback here would have an unconfigured deploy
  // refreshing sessions against the live project without anybody noticing.
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || process.env.SUPABASE_URL?.trim();
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.SUPABASE_ANON_KEY?.trim();

  const touchesAuth =
    prefix === ADMIN_PREFIX ||
    prefix === OPS_PREFIX ||
    prefix === CONTROL_PREFIX ||
    prefix === ACCT_PREFIX ||
    prefix === ASSESSMENT_ADMIN_PREFIX ||
    prefix === WORKSPACE_PREFIX ||
    prefix === CALLS_PREFIX ||
    prefix === ACADEMY_PREFIX ||
    pathname.startsWith(ADMIN_PREFIX) ||
    pathname.startsWith(CONTROL_PREFIX) ||
    pathname.startsWith(ACCT_PREFIX) ||
    pathname.startsWith(OPS_PREFIX) ||
    pathname.startsWith(ASSESSMENT_ADMIN_PREFIX) ||
    pathname.startsWith(WORKSPACE_PREFIX) ||
    pathname.startsWith(CALLS_PREFIX) ||
    pathname.startsWith(ACADEMY_PREFIX);

  if (touchesAuth && supabaseUrl && supabaseKey) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          const refreshed =
            prefix && prefix !== HIRING_PREFIX && !pathname.startsWith(prefix) && !skipRewrite
              ? response
              : NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            refreshed.cookies.set(name, value, options);
          }
          response = refreshed;
        },
      },
    });

    let user: { id: string } | null = null;
    try {
      const result = await supabase.auth.getUser();
      user = result.data.user;
    } catch {
      // A stale refresh cookie throws here and would block sign-in and
      // forgot-password. Drop it so those pages can render.
      user = null;
      for (const cookie of request.cookies.getAll()) {
        if (cookie.name.startsWith('sb-')) response.cookies.set(cookie.name, '', { path: '/', maxAge: 0 });
      }
    }

    // Per-app session rules: an idle timeout and a maximum session length,
    // stricter on the admin app. Cookies are host-only, like the auth cookies.
    const app: AppKey | null = local
      ? null
      : teamHosts.includes(host)
        ? 'team'
        : WORKSPACE_HOSTS.includes(host)
          ? 'admin'
          : TRAINING_HOSTS.includes(host)
            ? 'training'
            : null;
    if (!user && app && (request.cookies.has('da_seen') || request.cookies.has('da_started'))) {
      // Signed out: the timers belong to the session that ended.
      response.cookies.set('da_seen', '', { path: '/', maxAge: 0 });
      response.cookies.set('da_started', '', { path: '/', maxAge: 0 });
    }
    if (user && app) {
      const rules = sessionRules(app);
      const now = Math.floor(Date.now() / 1000);
      const seen = Number(request.cookies.get('da_seen')?.value ?? 0);
      const started = Number(request.cookies.get('da_started')?.value ?? 0);
      const expired = (seen && now - seen > rules.idle * 60) || (started && now - started > rules.absolute * 60);
      const cookie = { httpOnly: true, secure: true, sameSite: 'lax' as const, path: '/' };
      if (expired) {
        await supabase.auth.signOut({ scope: 'local' });
        response.cookies.set('da_seen', '', { ...cookie, maxAge: 0 });
        response.cookies.set('da_started', '', { ...cookie, maxAge: 0 });
        response.headers.set('x-da-session-expired', '1');
      } else {
        if (!seen || now - seen > 60) response.cookies.set('da_seen', String(now), { ...cookie, maxAge: rules.absolute * 60 });
        if (!started) response.cookies.set('da_started', String(now), { ...cookie, maxAge: rules.absolute * 60 });
      }
    }
  }

  // Acquisition landing is a public ad destination and must remain indexable.
  // So is the company homepage.
  // The roofing ads page is the exception: paid traffic, not a search result.
  if (
    (isInternal && prefix !== ACQ_PREFIX && prefix !== GO_PREFIX && prefix !== SITE_PREFIX) ||
    pathname.startsWith(ONBOARD_PREFIX)
  ) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }
  if (
    pathname === '/roofing' ||
    pathname.startsWith('/roofing/') ||
    pathname === '/acq/roofing' ||
    pathname.startsWith('/acq/roofing/') ||
    pathname === '/ai' ||
    pathname.startsWith('/ai/') ||
    pathname === '/acq/ai' ||
    pathname.startsWith('/acq/ai/') ||
    pathname === '/leak/not-yet' ||
    pathname.startsWith('/leak/not-yet/') ||
    pathname === '/acq/leak/not-yet' ||
    pathname.startsWith('/acq/leak/not-yet/') ||
    (REVENUE_LEAK_NOINDEX &&
      (pathname === '/leak' ||
        pathname.startsWith('/leak/') ||
        pathname === '/acq/leak' ||
        pathname.startsWith('/acq/leak/')))
  ) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  return response;
}

export const config = {
  // Font and video files live in public/ and must skip the host lock, same as images.
  // Otherwise acq.divineacquisition.io 404s /fonts/*.woff2 and email clients
  // cannot load Inter Display.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|json|ico|webp|jpg|woff|woff2|mp4|vtt)$).*)'],
};
