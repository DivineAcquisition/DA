import Image from 'next/image';

import { pageMetadata } from '@/lib/site/chrome';
import { FOUNDER, FOUNDER_PATH, SOCIALS } from '@/lib/site/content';

import { PageIntro, PageSection, SitePage } from '../components/page-parts';
import { SocialIcon } from '../components/primitives';

export const metadata = pageMetadata({ title: `${FOUNDER.name}, Founder | Divine Acquisition™`, description: FOUNDER.paragraphs[0], path: FOUNDER_PATH });

/** The founder's letter, word for word, beside their portrait. */
export default function FounderPage() {
  const [opening, ...letter] = FOUNDER.paragraphs;
  const { photo } = FOUNDER;
  return (
    <SitePage>
      <PageIntro label="Founder" headline={FOUNDER.headline} accent="a Responsibility." />
      <PageSection id={FOUNDER.id} className="pt-0 sm:pt-0">
        <div className="mx-auto grid max-w-5xl items-start gap-10 md:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <figure className="md:sticky md:top-28">
            <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(min-width: 768px) 380px, 92vw" loading="eager" className="h-auto w-full rounded-[24px] shadow-[0_0_0_1px_rgba(154,136,252,0.3),0_0_90px_-30px_rgba(90,35,252,0.9)]" />
            <figcaption className="mt-4 flex items-center justify-between gap-4">
              <span>
                <span className="block text-base font-medium text-white">{FOUNDER.name}</span>
                <span className="block text-sm text-[#b9b3d2]">{FOUNDER.title}</span>
              </span>
              <ul className="-mr-2 flex">
                {SOCIALS.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${FOUNDER.name} on ${social.label} (opens in a new tab)`}
                      className="flex size-10 items-center justify-center rounded-lg text-white/65 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#9a88fc]"
                    >
                      <SocialIcon id={social.id} />
                    </a>
                  </li>
                ))}
              </ul>
            </figcaption>
          </figure>
          <div>
            <p className="da-display text-2xl leading-snug font-medium text-pretty text-white sm:text-[1.7rem]">{opening}</p>
            <div className="mt-6 space-y-5 text-[17px] leading-relaxed text-pretty text-[#c9c3e0] sm:text-lg">
              {letter.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </PageSection>
    </SitePage>
  );
}
