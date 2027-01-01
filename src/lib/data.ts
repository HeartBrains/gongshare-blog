import type { BlogsDataset } from '../types';

let cachedDataset: BlogsDataset | null = null;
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
