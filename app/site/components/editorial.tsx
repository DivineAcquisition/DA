import Image from 'next/image';

import { IMAGERY, type ImageKey } from '@/lib/site/imagery';
import { cn } from '@/lib/utils';

/**
 * One licensed artwork from lib/site/imagery.ts, with its credit. Sources and
 * licences are recorded in docs/site-image-manifest.md.
 */
export function EditorialFigure({
  image,
  sizes,
  priority = false,
  className,
  frameClassName,
  caption = true,
  aspect,
}: {
  image: ImageKey;
  sizes: string;
  priority?: boolean;
  className?: string;
  frameClassName?: string;
  /** Show the caption and credit under the image. The credit always stays in the alt-adjacent figcaption when shown. */
  caption?: boolean;
  /** Crop to a fixed ratio (object-cover); defaults to the image's own. */
  aspect?: string;
}) {
  const art = IMAGERY[image];
  return (
    <figure className={cn('relative', className)}>
      <div
        className={cn('da-editorial rounded-[22px] border border-[#9a88fc]/15', frameClassName)}
        data-treatment={art.treatment}
        style={aspect ? { aspectRatio: aspect } : undefined}
      >
        <Image
          src={art.src}
          width={art.width}
          height={art.height}
          alt={art.alt}
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : 'lazy'}
          className={cn('block w-full select-none', aspect ? 'h-full object-cover' : 'h-auto')}
          style={aspect && 'focus' in art && art.focus ? { objectPosition: art.focus } : undefined}
        />
      </div>
      {caption ? (
        <figcaption className="mt-3 space-y-1">
          {art.caption ? <p className="text-[13px] leading-relaxed text-white/55">{art.caption}</p> : null}
          <p className="text-[11px] leading-relaxed text-white/30">{art.credit}</p>
        </figcaption>
      ) : null}
    </figure>
  );
}
