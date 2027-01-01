export async function onRequestGet(context) {
  const { params, request, env } = context;
  const docId = String(params.docId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!docId) {
    return Response.json({ success: false, error: 'Missing docId' }, { status: 400 });
  }

  const url = new URL(request.url);

  // 1. Try live Google Docs HTML export when document is publicly viewable
  try {
    const docRes = await fetch(
      `https://docs.google.com/document/d/${docId}/export?format=html`,
      {
        redirect: 'manual',
        cf: { cacheTtl: 300, cacheEverything: true },
      }
    );
    if (docRes.status === 200) {
      const html = await docRes.text();
      if (html && html.includes('<body')) {
        return new Response(
          JSON.stringify({
            success: true,
            docId,
            format: 'html',
            syncMode: 'live-doc',
            html,
          }),
          {
            headers: {
              'content-type': 'application/json; charset=utf-8',
              'cache-control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=1200',
              'access-control-allow-origin': '*',
            },
          }
        );
      }
    }
  } catch {
    // Fall back cleanly to synced static article
  }

  // 2. Fallback to verified synced markdown/json asset
  const assetRes = await env.ASSETS.fetch(new URL(`/data/articles/${docId}.json`, url.origin));
  if (assetRes.ok) {
    const article = await assetRes.json();
    return new Response(
      JSON.stringify({
        success: true,
        docId,
        format: 'markdown',
        syncMode: 'snapshot-fallback',
        ...article,
      }),
      {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=1200',
          'access-control-allow-origin': '*',
        },
      }
    );
  }

  return Response.json({ success: false, error: 'Article not found' }, { status: 404 });
}
