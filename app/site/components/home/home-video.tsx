'use client';

import { Play } from 'lucide-react';
import Image from 'next/image';
import Script from 'next/script';
import { useState, type ComponentType, type CSSProperties } from 'react';

import { track } from '../analytics';

const WistiaPlayer = 'wistia-player' as unknown as ComponentType<{ 'media-id': string; aspect?: string; autoplay?: string; style?: CSSProperties }>;

/**
 * The approved VSL behind its poster, on the same Wistia embed as the acq
 * landing page. Nothing loads from Wistia until the press, the 16:9 box is
 * reserved up front, and no advertising pixel runs here. If the player cannot
 * load, the poster stays and a line says so.
 */
export function HomeVideo({ mediaId, poster, posterAlt, length }: { mediaId: string; poster: string; posterAlt: string; length: string }) {
  const [state, setState] = useState<'idle' | 'playing' | 'failed'>('idle');
  const fail = () => setState('failed');
  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-[0_0_0_1px_rgba(154,136,252,0.3),0_50px_120px_-40px_rgba(0,0,0,0.95)] sm:rounded-3xl">
        {state === 'playing' ? (
          <>
            <Script src="https://fast.wistia.com/player.js" strategy="afterInteractive" onError={fail} />
            <Script src={`https://fast.wistia.com/embed/${mediaId}.js`} strategy="afterInteractive" type="module" onError={fail} />
            <WistiaPlayer media-id={mediaId} aspect="1.7777777777777777" autoplay="true" style={{ display: 'block', width: '100%' }} />
          </>
        ) : (
          <>
            <Image src={poster} alt={posterAlt} fill sizes="(min-width: 960px) 896px, 100vw" className="object-cover" />
            {state === 'idle' ? (
              <button
                type="button"
                onClick={() => {
                  setState('playing');
                  track('video_open', { video: mediaId, placement: 'hero' });
                }}
                aria-label={`Play the video, ${length}`}
                className="group absolute inset-0 outline-none focus-visible:ring-4 focus-visible:ring-[#b59aff] focus-visible:ring-inset"
              >
                <span className="absolute top-[41%] left-[63.3%] flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#5a23fc] transition-transform group-hover:scale-105 motion-reduce:transition-none sm:size-20">
                  <Play className="ml-[6%] size-[42%] fill-current" strokeWidth={1.5} aria-hidden />
                </span>
                <span className="absolute right-3 bottom-3 rounded-lg bg-[#0b0a11]/85 px-2.5 py-1 text-[13px] font-medium text-white tabular-nums">{length}</span>
              </button>
            ) : null}
          </>
        )}
      </div>
      {state === 'failed' ? (
        <p role="status" className="mt-3 text-center text-sm text-[#b9b3d2]">
          The video could not load. You can read how both services work below.
        </p>
      ) : null}
    </div>
  );
}
