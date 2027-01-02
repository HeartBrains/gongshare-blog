// Gongshare Cloudflare Worker (Static Assets + Edge API + HTMLRewriter Dynamic SEO)
// Exact same architecture as blog.asoulo.com

import {
  DEFAULT_SITE_URL,
  loadGalleryDataset,
  loadPodcastsDataset,
  loadPostsDataset,
  loadSocialFeedDataset,
} from './sources.js';
import {
  KV_KEY_GROUPS,
  checkAndNotifyNewPodcasts,
  isNotifyAuthorized,
  notifySingleEpisode,
  parseTargetGroupIds,
  readNotifiedState,
  recordDiscoveredGroup,
  verifyLineSignature,
} from './lineNotify.js';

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

async function handleApiPodcasts(request, env) {
  const url = new URL(request.url);
  const nocacheRequested = url.searchParams.get('nocache') === 'true';
  if (nocacheRequested && !isNocacheAuthorized(request, env)) {
    return jsonResponse(
      { success: false, error: 'Unauthorized cache purge token' },
      { status: 403, cacheControl: 'no-store' }
    );
  }

  const dataset = await loadPodcastsDataset(request, env, { bypassCache: nocacheRequested });
  const categoryFilter = url.searchParams.get('category');
  const sourceFilter = url.searchParams.get('source') || url.searchParams.get('channel');
  const limit = parseInt(url.searchParams.get('limit') || '0', 10);

  let items = dataset.data || [];
  if (categoryFilter) {
    items = items.filter((ep) => ep.Category === categoryFilter);
  }
  if (sourceFilter) {
    items = items.filter((ep) => ep.Source_ID === sourceFilter);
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

async function handleApiPodcastDetail(slugRaw, request, env) {
  const slug = decodeURIComponent(String(slugRaw || '')).trim();
  if (!slug) {
    return jsonResponse({ success: false, error: 'Missing episode slug' }, { status: 400, cacheControl: 'no-store' });
  }

  const [podcastsDataset, postsDataset] = await Promise.all([
    loadPodcastsDataset(request, env),
    loadPostsDataset(request, env),
  ]);

  const episodes = podcastsDataset.data || [];
  const idx = episodes.findIndex(
    (ep) =>
      ep.Slug === slug || ep.Episode_ID.toLowerCase() === slug.toLowerCase()
  );
  if (idx === -1) {
    return jsonResponse({ success: false, error: 'Podcast episode not found' }, { status: 404, cacheControl: 'no-store' });
  }

  const episode = episodes[idx];
  const postById = new Map((postsDataset.data || []).map((p) => [p.Post_ID.toUpperCase(), p]));
  const relatedPosts = (episode.Source_Post_IDs || [])
    .map((id) => postById.get(id.toUpperCase()))
    .filter(Boolean);

  return jsonResponse({
    success: true,
    syncMode: podcastsDataset.syncMode,
    data: episode,
    relatedPosts,
    prevEpisode: idx > 0 ? episodes[idx - 1] : null,
    nextEpisode: idx < episodes.length - 1 ? episodes[idx + 1] : null,
  });
}

async function handleApiGallery(request, env) {
  const url = new URL(request.url);
  const nocacheRequested = url.searchParams.get('nocache') === 'true';
  if (nocacheRequested && !isNocacheAuthorized(request, env)) {
    return jsonResponse(
      { success: false, error: 'Unauthorized cache purge token' },
      { status: 403, cacheControl: 'no-store' }
    );
  }
  const limit = parseInt(url.searchParams.get('limit') || '0', 10);
  const orientation = url.searchParams.get('orientation') || 'all';
  const month = url.searchParams.get('month') || '';
  const dataset = await loadGalleryDataset(request, env, {
    limit,
    orientation,
    month,
    bypassCache: nocacheRequested,
  });
  return jsonResponse(dataset, {
    cacheControl: 'public, max-age=180, s-maxage=300, stale-while-revalidate=600',
  });
}

async function handleApiSocialFeed(request, env) {
  const url = new URL(request.url);
  const nocacheRequested = url.searchParams.get('nocache') === 'true';
  if (nocacheRequested && !isNocacheAuthorized(request, env)) {
    return jsonResponse(
      { success: false, error: 'Unauthorized cache purge token' },
      { status: 403, cacheControl: 'no-store' }
    );
  }

  const dataset = await loadSocialFeedDataset(request, env, {
    bypassCache: nocacheRequested,
  });
  const categoryFilter = url.searchParams.get('category');
  const sourceFilter = url.searchParams.get('source') || url.searchParams.get('channel');
  const limit = parseInt(url.searchParams.get('limit') || '0', 10);

  let items = dataset.data || [];
  if (categoryFilter) {
    items = items.filter((post) => post.category === categoryFilter);
  }
  if (sourceFilter) {
    items = items.filter((post) => post.sourceId === sourceFilter);
  }
  if (limit > 0) {
    items = items.slice(0, limit);
  }

  return jsonResponse(
    {
      ...dataset,
      count: items.length,
      data: items,
    },
    {
      cacheControl: 'public, max-age=120, s-maxage=300, stale-while-revalidate=600',
    }
  );
}

async function handleApiHealth(request, env) {
  const [dataset, podcasts] = await Promise.all([
    loadPostsDataset(request, env),
    loadPodcastsDataset(request, env),
  ]);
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
        totalPodcastEpisodes: podcasts.count || 0,
        podcastSyncMode: podcasts.syncMode || 'snapshot-fallback',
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
    <description>อากงเล่าเรื่องโลก วิทยาศาสตร์ และเทคโนโลยีไทย ให้หลานๆ ฟัง — อ่านง่าย อบอุ่น เข้าใจใน 5 นาที</description>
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
  const podcastIndexMatch = url.pathname.match(/^\/podcast\/?$/);
  const podcastDetailMatch = url.pathname.match(/^\/podcast\/([^/]+)\/?$/);
  const feedMatch = url.pathname.match(/^\/feed\/?$/);
  const galleryMatch = url.pathname.match(/^\/gallery\/?$/);

  if (
    !blogMatch &&
    !channelMatch &&
    !podcastIndexMatch &&
    !podcastDetailMatch &&
    !feedMatch &&
    !galleryMatch
  ) {
    const out = new Response(indexRes.body, indexRes);
    out.headers.set('x-gongshare-seo', 'home:static');
    out.headers.set('cache-control', 'public, max-age=120, s-maxage=300');
    out.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    out.headers.set('x-content-type-options', 'nosniff');
    return out;
  }

  try {
    const siteUrl = env?.SITE_URL || DEFAULT_SITE_URL;

    let seoTitle = '';
    let seoDesc = '';
    let seoImg = `${siteUrl}/brand/og-default.jpg`;
    let seoUrl = `${siteUrl}${url.pathname}`;
    let seoType = 'website';
    let seoTag = 'spa:fallback';

    if (galleryMatch) {
      const galleryDataset = await loadGalleryDataset(request, env, { limit: 1 });
      const latestImg = (galleryDataset.data || [])[0];
      seoTitle = 'แกลเลอรีภาพเหตุการณ์สำคัญประจำเดือน — อากงแชร์ (Gongshare)';
      seoDesc =
        'รวบรวมภาพเหตุการณ์สำคัญที่เกิดขึ้นในแต่ละเดือนพร้อมวันที่ ทั้งเทคโนโลยีไทย พลังงานสะอาด วิทยาศาสตร์ และปรากฏการณ์สำคัญระดับโลก โดยอากงแชร์';
      seoImg = latestImg?.url ? `${latestImg.url}=w1200` : seoImg;
      seoUrl = `${siteUrl}/gallery`;
      seoType = 'website';
      seoTag = 'gallery:dynamic';
    } else if (feedMatch) {
      const feedDataset = await loadSocialFeedDataset(request, env);
      const latestCard = (feedDataset.data || [])[0];
      seoTitle =
        'Social Feed การ์ตูนข่าวรายวัน (70% Manga × 30% Comic) — อากงแชร์ (Gongshare)';
      seoDesc =
        'อ่านการ์ตูนข่าว 3 ช่องรายวันจากอากงชัย & น้องภีม-น้องมิวนิค สรุปเทรนด์โลก วิทยาศาสตร์ และอนาคตไทย อ่านสนุกใน 1 นาที พร้อมเชื่อมฟัง Podcast ทันที';
      seoImg = latestCard?.images?.[0] || seoImg;
      seoUrl = `${siteUrl}/feed`;
      seoType = 'website';
      seoTag = 'social-feed:dynamic';
    } else if (podcastIndexMatch || podcastDetailMatch) {
      const podcastDataset = await loadPodcastsDataset(request, env);
      const episodes = podcastDataset.data || [];

      if (podcastIndexMatch) {
        seoTitle = 'Blog เสียง (Podcast) — 13 ตอนสรุปครบ 122 เรื่องเล่า | อากงแชร์';
        seoDesc =
          'ฟังอากงชัย น้องภีม และน้องมิวนิค สรุปครบ 122 บทความใน 6 หมวดหมู่ผ่านพอดแคสต์ภาษาไทย 13 ตอน อบอุ่น เข้าใจง่าย ฟังเพลินได้ทั้งครอบครัว';
        seoImg = episodes[0]?.OG_Image_Url || seoImg;
        seoUrl = `${siteUrl}/podcast`;
        seoType = 'website';
        seoTag = 'podcast-index:dynamic';
      } else if (podcastDetailMatch) {
        const slug = decodeURIComponent(podcastDetailMatch[1]);
        const ep = episodes.find(
          (item) =>
            item.Slug === slug || item.Episode_ID.toLowerCase() === slug.toLowerCase()
        );
        if (ep) {
          seoTitle = ep.SEO_Title || `${ep.Title_TH} — อากงแชร์ (Gongshare)`;
          seoDesc = ep.Meta_Description || ep.Excerpt || seoTitle;
          seoImg = ep.OG_Image_Url || ep.Cover_Image_Url || seoImg;
          seoUrl = `${siteUrl}/podcast/${ep.Slug}`;
          seoType = 'article';
          seoTag = 'podcast-episode:dynamic';
        }
      }
    } else {
      const dataset = await loadPostsDataset(request, env);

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
          seoTag = 'article:dynamic';
        }
      } else if (channelMatch) {
        const chId = decodeURIComponent(channelMatch[1]);
        const ch = (dataset.sources || []).find((s) => s.id === chId);
        if (ch) {
          seoTitle = `${ch.labelTh} — อากงแชร์ (Gongshare)`;
          seoDesc = ch.description;
          seoTag = 'channel:dynamic';
        }
      }
    }

    if (!seoTitle) {
      const out = new Response(indexRes.body, indexRes);
      out.headers.set('x-gongshare-seo', 'spa:fallback');
      out.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
      out.headers.set('x-content-type-options', 'nosniff');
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
          el.setAttribute('content', seoDesc);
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
          el.setAttribute('content', seoTitle);
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute('content', seoDesc);
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', seoImg);
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute('content', seoTitle);
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute('content', seoDesc);
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', seoImg);
        },
      })
      .transform(indexRes);

    rewritten.headers.set('x-gongshare-seo', seoTag);
    rewritten.headers.set('cache-control', 'public, max-age=120, s-maxage=300');
    rewritten.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    rewritten.headers.set('x-content-type-options', 'nosniff');
    return rewritten;
  } catch {
    return indexRes;
  }
}

async function handleApiLineNotifyPodcast(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse(
      { success: false, error: 'Method not allowed; use POST' },
      { status: 405, cacheControl: 'no-store' }
    );
  }
  if (!isNotifyAuthorized(request, env)) {
    return jsonResponse(
      { success: false, error: 'Unauthorized webhook secret' },
      { status: 403, cacheControl: 'no-store' }
    );
  }

  let body = {};
  try {
    const text = await request.text();
    if (text.trim()) {
      body = JSON.parse(text);
    }
  } catch {
    return jsonResponse(
      { success: false, error: 'Invalid JSON request body' },
      { status: 400, cacheControl: 'no-store' }
    );
  }

  const dryRun = Boolean(body.dryRun);
  const force = Boolean(body.force);
  const seedOnly = Boolean(body.seedOnly);
  const to = typeof body.to === 'string' ? body.to : '';

  // Direct episode payload push (works even when Google Sheet is Private!)
  if (body.episode && typeof body.episode === 'object') {
    const result = await notifySingleEpisode(env, body.episode, { force, dryRun, to });
    console.log(
      JSON.stringify({
        event: 'podcast_line_webhook_direct',
        episodeId: result.episodeId || null,
        action: result.action || null,
        success: result.success,
      })
    );
    return jsonResponse(result, { status: result.status || 200, cacheControl: 'no-store' });
  }

  // Diff check or send specific episodeId from loaded dataset
  const forceEpisodeId = typeof body.episodeId === 'string' ? body.episodeId.trim() : '';
  const result = await checkAndNotifyNewPodcasts(env, {
    trigger: 'webhook',
    dryRun,
    seedOnly,
    forceEpisodeId,
    to,
  });

  console.log(
    JSON.stringify({
      event: 'podcast_line_webhook_sync',
      action: result.action || null,
      syncMode: result.syncMode || null,
      success: result.success,
    })
  );

  return jsonResponse(result, { status: result.status || 200, cacheControl: 'no-store' });
}

async function handleApiLineStatus(request, env) {
  if (!isNotifyAuthorized(request, env)) {
    return jsonResponse(
      { success: false, error: 'Unauthorized webhook secret' },
      { status: 403, cacheControl: 'no-store' }
    );
  }

  const kv = env?.PODCAST_NOTIFY_KV || null;
  const state = await readNotifiedState(kv);
  const discoveredGroups = kv ? (await kv.get(KV_KEY_GROUPS, { type: 'json' })) || [] : [];
  const targetGroups = parseTargetGroupIds(env);

  return jsonResponse(
    {
      success: true,
      service: 'Gongshare LINE Podcast Notifier',
      cronSchedule: '*/30 * * * *',
      config: {
        hasKvBinding: Boolean(kv),
        hasLineAccessToken: Boolean(env?.LINE_CHANNEL_ACCESS_TOKEN),
        hasLineChannelSecret: Boolean(env?.LINE_CHANNEL_SECRET),
        hasWebhookSecret: Boolean(env?.LINE_WEBHOOK_SECRET || env?.CACHE_PURGE_TOKEN),
        configuredGroupCount: targetGroups.length,
        configuredGroupIdsMasked: targetGroups.map((id) =>
          id.length > 8 ? `${id.slice(0, 4)}…${id.slice(-4)}` : '***'
        ),
      },
      state: {
        initialized: state.initialized,
        notifiedCount: state.ids.length,
        notifiedEpisodeIds: state.ids,
        lastCheckedAt: state.lastCheckedAt,
        lastNotifiedAt: state.lastNotifiedAt,
        lastSyncMode: state.lastSyncMode,
      },
      discoveredGroups,
    },
    { cacheControl: 'no-store' }
  );
}

async function handleApiLineWebhook(request, env) {
  if (request.method === 'GET') {
    return jsonResponse(
      { success: true, service: 'Gongshare LINE Webhook Ready' },
      { cacheControl: 'no-store' }
    );
  }
  if (request.method !== 'POST') {
    return jsonResponse(
      { success: false, error: 'Method not allowed' },
      { status: 405, cacheControl: 'no-store' }
    );
  }

  const rawBody = await request.text();
  const channelSecret = env?.LINE_CHANNEL_SECRET || '';
  if (channelSecret) {
    const sig = request.headers.get('x-line-signature') || '';
    const valid = await verifyLineSignature(rawBody, sig, channelSecret);
    if (!valid) {
      return jsonResponse(
        { success: false, error: 'Invalid LINE signature' },
        { status: 401, cacheControl: 'no-store' }
      );
    }
  }

  let payload = {};
  try {
    payload = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return jsonResponse(
      { success: false, error: 'Invalid JSON payload' },
      { status: 400, cacheControl: 'no-store' }
    );
  }

  const events = Array.isArray(payload.events) ? payload.events : [];
  const kv = env?.PODCAST_NOTIFY_KV || null;
  const captured = [];

  for (const ev of events) {
    if (ev?.source && (ev.source.groupId || ev.source.roomId)) {
      const saved = await recordDiscoveredGroup(kv, ev.source, ev.type);
      if (saved) captured.push(saved);
    }
  }

  if (captured.length > 0) {
    console.log(
      JSON.stringify({
        event: 'line_webhook_groups_captured',
        count: captured.length,
        groupIds: captured.map((c) => c.groupId),
      })
    );
  }

  return jsonResponse(
    { success: true, receivedEvents: events.length, capturedGroups: captured.length },
    { status: 200, cacheControl: 'no-store' }
  );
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
          'access-control-allow-methods': 'GET, POST, HEAD, OPTIONS',
          'access-control-allow-headers': 'Content-Type, X-Cache-Token, X-Webhook-Secret, Authorization',
        },
      });
    }

    if (pathname === '/api/blogs') {
      return handleApiBlogs(request, env);
    }
    if (pathname === '/api/podcasts') {
      return handleApiPodcasts(request, env);
    }
    const podcastApiMatch = pathname.match(/^\/api\/podcasts\/([^/]+)\/?$/);
    if (podcastApiMatch) {
      return handleApiPodcastDetail(podcastApiMatch[1], request, env);
    }
    if (pathname === '/api/gallery') {
      return handleApiGallery(request, env);
    }
    if (pathname === '/api/social-feed') {
      return handleApiSocialFeed(request, env);
    }
    if (pathname === '/api/line/notify-podcast') {
      return handleApiLineNotifyPodcast(request, env);
    }
    if (pathname === '/api/line/status') {
      return handleApiLineStatus(request, env);
    }
    if (pathname === '/api/line/webhook') {
      return handleApiLineWebhook(request, env);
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

    // Dynamic OG/SEO injection for blog, podcast, feed, gallery & channel routes; static asset serving for everything else
    if (
      pathname === '/' ||
      pathname === '/feed' ||
      pathname.startsWith('/feed/') ||
      pathname === '/gallery' ||
      pathname.startsWith('/gallery/') ||
      pathname === '/podcast' ||
      pathname.startsWith('/podcast/') ||
      pathname.startsWith('/blog/') ||
      pathname.startsWith('/channel/') ||
      pathname.startsWith('/category/')
    ) {
      return handleDynamicSeoPage(request, env);
    }

    return env.ASSETS.fetch(request);
  },

  async scheduled(controller, env, ctx) {
    ctx.waitUntil(
      checkAndNotifyNewPodcasts(env, { trigger: 'cron' })
        .then((result) => {
          console.log(
            JSON.stringify({
              event: 'podcast_line_cron',
              cron: controller?.cron || '*/30 * * * *',
              action: result.action,
              syncMode: result.syncMode,
              success: result.success,
              notifiedCount: Array.isArray(result.notified) ? result.notified.length : 0,
            })
          );
        })
        .catch((err) => {
          console.error(
            JSON.stringify({
              event: 'podcast_line_cron_error',
              message: err instanceof Error ? err.message : String(err),
            })
          );
        })
    );
  },
};
