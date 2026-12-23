import { describe, expect, it } from 'vitest';

import { assessmentVslEmbedUrl, youtubeIdFrom } from './assessment-vsl';

describe('assessment VSL', () => {
  it('defaults to the most recent long-form YouTube video on youtube-nocookie', () => {
    expect(assessmentVslEmbedUrl({})).toBe('https://www.youtube-nocookie.com/embed/bdBuALn7y7s?rel=0&modestbranding=1');
  });

  it('accepts a YouTube id or link from NEXT_PUBLIC_ACQ_VSL_YOUTUBE_ID', () => {
    expect(assessmentVslEmbedUrl({ NEXT_PUBLIC_ACQ_VSL_YOUTUBE_ID: 'T_xnC_iT4FU' })).toContain('/embed/T_xnC_iT4FU?');
    expect(assessmentVslEmbedUrl({ NEXT_PUBLIC_ACQ_VSL_YOUTUBE_ID: 'https://youtu.be/T_xnC_iT4FU?si=abc' })).toContain('/embed/T_xnC_iT4FU?');
    expect(assessmentVslEmbedUrl({ NEXT_PUBLIC_ACQ_VSL_YOUTUBE_ID: 'https://www.youtube.com/watch?v=T_xnC_iT4FU' })).toContain('/embed/T_xnC_iT4FU?');
    expect(assessmentVslEmbedUrl({ NEXT_PUBLIC_ACQ_VSL_YOUTUBE_ID: 'not a video' })).toContain('/embed/bdBuALn7y7s?');
  });

  it('lets ACQ_VSL_EMBED_URL point at any https player', () => {
    expect(assessmentVslEmbedUrl({ ACQ_VSL_EMBED_URL: 'https://fast.wistia.net/embed/iframe/abc123' })).toBe(
      'https://fast.wistia.net/embed/iframe/abc123',
    );
    expect(assessmentVslEmbedUrl({ ACQ_VSL_EMBED_URL: 'http://insecure.example' })).toContain('/embed/bdBuALn7y7s?');
  });

  it('parses YouTube ids', () => {
    expect(youtubeIdFrom('https://www.youtube.com/shorts/DJtxOIZAt0I')).toBe('DJtxOIZAt0I');
    expect(youtubeIdFrom('')).toBeNull();
  });
});
