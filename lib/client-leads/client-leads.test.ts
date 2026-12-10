import { describe, expect, it } from 'vitest';
import { parseClientLead } from './payload';
import { leadLetter, questionLabel } from './mail';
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

  it('turns form keys into questions', () => {
    expect(questionLabel('when_do_you_want_the_clean')).toBe('When do you want the clean');
  });
});
