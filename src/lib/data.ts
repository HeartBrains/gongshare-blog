import type {
  BlogsDataset,
  GalleryDataset,
  PodcastEpisode,
  PodcastsDataset,
  SocialFeedDataset,
} from '../types';

let cachedDataset: BlogsDataset | null = null;
let cachedPodcasts: PodcastsDataset | null = null;
let cachedGallery: GalleryDataset | null = null;
let cachedSocialFeed: SocialFeedDataset | null = null;
const articleCache = new Map<string, { format: 'markdown' | 'html'; content: string; syncMode?: string }>();

export async function fetchBlogsDataset(force = false): Promise<BlogsDataset> {
  if (cachedDataset && !force) return cachedDataset;

  // Try Cloudflare Edge Function /api/blogs first, fall back to static /data/posts.json (e.g. vite dev/preview)
  const endpoints = ['/api/blogs', '/data/posts.json'];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint);
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('json')) continue;
      const data = (await res.json()) as BlogsDataset;
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        cachedDataset = data;
        return data;
      }
    } catch {
      // try next fallback
    }
  }

  throw new Error('ไม่สามารถโหลดข้อมูลบทความจาก Gongshare ได้');
}

export async function fetchPodcastsDataset(force = false): Promise<PodcastsDataset> {
  if (cachedPodcasts && !force) return cachedPodcasts;

  // Try Cloudflare Edge Function /api/podcasts first, fall back to static /data/podcasts.json
  const endpoints = ['/api/podcasts', '/data/podcasts.json'];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint);
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('json')) continue;
      const data = (await res.json()) as PodcastsDataset;
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        cachedPodcasts = data;
        return data;
      }
    } catch {
      // try next fallback
    }
  }

  throw new Error('ไม่สามารถโหลดข้อมูลพอดแคสต์จาก Gongshare ได้');
}

export async function fetchGalleryDataset(force = false): Promise<GalleryDataset> {
  if (cachedGallery && !force) return cachedGallery;

  const endpoints = ['/api/gallery?limit=5', '/data/gallery.json'];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint);
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('json')) continue;
      const data = (await res.json()) as GalleryDataset;
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        cachedGallery = data;
        return data;
      }
    } catch {
      // try next fallback
    }
  }

  throw new Error('ไม่สามารถโหลดภาพแกลเลอรีจาก Gongshare ได้');
}

export async function fetchSocialFeedDataset(force = false): Promise<SocialFeedDataset> {
  if (cachedSocialFeed && !force) return cachedSocialFeed;

  const endpoints = ['/api/social-feed', '/data/social-feed.json'];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint);
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('json')) continue;
      const data = (await res.json()) as SocialFeedDataset;
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        cachedSocialFeed = data;
        return data;
      }
    } catch {
      // try next fallback
    }
  }

  throw new Error('ไม่สามารถโหลดข้อมูล Social Feed จาก Gongshare ได้');
}

export function findPodcastsForPost(
  episodes: PodcastEpisode[],
  postId: string
): PodcastEpisode[] {
  const target = postId.trim().toUpperCase();
  return episodes.filter((ep) =>
    ep.Source_Post_IDs.some((id) => id.toUpperCase() === target)
  );
}

export async function fetchArticleContent(
  docId: string
): Promise<{ format: 'markdown' | 'html'; content: string; syncMode?: string }> {
  if (articleCache.has(docId)) {
    return articleCache.get(docId)!;
  }

  // 1. Try Cloudflare Edge Function /api/docs/:docId
  try {
    const res = await fetch(`/api/docs/${encodeURIComponent(docId)}`);
    if (res.ok && (res.headers.get('content-type') || '').includes('json')) {
      const payload = await res.json();
      if (payload.success) {
        const result =
          payload.format === 'html' && payload.html
            ? { format: 'html' as const, content: payload.html as string, syncMode: payload.syncMode }
            : {
                format: 'markdown' as const,
                content: (payload.markdown || '') as string,
                syncMode: payload.syncMode,
              };
        articleCache.set(docId, result);
        return result;
      }
    }
  } catch {
    // fall back to static JSON
  }

  // 2. Fallback to bundled static /data/articles/:docId.json
  const snapRes = await fetch(`/data/articles/${encodeURIComponent(docId)}.json`);
  if (!snapRes.ok) {
    throw new Error('ไม่พบเนื้อหาบทความนี้');
  }
  const snap = await snapRes.json();
  const result = {
    format: 'markdown' as const,
    content: (snap.markdown || '') as string,
    syncMode: 'snapshot-fallback',
  };
  articleCache.set(docId, result);
  return result;
}
