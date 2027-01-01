import type { Metadata } from 'next';
import Image from 'next/image';
import { PageIntro, PageSection } from '@/app/site/components/page-parts';
import { CAREER_IMAGES, type CareerImage } from '@/lib/careers/imagery';
import { CareersFooter, CareersHeader, CareersShell, surface } from '../components/careers-ui';

export const metadata: Metadata = {
  title: 'Image credits',
  description: 'Sources and licenses for the artworks shown on the Divine Acquisition careers site.',
  robots: { index: false, follow: true },
};

export default function CreditsPage() {
  const images: CareerImage[] = Object.values(CAREER_IMAGES);
  return (
    <CareersShell>
      <CareersHeader />
      <main id="main">
        <PageIntro
          label="Image credits"
          accent="this site."
          headline="The works on this site."
          lead="Every artwork on the careers site begins with a work in the public domain. The museums ask for no credit, and we give it anyway."
        />
        <PageSection className="pt-4 sm:pt-6">
          <ul className="mx-auto grid max-w-4xl gap-4">
            {images.map((image) => {
              const facts = [
                ['Creator', image.creator],
                ['Date', image.date],
                ['Medium', image.medium],
                ['Collection', `${image.institution}${image.accession !== '—' ? `, ${image.accession}` : ''}`],
                ['License', image.license === 'CC0 1.0' ? 'CC0 1.0 (public domain dedication)' : 'Public domain'],
                ['Adaptation', image.treatment],
                ['Used for', image.use],
              ];
              return (
                <li key={image.key} className={`${surface} grid gap-8 p-6 sm:p-8 sm:grid-cols-[220px_minmax(0,1fr)]`}>
                  <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="220px" className="mx-auto h-auto max-h-60 w-auto" />
                  <div>
                    <h2 className="text-xl font-medium tracking-tight text-white">{image.title}</h2>
                    <dl className="mt-4 grid gap-x-6 gap-y-1 text-[15px] leading-relaxed sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-y-2">
                      {facts.map(([label, value]) => (
                        <div key={label} className="contents">
                          <dt className="da-mono text-[13px] text-[#c3b6fe] max-sm:mt-2">{label}</dt>
                          <dd className="text-[#b9b3d2]">{value}</dd>
                        </div>
                      ))}
                      <dt className="da-mono text-[13px] text-[#c3b6fe] max-sm:mt-2">Museum record</dt>
                      <dd>
                        {image.recordUrls.map((url) => (
                          <a key={url} href={url} className="block py-0.5 break-all text-white! underline! decoration-[#9a88fc]/60! underline-offset-4">
                            {url}
                          </a>
                        ))}
                      </dd>
                    </dl>
                  </div>
                </li>
              );
            })}
          </ul>
        </PageSection>
      </main>
      <CareersFooter />
    </CareersShell>
  );
}
