import type { ComponentType, CSSProperties } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { BadgeCheck, CheckCircle2, GraduationCap, Mail, Send, Store, UserCheck } from 'lucide-react';
import { ButtonLink } from '@/app/site/components/primitives';
import { bodyText, PageHeading, PageIntro, PageSection, labelText, quietLink } from '@/app/site/components/page-parts';
import { cn } from '@/lib/utils';
import { SDR_MONTHLY_BASE } from '@/lib/careers/legacy';
import OperatorApplicationForm from '../components/OperatorApplicationForm';
import { Block, CareersFooter, CareersHeader, CareersShell, GlowFrame, QuestionPanel, StatusBadge, StepCards, surface } from '../components/careers-ui';

/* The SDR Placement program: its own page, form and desk. Pay comes from SDR_MONTHLY_BASE. */

const WISTIA_MEDIA_ID = 'lrplfrikyd';

const BASE = SDR_MONTHLY_BASE.replace('–', ' to ');

const facts = ['Remote', 'Full-time', 'Training provided', 'Paid twice a month'];

const steps = [
  { name: 'We train you', icon: <GraduationCap aria-hidden />, body: 'You learn the craft before you ever touch a live conversation: how to respond, qualify, and move someone to a booked appointment.' },
  { name: 'We certify you', icon: <BadgeCheck aria-hidden />, body: "You don't get placed until you can prove the standard. Certification is how we know you are ready for a real pipeline." },
  { name: 'We place you', icon: <Store aria-hidden />, body: 'You go inside a real business with one job that is yours: nobody who reaches out ever gets ignored.' },
];

const pay = [
  { label: 'Monthly base', value: SDR_MONTHLY_BASE },
  { label: 'On every appointment you book', value: 'Commission' },
  { label: 'Payout schedule', value: '2× / month' },
];

const after = [
  { name: 'Apply', icon: <Send aria-hidden />, body: 'Send the form on this page.' },
  { name: 'Read by a person', icon: <UserCheck aria-hidden />, body: 'Every application is read.' },
  { name: 'Invite and account', icon: <Mail aria-hidden />, body: 'Your login and your operator file.' },
  { name: 'Onboarding and Academy', icon: <GraduationCap aria-hidden />, body: 'Training before any live work.' },
  { name: 'Placed on a client', icon: <CheckCircle2 aria-hidden />, body: 'Your seat, your shift, your end-of-day report.' },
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
              <p className={labelText}>SDR Placement Role</p>
              <StatusBadge status="open" />
            </div>
          }
          headline="We’re hiring operators. Not virtual assistants."
          accent="Not virtual assistants."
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
          <GlowFrame className="mx-auto mt-12 max-w-4xl p-2 sm:p-2.5">
            <div className="overflow-hidden rounded-xl bg-black">
              <WistiaPlayer media-id={WISTIA_MEDIA_ID} aspect="1.7777777777777777" />
            </div>
          </GlowFrame>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {facts.map((fact) => (
              <li key={fact} className="rounded-full border border-[#9a88fc]/25 bg-c-elevated px-4 py-1.5 da-mono text-[13px] text-white">
                {fact}
              </li>
            ))}
          </ul>
        </PageIntro>

        <Block id="how" label="How placement works" headline="Trained, certified, then placed. In that order.">
          <StepCards label="How placement works" steps={steps} columns="md:grid-cols-3" />
        </Block>

        <Block id="pay" label="What you earn" headline="A base you can count on, plus upside you control.">
          <dl className="grid gap-4 md:grid-cols-3">
            {pay.map((item, index) => (
              <div key={item.label} className={cn(surface, 'flex flex-col-reverse justify-end p-6', index === 0 && 'border-[#9a88fc]/50 shadow-[0_0_70px_-28px_rgba(126,92,252,0.9)]')}>
                <dt className="mt-2 da-mono text-[13px] text-[#b9b3d2]">{item.label}</dt>
                <dd className={cn('da-display text-3xl font-semibold', index === 0 ? 'text-[#c3b6fe]' : 'text-white')}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block id="after" label="After you apply" headline="What happens next." lead="A person reads every application, and nothing reaches a client until you are trained and certified.">
          <StepCards label="What happens after you apply" steps={after} columns="sm:grid-cols-2 lg:grid-cols-5" />
        </Block>

        <Block id="faq" label="FAQ" headline="Questions about the role.">
          <QuestionPanel items={faqs} />
        </Block>

        {/* The application. It lands in the admin's Applicants inbox, the same
            one every Sales Operator posting uses. */}
        <PageSection id="apply" labelledBy="apply-title" className="border-t border-[#9a88fc]/10">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <PageHeading id="apply-title" label="Application" className="mx-auto lg:text-[2.35rem]">
                One job is yours: nobody gets ignored.
              </PageHeading>
              <p className={`${bodyText} mx-auto mt-5 max-w-2xl`}>If that sounds like the standard you want to be held to, start your application.</p>
            </div>
            <GlowFrame className="mt-10">
              <div className="border-b border-[#9a88fc]/20 px-5 py-5 sm:px-7">
                <h3 className="text-lg font-medium tracking-tight text-white">Apply for the SDR Placement Role</h3>
              </div>
              <OperatorApplicationForm roleSlug="sdr-placement" jobTitle="SDR Placement Role" />
            </GlowFrame>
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
