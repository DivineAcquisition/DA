import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CAREER_IMAGES, type CareerImage } from '@/lib/careers/imagery';
import { CareersFooter, CareersHeader, CareersShell, eyebrow, gutter, heroTitle, shell } from '../components/careers-ui';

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
      <main id="main" className={cn(gutter, 'py-16 sm:py-24')}>
        <div className={cn(shell, 'max-w-4xl')}>
          <Link href="/hiring" className="inline-flex items-center gap-2 text-sm text-c-muted hover:text-c-ink">
            <ArrowLeft className="size-4" aria-hidden />
            Careers
          </Link>
          <p className={cn(eyebrow, 'mt-10')}>Image credits</p>
          <h1 className={cn(heroTitle, 'mt-4')}>The works on this site</h1>
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-c-muted">
            Every artwork on the careers site is in the public domain. The museum works come from the Smithsonian Open Access release and are designated CC0 by
            the Smithsonian; credit is not required, and we give it anyway. Each file was adapted for this site as noted.
          </p>
          <ul className="mt-12 grid gap-6">
            {images.map((image) => (
              <li key={image.key} className="grid gap-6 rounded-xl border border-c-line bg-c-card p-5 sm:grid-cols-[160px_minmax(0,1fr)] sm:p-6">
                <div className="flex items-start justify-center rounded-lg bg-c-page p-3">
                  <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="160px" className="h-auto max-h-48 w-auto" />
                </div>
                <div>
                  <p className="text-lg font-medium tracking-tight text-c-ink">{image.title}</p>
                  <dl className="mt-3 grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-[8rem_minmax(0,1fr)]">
                    <dt className="text-c-muted">Creator</dt>
                    <dd className="text-c-ink">{image.creator}</dd>
                    <dt className="text-c-muted">Date</dt>
                    <dd className="text-c-ink">{image.date}</dd>
                    <dt className="text-c-muted">Medium</dt>
                    <dd className="text-c-ink">{image.medium}</dd>
                    <dt className="text-c-muted">Collection</dt>
                    <dd className="text-c-ink">
                      {image.institution}
                      {image.accession !== '—' ? `, ${image.accession}` : ''}
                    </dd>
                    <dt className="text-c-muted">License</dt>
                    <dd className="text-c-ink">{image.license === 'CC0 1.0' ? 'CC0 1.0 (public domain dedication)' : 'Public domain'}</dd>
                    <dt className="text-c-muted">Adaptation</dt>
                    <dd className="text-c-ink">{image.treatment}</dd>
                    {image.recordUrl ? (
                      <>
                        <dt className="text-c-muted">Museum record</dt>
                        <dd>
                          <a href={image.recordUrl} className="break-all text-c-violet underline underline-offset-2 hover:text-c-ink">
                            {image.recordUrl}
                          </a>
                        </dd>
                      </>
                    ) : null}
                  </dl>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <CareersFooter />
    </CareersShell>
  );
}
