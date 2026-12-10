import { escapeHtml } from '@/lib/email/layout';
import {
  actionTarget,
  formatSpeed,
  isAutomatedVisitor,
  leadAction,
  leadLinkToken,
  recordLeadTouch,
  type LeadAction,
} from '@/lib/client-leads/links';
import { serviceRoleClient } from '@/lib/workspace/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Speed-to-lead taps from the new-lead email.
 *
 * GET shows a small page and records nothing, so link checkers that only
 * fetch the address do not count as contact. The page then POSTs the tap and
 * opens the phone, messages or mail app; without JavaScript a button does the
 * same. POST records the touch: the first one stamps the lead's first contact,
 * and speed-to-lead is opt-in to that moment.
 */

type LinkedLead = {
  leadId: string;
  operatorId: string;
  operatorName: string | null;
  name: string;
  firstName: string;
  phone: string | null;
  email: string | null;
  firstContactAt: string | null;
  speedSeconds: number | null;
};

const HEADERS = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
};

async function loadLink(token: string): Promise<LinkedLead | null> {
  const db = serviceRoleClient();
  if (!db) return null;
  const { data, error } = await db
    .from('client_lead_link')
    .select(
      'lead_id, operator_id, operator:operator_id (name), lead:lead_id (full_name, first_name, phone, email, first_contact_at, speed_to_lead_seconds)',
    )
    .eq('token', token)
    .maybeSingle();
  if (error || !data) return null;
  type Row = Record<string, string | number | null>;
  // A many-to-one embed comes back as an object; the generated types say array.
  const first = (value: unknown): Row | null =>
    (Array.isArray(value) ? (value[0] ?? null) : (value ?? null)) as Row | null;
  const lead = first(data.lead);
  const operator = first(data.operator) as { name: string | null } | null;
  if (!lead) return null;
  const name = String(lead.full_name ?? lead.first_name ?? lead.phone ?? lead.email ?? 'this lead');
  return {
    leadId: data.lead_id as string,
    operatorId: data.operator_id as string,
    operatorName: operator?.name ?? null,
    name,
    firstName: String(lead.first_name ?? name.split(/\s+/)[0]),
    phone: (lead.phone as string | null) ?? null,
    email: (lead.email as string | null) ?? null,
    firstContactAt: (lead.first_contact_at as string | null) ?? null,
    speedSeconds: (lead.speed_to_lead_seconds as number | null) ?? null,
  };
}

const VERB: Record<LeadAction, string> = {
  call: 'Calling',
  text: 'Texting',
  email: 'Emailing',
  contacted: 'Marking contacted:',
};

const BUTTON: Record<LeadAction, string> = {
  call: 'Call',
  text: 'Text',
  email: 'Email',
  contacted: 'Mark contacted',
};

/** A value inlined in the page script; `<` is escaped so it cannot close the tag. */
const js = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

function page(title: string, body: string, status = 200): Response {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>${escapeHtml(title)}</title>
<style>
body{margin:0;background:#0d0b14;color:#f4f1fa;font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:440px;margin:0 auto;padding:40px 20px}
.eyebrow{font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#b48cff;margin:0}
h1{font-size:26px;line-height:1.25;margin:12px 0 8px}
p{color:#c9c2d9;margin:0 0 14px}
.big{font-size:22px;font-weight:700;color:#fff}
button,a.btn{display:block;width:100%;box-sizing:border-box;margin:10px 0 0;padding:15px 18px;border:0;border-radius:12px;background:#6a00ff;color:#fff;font:700 16px/1 inherit;text-align:center;text-decoration:none;cursor:pointer}
.ghost{background:#211c2e!important}
.ok{color:#7ee2a8}
</style></head>
<body><main>${body}</main></body></html>`;
  return new Response(html, { status, headers: { ...HEADERS, 'Content-Type': 'text/html; charset=utf-8' } });
}

function closed(): Response {
  return page(
    'Link not found',
    `<p class="eyebrow">Divine Acquisition</p><h1>This link is not active</h1><p>Open the latest new-lead email and use its buttons.</p>`,
    404,
  );
}

function recordedLine(lead: { speedSeconds: number | null; firstContactAt: string | null }, first: boolean): string {
  if (lead.speedSeconds == null) return '';
  const speed = formatSpeed(lead.speedSeconds);
  return first
    ? `<p class="ok">Logged. Speed-to-lead: <strong>${escapeHtml(speed)}</strong> from opt-in.</p>`
    : `<p class="ok">First contact was already logged: <strong>${escapeHtml(speed)}</strong> from opt-in.</p>`;
}

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const token = leadLinkToken((await params).token);
  if (!token) return closed();
  const lead = await loadLink(token);
  if (!lead) return closed();

  const url = new URL(request.url);
  const action = leadAction(url.searchParams.get('a')) ?? 'call';
  const target = actionTarget(action, lead);
  const shown = action === 'email' ? lead.email : lead.phone;
  const self = `/l/${token}`;

  const body = `<p class="eyebrow">${escapeHtml(lead.operatorName ? `${lead.operatorName} · New lead` : 'New lead')}</p>
<h1>${escapeHtml(VERB[action])} ${escapeHtml(lead.name)}</h1>
${shown && action !== 'contacted' ? `<p class="big">${escapeHtml(shown)}</p>` : ''}
<p id="status">${action === 'contacted' ? 'Tap below to log that you have reached them.' : 'Opening…'}</p>
<form method="post" action="${escapeHtml(self)}" id="tap">
<input type="hidden" name="a" value="${action}" />
<input type="hidden" name="fallback" value="1" />
<button type="submit">${escapeHtml(BUTTON[action])} ${escapeHtml(action === 'contacted' ? '' : lead.firstName)}</button>
</form>
${target ? `<a class="btn ghost" id="open" href="${escapeHtml(target)}" style="display:none">Open again</a>` : ''}
<script>
(function(){
  var action=${js(action)}, target=${js(target)}, form=document.getElementById('tap'), status=document.getElementById('status');
  function done(r){
    if(r&&r.line){status.innerHTML=r.line;}
    if(target){var o=document.getElementById('open'); if(o) o.style.display='block'; window.location.href=target;}
    else if(form){form.style.display='none';}
  }
  function send(){
    var body=new URLSearchParams({a:action});
    fetch(${js(self)},{method:'POST',body:body,headers:{'Accept':'application/json'}})
      .then(function(r){return r.json();}).then(done).catch(function(){ if(target) window.location.href=target; });
  }
  form.addEventListener('submit',function(e){e.preventDefault();send();});
  if(action!=='contacted' && !navigator.webdriver){ send(); }
})();
</script>`;
  return page(`${VERB[action]} ${lead.name}`, body);
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const token = leadLinkToken((await params).token);
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  if (!token) return wantsJson ? Response.json({ ok: false }, { status: 404, headers: HEADERS }) : closed();
  const lead = await loadLink(token);
  if (!lead) return wantsJson ? Response.json({ ok: false }, { status: 404, headers: HEADERS }) : closed();

  const form = await request.formData().catch(() => null);
  const action = leadAction(form?.get('a')?.toString()) ?? 'call';
  const target = actionTarget(action, lead);
  const userAgent = request.headers.get('user-agent');

  let result = { first: false, speedSeconds: lead.speedSeconds, firstContactAt: lead.firstContactAt };
  if (!isAutomatedVisitor(userAgent)) {
    const db = serviceRoleClient();
    if (db) {
      try {
        result = await recordLeadTouch(db, { leadId: lead.leadId, operatorId: lead.operatorId }, action, userAgent);
      } catch (error) {
        console.error('[lead-link]', lead.leadId, error instanceof Error ? error.message : error);
      }
    }
  }

  const line = recordedLine(result, result.first);
  if (wantsJson) {
    return Response.json({ ok: true, first: result.first, speed_seconds: result.speedSeconds, target, line }, { headers: HEADERS });
  }
  // The no-JavaScript button: go straight on to the app, or show the result.
  if (target) return new Response(null, { status: 303, headers: { ...HEADERS, Location: target } });
  return page(
    'Contact logged',
    `<p class="eyebrow">New lead</p><h1>${escapeHtml(lead.name)}</h1>${line || '<p class="ok">Logged.</p>'}`,
  );
}
