import { loadPostsDataset } from '../_shared.js';

export async function onRequestGet(context) {
  const dataset = await loadPostsDataset(context);
  const sources = dataset.sources || [];
  const healthySources = sources.filter((s) => s.status === 'ok').length;

  return new Response(
    JSON.stringify({
      success: true,
      service: 'Gongshare Multi-Channel Storytelling Engine',
      status: healthySources > 0 ? 'healthy' : 'degraded',
      syncMode: dataset.syncMode || 'snapshot-fallback',
      syncedAt: dataset.syncedAt,
      summary: {
        totalSources: sources.length,
        healthySources,
        totalPublishedPosts: dataset.totalPublished || 0,
      },
      sources,
    }),
    {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'public, max-age=60, s-maxage=120',
        'access-control-allow-origin': '*',
      },
    }
  );
}
