// Gongshare Cloudflare Worker (Static Assets + Edge API + HTMLRewriter Dynamic SEO)
// Exact same architecture as blog.asoulo.com

import { DEFAULT_SITE_URL, loadPostsDataset } from './sources.js';

function escAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isNocacheAuthorized(request, env) {
  const url = new URL(request.url);
  if (url.searchParams.get('nocache') !== 'true') return false;
  const required = env?.CACHE_PURGE_TOKEN;
  if (!required) return false;
  const supplied =
    url.searchParams.get('token') || request.headers.get('x-cache-token') || '';
  return supplied === required;
}

function jsonResponse(body, { status = 200, cacheControl = 'public, max-age=120, s-maxage=300, stale-while-revalidate=600' } = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
      'access-control-allow-origin': '*',
      'x-content-type-options': 'nosniff',
    },
  });
}

async function handleApiBlogs(request, env) {
  const url = new URL(request.url);
  const nocacheRequested = url.searchParams.get('nocache') === 'true';
  if (nocacheRequested && !isNocacheAuthorized(request, env)) {
    return jsonResponse(
      { success: false, error: 'Unauthorized cache purge token' },
      { status: 403, cacheControl: 'no-store' }
    );
  }

  const dataset = await loadPostsDataset(request, env, { bypassCache: nocacheRequested });
  const sourceFilter = url.searchParams.get('source') || url.searchParams.get('channel');
  const limit = parseInt(url.searchParams.get('limit') || '0', 10);

  let items = dataset.data || [];
  if (sourceFilter) {
    items = items.filter((p) => p.Source_ID === sourceFilter);
  }
  if (limit > 0) {
    items = items.slice(0, limit);
  }

  return jsonResponse({
    ...dataset,
    count: items.length,
    data: items,
  });
}

async function handleApiHealth(request, env) {
  const dataset = await loadPostsDataset(request, env);
  const sources = dataset.sources || [];
  const healthySources = sources.filter((s) => s.status === 'ok').length;

  return jsonResponse(
    {
      success: true,
      service: 'Gongshare Multi-Sheet Blog Engine',
      status: healthySources > 0 ? 'healthy' : 'degraded',
      syncMode: dataset.syncMode || 'snapshot-fallback',
      syncedAt: dataset.syncedAt,
      summary: {
        totalSources: sources.length,
        healthySources,
        totalPublishedPosts: dataset.totalPublished || 0,
      },
      sources,
    },
    { cacheControl: 'public, max-age=60, s-maxage=120' }
  );
}

async function handleApiDoc(docIdRaw, request, env) {
  const docId = String(docIdRaw || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!docId) {
    return jsonResponse({ success: false, error: 'Missing docId' }, { status: 400, cacheControl: 'no-store' });
  }

  const url = new URL(request.url);

  // 1. Try live Google Docs HTML export when publicly shared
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
        return jsonResponse(
          {
            success: true,
            docId,
            format: 'html',
            syncMode: 'live-doc',
            html,
          },
          { cacheControl: 'public, max-age=300, s-maxage=600, stale-while-revalidate=1200' }
        );
      }
    }
  } catch {
    // Fall back cleanly to static synced JSON
  }

  // 2. Fallback to bundled static snapshot
  const assetRes = await env.ASSETS.fetch(new URL(`/data/articles/${docId}.json`, url.origin));
  if (assetRes.ok) {
    const article = await assetRes.json();
    return jsonResponse(
      {
        success: true,
        docId,
        format: 'markdown',
        syncMode: 'snapshot-fallback',
        ...article,
      },
      { cacheControl: 'public, max-age=300, s-maxage=600, stale-while-revalidate=1200' }
    );
  }

  return jsonResponse({ success: false, error: 'Article not found' }, { status: 404, cacheControl: 'no-store' });
}

async function handleApiRss(request, env) {
  const siteUrl = env?.SITE_URL || DEFAULT_SITE_URL;
  const dataset = await loadPostsDataset(request, env);
  const posts = (dataset.data || []).slice(0, 50);

  const itemsXml = posts
    .map((p) => {
      const link = `${siteUrl}/blog/${encodeURIComponent(p.Source_ID)}/${encodeURIComponent(p.Slug)}`;
      const pubDate = p.Published_Date
        ? new Date(`${p.Published_Date}T09:00:00+07:00`).toUTCString()
        : new Date().toUTCString();
      return `    <item>
      <title>${escXml(p.Title_TH)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <pubDate>${escXml(pubDate)}</pubDate>
      <category>${escXml(p.Category)}</category>
      <description>${escXml(p.Excerpt)}</description>
      ${p.Cover_Image_Url ? `<enclosure url="${escXml(p.Cover_Image_Url)}" type="image/jpeg" />` : ''}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>อากงแชร์ (Gongshare) — คลังเรื่องเล่าโลกและอนาคตไทย</title>
    <link>${escXml(siteUrl)}/</link>
    <description>อากงเล่าเรื่องโลก วิทยาศาสตร์ และเทคโนโลยีไทย ให้หลานวัย 5 ขวบฟัง — อ่านง่าย อบอุ่น เข้าใจใน 5 นาที</description>
    <language>th-th</language>
    <atom:link href="${escXml(siteUrl)}/api/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'content-type': 'application/rss+xml; charset=utf-8',
      'cache-control': 'public, max-age=300, s-maxage=600',
    },
  });
}

async function handleDynamicSeoPage(request, env) {
  const url = new URL(request.url);
  const indexRes = await env.ASSETS.fetch(new URL('/index.html', url.origin));
  const contentType = indexRes.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    return indexRes;
  }

  const blogMatch = url.pathname.match(/^\/blog\/(?:([^/]+)\/)?([^/]+)\/?$/);
  const channelMatch = url.pathname.match(/^\/(?:channel|category)\/([^/]+)\/?$/);

  if (!blogMatch && !channelMatch) {
    const out = new Response(indexRes.body, indexRes);
    out.headers.set('x-gongshare-seo', 'home:static');
    out.headers.set('cache-control', 'public, max-age=120, s-maxage=300');
    out.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    out.headers.set('x-content-type-options', 'nosniff');
    return out;
  }

  try {
    const siteUrl = env?.SITE_URL || DEFAULT_SITE_URL;
    const dataset = await loadPostsDataset(request, env);

    let seoTitle = '';
    let seoDesc = '';
    let seoImg = `${siteUrl}/brand/og-default.jpg`;
    let seoUrl = `${siteUrl}${url.pathname}`;
    let seoType = 'website';

    if (blogMatch) {
      const slug = decodeURIComponent(blogMatch[2]);
      const post = (dataset.data || []).find(
        (p) => p.Slug === slug || p.Post_ID.toLowerCase() === slug.toLowerCase()
      );
      if (post) {
        seoTitle = `${post.Title_TH} — อากงแชร์ (Gongshare)`;
        seoDesc = post.Excerpt || seoTitle;
        seoImg = post.Cover_Image_Url ? `${post.Cover_Image_Url}=w1200` : seoImg;
        seoUrl = `${siteUrl}/blog/${post.Source_ID}/${post.Slug}`;
        seoType = 'article';
      }
    } else if (channelMatch) {
      const chId = decodeURIComponent(channelMatch[1]);
      const ch = (dataset.sources || []).find((s) => s.id === chId);
      if (ch) {
        seoTitle = `${ch.labelTh} — อากงแชร์ (Gongshare)`;
        seoDesc = ch.description;
      }
    }

    if (!seoTitle) {
      const out = new Response(indexRes.body, indexRes);
      out.headers.set('x-gongshare-seo', 'spa:fallback');
      return out;
    }

    const rewritten = new HTMLRewriter()
      .on('title', {
        element(el) {
          el.setInnerContent(seoTitle);
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoDesc));
        },
      })
      .on('link[rel="canonical"]', {
        element(el) {
          el.setAttribute('href', seoUrl);
        },
      })
      .on('meta[property="og:type"]', {
        element(el) {
          el.setAttribute('content', seoType);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute('content', seoUrl);
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoTitle));
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoDesc));
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', seoImg);
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoTitle));
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoDesc));
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', seoImg);
        },
      })
      .transform(indexRes);

    rewritten.headers.set('x-gongshare-seo', blogMatch ? 'article:dynamic' : 'channel:dynamic');
    rewritten.headers.set('cache-control', 'public, max-age=120, s-maxage=300');
    rewritten.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    rewritten.headers.set('x-content-type-options', 'nosniff');
    return rewritten;
  } catch {
    return indexRes;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'OPTIONS' && pathname.startsWith('/api/')) {
      return new Response(null, {
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET, HEAD, OPTIONS',
          'access-control-allow-headers': 'Content-Type, X-Cache-Token',
        },
      });
    }

    if (pathname === '/api/blogs') {
      return handleApiBlogs(request, env);
    }
    if (pathname === '/api/health') {
      return handleApiHealth(request, env);
    }
    if (pathname === '/api/rss.xml') {
      return handleApiRss(request, env);
    }
    const docMatch = pathname.match(/^\/api\/docs\/([^/]+)\/?$/);
    if (docMatch) {
      return handleApiDoc(docMatch[1], request, env);
    }

    // Dynamic OG/SEO injection for blog & channel routes; static asset serving for everything else
    if (
      pathname === '/' ||
      pathname.startsWith('/blog/') ||
      pathname.startsWith('/channel/') ||
      pathname.startsWith('/category/')
    ) {
      return handleDynamicSeoPage(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
