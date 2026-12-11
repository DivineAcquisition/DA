import 'server-only';

import { appUrl } from '@/lib/apps';
import { greetingName, renderEmailHtml, textFooter } from '@/lib/email/layout';
import { idempotencyKey, uniqueEmails } from '@/lib/email/policy';
import { loadEmailIdentity, sendAppEmail } from '@/lib/email/service';
import { serviceRoleClient } from '@/lib/workspace/db';
import type { Position, SubmissionKind } from './positions';

/**
 * What happens after a careers submission is on record: the candidate gets a
 * plain confirmation (no timeline promised), and the hiring inbox and DA Admins
 * are told, with a link to the Talent desk. The database has already raised an
 * owner alert, so a failure here never loses the submission; it is logged and
 * the send can be retried from the email log.
 */

export type CareerNotice = {
  applicationId: string;
  position: Pick<Position, 'slug' | 'title'>;
  kind: SubmissionKind;
  updated: boolean;
  fullName: string;
  email: string;
  location: string;
};

const quiet = { alertSuppressed: async () => {}, alertGaveUp: async () => {} };

export function candidateEmail(notice: CareerNotice) {
  const interest = notice.kind === 'expression_of_interest';
  const subject = interest ? `Your interest in the ${notice.position.title} position` : `Your application for ${notice.position.title}`;
  const paragraphs = interest
    ? [
        `Thank you for registering your interest in the ${notice.position.title} position at Divine Acquisition.`,
        'This position is part of our Talent Network, which means we are not hiring for it today. Your submission is on record and will be read by a person.',
        'If the position is authorized, we will contact you before anything else happens. You do not need to submit again; if your details change, send the form again and it will update your record.',
      ]
    : [
        `Thank you for applying for the ${notice.position.title} position at Divine Acquisition.`,
        'Your application is on record and will be read by a person. If we would like to continue, we will contact you to arrange an initial conversation.',
        'If your details change, send the form again and it will update your application rather than create a second one.',
      ];
  const footer = { reason: 'You received this because you submitted the careers form at hiring.divineacquisition.io.', replyTo: null };
  return {
    subject,
    html: renderEmailHtml({
      subject,
      preheader: paragraphs[0],
      eyebrow: 'Divine Acquisition Careers',
      title: interest ? 'Your interest is on record' : 'Your application is on record',
      greeting: greetingName(notice.fullName),
      paragraphs,
      cta: null,
      footer,
    }),
    text: [`Hi ${greetingName(notice.fullName)},`, '', ...paragraphs, '', ...textFooter(footer)].join('\n'),
  };
}

async function admins(): Promise<{ id: string; email: string }[]> {
  const client = serviceRoleClient();
  if (!client) return [];
  const { data } = await client.from('profile').select('id, email').in('role', ['owner', 'admin']).eq('state', 'active');
  return ((data ?? []) as { id: string; email: string }[]).filter((row) => row.email);
}

export async function notifyCareerSubmission(notice: CareerNotice): Promise<void> {
  const label = notice.kind === 'application' ? 'Application' : 'Talent Network interest';
  try {
    if (!notice.updated) {
      const identity = await loadEmailIdentity('client');
      const mail = candidateEmail(notice);
      await sendAppEmail(
        {
          purpose: 'client',
          to: notice.email,
          replyTo: identity.replyTo,
          subject: mail.subject,
          html: mail.html,
          text: mail.text,
          template: 'careers-received',
          idempotencyKey: idempotencyKey(['careers-received', notice.applicationId]),
          event: 'careers.received',
          related: { relatedType: 'role_application', relatedId: notice.applicationId },
          payload: { role: notice.position.slug, kind: notice.kind },
        },
        quiet,
      );
    }
  } catch (error) {
    console.error('careers: candidate confirmation failed', error);
  }

  try {
    const href = `${appUrl('admin')}/workspace/talent/${notice.applicationId}`;
    const identity = await loadEmailIdentity('alerts');
    const people = await admins().catch(() => []);
    const subject = `${label}${notice.updated ? ' (updated)' : ''}: ${notice.position.title} · ${notice.fullName}`;
    const paragraphs = [
      `${notice.fullName} (${notice.email}, ${notice.location}) ${notice.updated ? 'updated their submission for' : notice.kind === 'application' ? 'applied for' : 'registered interest in'} ${notice.position.title}.`,
      'Read it on the Talent desk. Stages are moved by a person; nothing is decided automatically.',
    ];
    const footer = { reason: 'You received this because you are a DA Admin or the hiring inbox.', replyTo: null };
    const html = renderEmailHtml({
      subject,
      preheader: paragraphs[0],
      eyebrow: 'DA Talent',
      title: notice.updated ? 'A submission was updated' : notice.kind === 'application' ? 'New application' : 'New Talent Network interest',
      paragraphs,
      cta: { href, label: 'Open on the Talent desk' },
      footer,
    });
    const text = [...paragraphs, '', `Open on the Talent desk: ${href}`, '', ...textFooter(footer)].join('\n');
    for (const to of uniqueEmails([identity.replyTo, ...people.map((person) => person.email)])) {
      await sendAppEmail(
        {
          purpose: 'alerts',
          to,
          replyTo: notice.email,
          subject,
          html,
          text,
          template: 'careers-alert',
          idempotencyKey: idempotencyKey(['careers-alert', notice.applicationId, notice.updated ? 'updated' : 'new', to]),
          event: 'careers.alert',
          related: { relatedType: 'role_application', relatedId: notice.applicationId },
          payload: { role: notice.position.slug, kind: notice.kind, updated: notice.updated },
        },
        quiet,
      );
    }
    const client = serviceRoleClient();
    if (client && people.length) {
      await client.from('staff_notification').insert(
        people.map((person) => ({
          recipient_profile_id: person.id,
          kind: 'careers.submission',
          severity: 'informational',
          title: subject,
          body: paragraphs[0],
        })),
      );
    }
  } catch (error) {
    console.error('careers: hiring alert failed', error);
  }
}
