import { loadPostsDataset, isNocacheAllowed } from '../_shared.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const nocacheRequested = url.searchParams.get('nocache') === 'true';

  if (nocacheRequested && !isNocacheAllowed(request, env)) {
    return Response.json(
      { success: false, error: 'Unauthorized cache purge token' },
      { status: 403 }
    );
  }

  const dataset = await loadPostsDataset(context);
  const sourceFilter = url.searchParams.get('source') || url.searchParams.get('channel');
  const limit = parseInt(url.searchParams.get('limit') || '0', 10);

  let items = dataset.data || [];
  if (sourceFilter) {
    items = items.filter((p) => p.Source_ID === sourceFilter);
  }
  if (limit > 0) {
    items = items.slice(0, limit);
  }

  return new Response(
    JSON.stringify({
      ...dataset,
      count: items.length,
      data: items,
    }),
    {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'public, max-age=120, s-maxage=300, stale-while-revalidate=600',
        'access-control-allow-origin': '*',
      },
    }
  );
}
