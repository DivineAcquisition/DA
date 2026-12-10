import { describe, expect, it } from 'vitest';
import { parseClientLead } from './payload';
import { answerText, leadLetter, questionLabel } from './mail';
import { actionTarget, formatSpeed, isAutomatedVisitor, leadAction, leadLinkToken, leadLinks } from './links';
import { parseClientWin } from '@/lib/client-wins/payload';
import { winLetter } from '@/lib/client-wins/mail';
import { winSource } from '@/lib/client-wins/sources';

// What BACP's facebook-lead edge function sends (supabase/functions/_shared/da-wins.ts leadPayload).
const lead = {
  client: 'bay-area-cleaning-pros',
  event: 'lead.created',
  external_id: '1234567890123456',
  source: 'facebook_lead_ads',
  created_at: '2026-12-10T18:22:11.000Z',
  is_test: false,
  full_name: 'Jane Q Doe',
  first_name: 'Jane',
  last_name: 'Q Doe',
  email: 'Jane@Example.com',
  phone: '+15105551234',
  zip: '94110',
  city: null,
  state: null,
  platform: 'fb',
  is_organic: false,
  page_id: '445566',
  form_id: '998877',
  form_name: 'Free quote',
  campaign_id: '120210000000000003',
  campaign_name: 'BACP Leads Dec',
  adset_id: '120210000000000002',
  adset_name: 'Bay Area homeowners',
  ad_id: '120210000000000001',
  ad_name: 'Deep clean - video',
  answers: { what_size_is_your_home: '1,401 – 1,800 sq ft', 'Bad Key!': 'dropped' },
};

describe('client lead payload', () => {
  const events = winSource('bay-area-cleaning-pros')!.leads!.events;

  it('Bay Area Cleaning Pros reports Facebook leads', () => {
    expect(winSource('bay-area-cleaning-pros')?.leads?.source).toBe('bacp_facebook_lead_ads');
  });

  it('accepts only new leads, with an id and a way to reach the person', () => {
    expect(parseClientLead({ ...lead, event: 'booking.paid' }, events)).toEqual({
      ok: false,
      error: 'only new leads are accepted',
    });
    expect(parseClientLead({ ...lead, external_id: '' }, events).ok).toBe(false);
    expect(parseClientLead({ ...lead, email: null, phone: null }, events).ok).toBe(false);
  });

  it('normalises a Facebook lead', () => {
    const parsed = parseClientLead(lead, events);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.lead).toMatchObject({
      externalId: '1234567890123456',
      channel: 'facebook_lead_ads',
      createdAt: '2026-12-10T18:22:11.000Z',
      isTest: false,
      email: 'jane@example.com',
      postalCode: '94110',
      isOrganic: false,
      campaignName: 'BACP Leads Dec',
      adsetName: 'Bay Area homeowners',
      formName: 'Free quote',
      answers: { what_size_is_your_home: '1,401 – 1,800 sq ft' },
    });
  });

  it('a win from a lead form keeps the lead id and says so in the email', () => {
    const parsed = parseClientWin(
      {
        client: 'bay-area-cleaning-pros',
        event: 'booking.paid',
        external_id: 'b1',
        amount: 200,
        service: 'Deep Clean',
        customer_name: 'Jane Doe',
        attribution: { facebook_lead_id: '1234567890123456', meta_click: false },
      },
      ['booking.paid'],
    );
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.win.attribution.facebook_lead_id).toBe('1234567890123456');
    expect(winLetter({ clientName: 'Bay Area Cleaning Pros', win: parsed.win }).text).toContain(
      'Source: Facebook lead form',
    );
  });
});

describe('new lead email', () => {
  const parsed = parseClientLead(lead, ['lead.created']);
  if (!parsed.ok) throw new Error(parsed.error);

  it('names the operator who owns the lead, with a call button and the form answers', () => {
    const mail = leadLetter({ clientName: 'Bay Area Cleaning Pros', lead: parsed.lead, assignee: { name: 'Matthew Locsin' } });
    expect(mail.subject).toBe('New lead: Jane Q Doe — assigned to Matthew · Bay Area Cleaning Pros');
    expect(mail.text).toContain('Assigned to: Matthew Locsin');
    expect(mail.text).toContain('Matthew Locsin owns this lead');
    expect(mail.text).toContain('Phone: +15105551234');
    expect(mail.text).toContain('What size is your home: 1,401 – 1,800 sq ft');
    expect(mail.text).toContain('Campaign: BACP Leads Dec');
    expect(mail.html).toContain('tel:+15105551234');
  });

  it('says so when nobody is placed on the account', () => {
    const mail = leadLetter({ clientName: 'Bay Area Cleaning Pros', lead: parsed.lead, assignee: null });
    expect(mail.subject).toBe('New lead: Jane Q Doe · Bay Area Cleaning Pros');
    expect(mail.text).toContain('Assigned to: Unassigned');
  });

  it('turns form keys into questions, and choice keys into words', () => {
    expect(questionLabel('when_do_you_want_the_clean')).toBe('When do you want the clean');
    expect(answerText('yes,_call_me_now')).toBe('Yes, call me now');
    expect(answerText('text_me_first_instead')).toBe('Text me first instead');
    expect(answerText('false')).toBe('No');
    expect(answerText('1,401 – 1,800 sq ft')).toBe('1,401 – 1,800 sq ft');
    expect(answerText('jane_doe@example.com')).toBe('jane_doe@example.com');
  });

  it("times the assignee's speed-to-lead through their own links", () => {
    const token = 'a'.repeat(48);
    const links = leadLinks(token, parsed.lead, 'https://admin.example.com/');
    const mail = leadLetter({ clientName: 'Bay Area Cleaning Pros', lead: parsed.lead, assignee: { name: 'Ellie Pangilinan' }, links });
    expect(links.call).toBe(`https://admin.example.com/l/${token}?a=call`);
    expect(mail.html).toContain(`/l/${token}?a=call`);
    expect(mail.html).toContain(`/l/${token}?a=text`);
    expect(mail.html).toContain(`/l/${token}?a=contacted`);
    expect(mail.html).not.toContain('href="tel:');
    expect(mail.text).toContain('Speed-to-lead is timed for Ellie');
    expect(mail.text).toContain('Opted in:');
  });

  it('keeps plain links when nobody owns the lead', () => {
    const links = leadLinks('b'.repeat(48), parsed.lead, 'https://admin.example.com');
    const mail = leadLetter({ clientName: 'Bay Area Cleaning Pros', lead: parsed.lead, assignee: null, links });
    expect(mail.html).toContain('tel:+15105551234');
    expect(mail.html).not.toContain('/l/');
  });
});

describe('speed-to-lead links', () => {
  it('accepts only real tokens and actions', () => {
    expect(leadLinkToken('A'.repeat(48))).toBe('a'.repeat(48));
    expect(leadLinkToken('abc')).toBeNull();
    expect(leadAction('TEXT')).toBe('text');
    expect(leadAction('delete')).toBeNull();
  });

  it('opens the right app after the tap', () => {
    const lead = { phone: '+1 (510) 555-1234', email: 'jane@example.com' };
    expect(actionTarget('call', lead)).toBe('tel:+15105551234');
    expect(actionTarget('text', lead)).toBe('sms:+15105551234');
    expect(actionTarget('email', lead)).toBe('mailto:jane@example.com');
    expect(actionTarget('contacted', lead)).toBeNull();
    expect(leadLinks('c'.repeat(48), { phone: null, email: 'x@y.com' }, 'https://a.b').call).toBeNull();
  });

  it('does not count link checkers as contact', () => {
    expect(isAutomatedVisitor('Mozilla/5.0 (compatible; Googlebot/2.1)')).toBe(true);
    expect(isAutomatedVisitor('')).toBe(true);
    expect(isAutomatedVisitor('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148')).toBe(false);
  });

  it('formats response times', () => {
    expect(formatSpeed(38)).toBe('38s');
    expect(formatSpeed(245)).toBe('4m 05s');
    expect(formatSpeed(4320)).toBe('1h 12m');
    expect(formatSpeed(null)).toBe('');
  });
});
