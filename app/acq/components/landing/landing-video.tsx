'use client';

import { Play } from 'lucide-react';
import Image from 'next/image';
import Script from 'next/script';
import { useRef, useState, type ComponentType, type CSSProperties } from 'react';

import { LANDING_VIDEO } from '@/lib/acq/landing-content';
import { cn } from '@/lib/utils';

import { trackPixel } from '../MetaPixel';

const WistiaPlayer = 'wistia-player' as unknown as ComponentType<{
  'media-id': string;
  aspect?: string;
  autoplay?: string;
  style?: CSSProperties;
}>;

/**
 * The VSL behind its own thumbnail. Wistia's scripts load on the first press,
 * so the page stays light for visitors who never play it. The scripts and the
 * :not(:defined) placeholder match the embed code Wistia issued. A video with
 * `src` is served from public/ instead, and nothing of it loads until the press.
 */
type Vsl = { poster: string; posterAlt: string; length: string } & (
  | { mediaId: string; src?: undefined }
  | { src: string; captions: string }
);

export function LandingVideo({
  video = LANDING_VIDEO,
  contentName = 'Discovery call VSL',
  playClassName = 'top-[41%] left-[63.3%]',
}: {
  video?: Vsl;
  contentName?: string;
  /** Where the play button sits, so it stays clear of the thumbnail's words and face. */
  playClassName?: string;
}) {
  const [started, setStarted] = useState(false);
  const file = useRef<HTMLVideoElement>(null);
  const mediaId = video.src === undefined ? video.mediaId : '';

  function play() {
    setStarted(true);
    // Inside the press itself, or phones refuse to start a video with sound.
    file.current?.play().catch(() => {});
    trackPixel('ViewContent', { content_name: contentName, content_ids: [mediaId || contentName] });
  }

  return (
    <div className="relative">
      <div aria-hidden className="absolute -inset-x-6 -inset-y-8 rounded-[4rem] bg-[#5a23fc]/35 blur-[90px]" />
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-[0_0_0_1px_rgba(154,136,252,0.3),0_50px_120px_-40px_rgba(0,0,0,0.95)] sm:rounded-3xl">
        {video.src !== undefined ? (
          <video ref={file} src={video.src} poster={started ? video.poster : undefined} controls={started} playsInline preload="none" className="absolute inset-0 size-full">
            <track kind="captions" src={video.captions} srcLang="en" label="English" />
          </video>
        ) : null}
        {started && mediaId ? (
          <>
            <Script src="https://fast.wistia.com/player.js" strategy="afterInteractive" />
            <Script src={`https://fast.wistia.com/embed/${mediaId}.js`} strategy="afterInteractive" type="module" />
            <style>{`wistia-player[media-id='${mediaId}']:not(:defined) { background: center / contain no-repeat url('https://fast.wistia.com/embed/medias/${mediaId}/swatch'); display: block; filter: blur(5px); padding-top:56.25%; }`}</style>
            <WistiaPlayer media-id={mediaId} aspect="1.7777777777777777" autoplay="true" style={{ display: 'block', width: '100%' }} />
          </>
        ) : started ? null : (
          <button
            type="button"
            onClick={play}
            data-cta="vsl_play"
            data-placement="video"
            aria-label={`Play the video, ${video.length}`}
            className="group absolute inset-0 cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-[#b59aff] focus-visible:ring-inset"
          >
            <Image
              src={video.poster}
              alt={video.posterAlt}
              fill
              sizes="(min-width: 1040px) 960px, 100vw"
              loading="eager"
              fetchPriority="high"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015]"
            />
            <span className={cn('absolute flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#5a23fc] shadow-[0_18px_50px_-10px_rgba(20,0,80,0.8)] transition-transform duration-300 group-hover:scale-105 sm:size-20 lg:size-24', playClassName)}>
              <Play className="ml-[6%] size-[42%] fill-current" strokeWidth={1.5} aria-hidden />
            </span>
            <span className="absolute right-3 bottom-3 rounded-lg bg-[#0b0a11]/85 px-2.5 py-1 text-[13px] font-medium text-white tabular-nums sm:right-5 sm:bottom-5">
              {video.length}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
