import 'server-only';

import { DASH_YOUTUBE_CHANNEL_ID, YOUTUBE_API_KEY } from './config';
import type { VideoStats } from './types';

/**
 * Per-video stats from the YouTube Data API v3, read with an API key (no
 * OAuth). Without YOUTUBE_API_KEY the dashboard still works: video rows show
 * the raw video id from attribution and view counts stay blank.
 *
 * Cached for an hour — YouTube view counts do not need to be fresher than
 * that, and the key's daily quota stays untouched.
 */

const API = 'https://www.googleapis.com/youtube/v3';
const TTL_MS = 60 * 60 * 1000;

let cache: { at: number; videos: VideoStats[] } | null = null;

const str = (value: unknown): string => (typeof value === 'string' ? value : '');
const count = (value: unknown): number | null => {
  const parsed = typeof value === 'string' || typeof value === 'number' ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
};

async function get<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${API}/${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set('key', YOUTUBE_API_KEY);
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`YouTube ${path} failed (${response.status})`);
  return (await response.json()) as T;
}

async function loadChannelVideos(): Promise<VideoStats[]> {
  const channel = await get<{ items?: Array<{ contentDetails?: { relatedPlaylists?: { uploads?: string } } }> }>(
    'channels',
    { part: 'contentDetails', id: DASH_YOUTUBE_CHANNEL_ID },
  );
  const uploads = channel.items?.[0]?.contentDetails?.relatedPlaylists?.uploads ?? '';
  if (!uploads) return [];

  const ids: string[] = [];
  let pageToken = '';
  for (let page = 0; page < 4; page += 1) {
    const playlist = await get<{
      items?: Array<{ contentDetails?: { videoId?: string } }>;
      nextPageToken?: string;
    }>('playlistItems', {
      part: 'contentDetails',
      playlistId: uploads,
      maxResults: '50',
      ...(pageToken ? { pageToken } : {}),
    });
    for (const item of playlist.items ?? []) {
      const videoId = str(item.contentDetails?.videoId);
      if (videoId) ids.push(videoId);
    }
    pageToken = playlist.nextPageToken ?? '';
    if (!pageToken) break;
  }

  const videos: VideoStats[] = [];
  for (let start = 0; start < ids.length; start += 50) {
    const detail = await get<{
      items?: Array<{
        id?: string;
        snippet?: { title?: string; publishedAt?: string };
        statistics?: { viewCount?: string; likeCount?: string; commentCount?: string };
      }>;
    }>('videos', { part: 'snippet,statistics', id: ids.slice(start, start + 50).join(',') });
    for (const item of detail.items ?? []) {
      if (!item.id) continue;
      videos.push({
        videoId: item.id,
        title: str(item.snippet?.title) || item.id,
        publishedAt: str(item.snippet?.publishedAt),
        views: count(item.statistics?.viewCount),
        likes: count(item.statistics?.likeCount),
        comments: count(item.statistics?.commentCount),
      });
    }
  }
  return videos;
}

export async function fetchChannelVideos(): Promise<{ videos: VideoStats[]; warning: string | null }> {
  if (!YOUTUBE_API_KEY) {
    return {
      videos: [],
      warning:
        'YOUTUBE_API_KEY is not set, so video titles and view counts are blank. Attribution by video id still works.',
    };
  }
  if (cache && Date.now() - cache.at < TTL_MS) return { videos: cache.videos, warning: null };
  try {
    const videos = await loadChannelVideos();
    cache = { at: Date.now(), videos };
    return { videos, warning: null };
  } catch (error) {
    return {
      videos: cache?.videos ?? [],
      warning: `YouTube stats did not load: ${error instanceof Error ? error.message : 'unknown error'}`,
    };
  }
}
