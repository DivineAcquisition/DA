import type { ComponentType, CSSProperties } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { ButtonLink } from '@/app/site/components/primitives';
import { bodyText, NumberedRows, PageHeading, PageIntro, PageSection, Questions, quietLink } from '@/app/site/components/page-parts';
import { SDR_MONTHLY_BASE } from '@/lib/careers/legacy';
import OperatorApplicationForm from '../components/OperatorApplicationForm';
import { CareersFooter, CareersHeader, CareersShell, Split, StatusBadge } from '../components/careers-ui';

/* The SDR Placement program: its own page, form and desk. Pay comes from SDR_MONTHLY_BASE. */

const WISTIA_MEDIA_ID = 'lrplfrikyd';

const BASE = SDR_MONTHLY_BASE.replace('–', ' to ');

const steps = [
  { name: 'We train you', body: 'You learn the craft before you ever touch a live conversation: how to respond, qualify, and move someone to a booked appointment.' },
  { name: 'We certify you', body: "You don't get placed until you can prove the standard. Certification is how we know you are ready for a real pipeline." },
  { name: 'We place you', body: 'You go inside a real business with one job that is yours: nobody who reaches out ever gets ignored.' },
];

const pay = [
  { label: 'Monthly base', value: SDR_MONTHLY_BASE },
  { label: 'Commission', value: 'On every appointment you book' },
  { label: 'Payouts', value: 'Twice a month' },
];

const after = [
  { name: 'Apply', body: 'Send the form on this page.' },
  { name: 'Read by a person', body: 'Every application is read.' },
  { name: 'Invite and account', body: 'Your login and your operator file.' },
  { name: 'Onboarding and Academy', body: 'Training before any live work.' },
  { name: 'Placed on a client', body: 'Your seat, your shift, your end-of-day report.' },
];

const faqs = [
  {
    q: 'Do I need sales experience?',
    a: 'No. You are trained before you touch a live conversation, and certified before you are placed inside a business.',
  },
  {
    q: 'How am I paid?',
    a: `${SDR_MONTHLY_BASE.replace('–', ' to ')} a month base, plus commission on every appointment you book. Payouts go out twice a month.`,
  },
  {
    q: 'Is it remote?',
    a: 'Yes. The role is remote and full-time.',
  },
  {
    q: 'What happens after I apply?',
    a: 'A person reads your application. If we move you forward, you get an email to set up your account and your operator file opens. Onboarding and training come before any placement.',
  },
];

// `wistia-player` is a custom element registered by Wistia's player script.
const WistiaPlayer = 'wistia-player' as unknown as ComponentType<{
  'media-id': string;
  aspect?: string;
  style?: CSSProperties;
}>;

export default function SdrPlacementPage() {
  return (
    <CareersShell>
      <Script src="https://fast.wistia.com/player.js" strategy="afterInteractive" />
      <Script src={`https://fast.wistia.com/embed/${WISTIA_MEDIA_ID}.js`} strategy="afterInteractive" type="module" />
      <style>{`wistia-player[media-id='${WISTIA_MEDIA_ID}']:not(:defined) { background: center / contain no-repeat url('https://fast.wistia.com/embed/medias/${WISTIA_MEDIA_ID}/swatch'); display: block; filter: blur(5px); padding-top:56.25%; }`}</style>

      <CareersHeader action={{ href: '#apply', label: 'Apply now' }} />
      <main id="main">
        <PageIntro
          above={
            <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
              <p className="text-[15px] text-[#c3b6fe]">SDR Placement Role</p>
              <StatusBadge status="open" />
            </div>
          }
          headline="We’re hiring operators. Not virtual assistants."
          lead={`We train you, certify you, and place you inside a real business where one job is yours: nobody who reaches out ever gets ignored. ${BASE} a month base, plus commission on every appointment you book.`}
          action={
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href="#apply" className="w-full sm:w-auto">
                Apply Now
              </ButtonLink>
              <ButtonLink href="#how" variant="ghost" className="w-full sm:w-auto">
                How Placement Works
              </ButtonLink>
            </div>
          }
        >
          <p className="mt-4 text-sm text-[#aaa4c4]">Remote, full-time, training provided, paid twice a month</p>
          <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-2xl border border-[#9a88fc]/25 bg-black shadow-[0_40px_120px_-50px_rgba(90,35,252,0.9)]">
            <WistiaPlayer media-id={WISTIA_MEDIA_ID} aspect="1.7777777777777777" />
          </div>
        </PageIntro>

        <Split id="how" headline="Trained, certified, then placed. In that order.">
          <NumberedRows rows={steps} />
        </Split>

        <Split id="pay" headline="A base you can count on, plus upside you control.">
          <dl>
            {pay.map((item) => (
              <div key={item.label} className="grid gap-x-6 gap-y-1 border-t border-[#9a88fc]/20 py-5 last:border-b sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-baseline">
                <dt className="text-base text-[#c3b6fe]">{item.label}</dt>
                <dd className="da-display text-xl font-semibold text-white sm:text-2xl">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Split>

        <Split id="after" headline="What happens next." lead="A person reads every application, and nothing reaches a client until you are trained and certified.">
          <NumberedRows rows={after} />
        </Split>

        <Split id="faq" headline="Questions about the role.">
          <Questions items={faqs} />
        </Split>

        {/* The application. It lands in the admin's Applicants inbox, the same
            one every Sales Operator posting uses. */}
        <PageSection id="apply" labelledBy="apply-title" className="border-t border-[#9a88fc]/10">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <PageHeading id="apply-title" className="mx-auto lg:text-[2.8rem]">
                One job is yours: nobody gets ignored.
              </PageHeading>
              <p className={`${bodyText} mx-auto mt-5 max-w-2xl`}>If that sounds like the standard you want to be held to, start your application.</p>
            </div>
            <div className="mt-10 rounded-2xl border border-c-line bg-c-card">
              <OperatorApplicationForm roleSlug="sdr-placement" jobTitle="SDR Placement Role" />
            </div>
            <p className="mt-6 text-center">
              <Link href="/hiring#opportunities" className={quietLink}>
                See all roles
              </Link>
            </p>
          </div>
        </PageSection>
      </main>
      <CareersFooter />
    </CareersShell>
  );
}
