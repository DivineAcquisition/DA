/**
 * The VSL on the acq.divineacquisition.io Assessment landing.
 *
 * Until Malik's new VSL is recorded, the page plays his most recent long-form
 * YouTube video. To swap in the new VSL, set one environment variable in
 * Vercel and redeploy:
 * - NEXT_PUBLIC_ACQ_VSL_YOUTUBE_ID: a YouTube video id (e.g. bdBuALn7y7s) or a
 *   YouTube link (watch, youtu.be, shorts or embed);
 * - ACQ_VSL_EMBED_URL: any https embeddable player URL (YouTube, Wistia,
 *   Vimeo, Loom...). Wins over the YouTube id when set.
 * With neither set, the default below is used.
 */

export const ACQ_VSL_DEFAULT_YOUTUBE_ID = 'bdBuALn7y7s';

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

function youtubeEmbed(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}

/** Pulls a YouTube video id out of an id or any common YouTube URL. */
export function youtubeIdFrom(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (YOUTUBE_ID.test(v)) return v;
  try {
    const url = new URL(v);
    const host = url.hostname.replace(/^(www|m)\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const fromQuery = url.searchParams.get('v') ?? '';
      if (YOUTUBE_ID.test(fromQuery)) return fromQuery;
      const parts = url.pathname.split('/').filter(Boolean);
      const idx = parts.findIndex((p) => ['embed', 'shorts', 'live', 'v'].includes(p));
      const id = idx >= 0 ? (parts[idx + 1] ?? '') : '';
      return YOUTUBE_ID.test(id) ? id : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function assessmentVslEmbedUrl(env: Record<string, string | undefined> = process.env): string {
  const custom = env.ACQ_VSL_EMBED_URL?.trim() || env.NEXT_PUBLIC_ACQ_VSL_EMBED_URL?.trim() || '';
  if (custom && /^https:\/\//i.test(custom)) {
    const id = youtubeIdFrom(custom);
    return id && /youtube|youtu\.be/i.test(custom) ? youtubeEmbed(id) : custom;
  }
  const fromEnv = env.NEXT_PUBLIC_ACQ_VSL_YOUTUBE_ID?.trim() || env.ACQ_VSL_YOUTUBE_ID?.trim() || '';
  const id = youtubeIdFrom(fromEnv) ?? ACQ_VSL_DEFAULT_YOUTUBE_ID;
  return youtubeEmbed(id);
}
