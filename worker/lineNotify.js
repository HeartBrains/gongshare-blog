// Gongshare LINE Group Podcast Notification Engine (Cloudflare Workers)
// Supports BOTH:
//   1) Scheduled Cron Trigger (auto-detects newly published episodes via Google Sheet + KV dedup)
//   2) Real-time Webhook (POST /api/line/notify-podcast from Google Apps Script / CI / n8n)
//   3) LINE Messaging API Webhook helper (POST /api/line/webhook to auto-capture LINE Group IDs)

import { DEFAULT_SITE_URL, loadPodcastsDataset, normalizePodcastRow } from './sources.js';

export const LINE_PUSH_ENDPOINT = 'https://api.line.me/v2/bot/message/push';
export const KV_KEY_NOTIFIED = 'podcast:notified_episodes:v1';
export const KV_KEY_GROUPS = 'line:discovered_groups:v1';
export const MAX_PUSH_PER_CRON_RUN = 3;

const textEncoder = new TextEncoder();

export function timingSafeEqualStr(a, b) {
  const strA = String(a || '');
  const strB = String(b || '');
  if (!strA || !strB || strA.length !== strB.length) return false;
  let diff = 0;
  for (let i = 0; i < strA.length; i++) {
    diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  }
  return diff === 0;
}

export function isNotifyAuthorized(request, env) {
  const secret = env?.LINE_WEBHOOK_SECRET || env?.CACHE_PURGE_TOKEN || '';
  if (!secret) return false;

  const url = new URL(request.url);
  const authHeader = request.headers.get('authorization') || '';
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const supplied =
    request.headers.get('x-webhook-secret') ||
    request.headers.get('x-cache-token') ||
    bearerToken ||
    url.searchParams.get('token') ||
    '';

  return timingSafeEqualStr(supplied, secret);
}

export async function verifyLineSignature(rawBody, signatureHeader, channelSecret) {
  if (!channelSecret || !signatureHeader) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(channelSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, textEncoder.encode(rawBody));
  const bytes = new Uint8Array(sigBuf);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const expectedBase64 = btoa(binary);
  return timingSafeEqualStr(expectedBase64, signatureHeader.trim());
}

export function parseTargetGroupIds(env, overrideTo) {
  const raw = overrideTo || env?.LINE_GROUP_ID || '';
  return String(raw)
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
}

function formatCoverForLine(coverUrl, siteUrl) {
  const fallback = `${siteUrl}/brand/og-default.jpg`;
  const raw = String(coverUrl || '').trim();
  if (!raw || !raw.startsWith('https://')) return fallback;
  if (raw.includes('lh3.googleusercontent.com/d/') && !raw.includes('=w')) {
    return `${raw}=w1024`;
  }
  return raw;
}

function truncateText(text, maxLen) {
  const s = String(text || '').trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export function buildPodcastFlexMessage(episode, siteUrl = DEFAULT_SITE_URL) {
  const cleanSiteUrl = String(siteUrl || DEFAULT_SITE_URL).replace(/\/+$/, '');
  const slug = String(episode.Slug || episode.Episode_ID || '').trim();
  const episodeUrl = slug
    ? `${cleanSiteUrl}/podcast/${encodeURIComponent(slug)}`
    : `${cleanSiteUrl}/podcast`;
  const podcastHubUrl = `${cleanSiteUrl}/podcast`;
  const heroUrl = formatCoverForLine(episode.OG_Image_Url || episode.Cover_Image_Url, cleanSiteUrl);

  const epId = String(episode.Episode_ID || 'POD-GNG').trim();
  const title = truncateText(episode.Title_TH || `Blog เสียงตอนใหม่ (${epId})`, 140);
  const category = truncateText(episode.Category || 'Gongshare Podcast', 60);
  const hosts = truncateText(episode.Hosts || 'อากงชัย & หลานๆ', 60);
  const duration = String(episode.Duration_Est || '').trim();
  const excerpt = truncateText(
    episode.Excerpt || episode.Meta_Description || 'คลิกฟังตอนใหม่ล่าสุดจากอากงแชร์ได้เลยครับ',
    180
  );

  const metaLine = [hosts, duration ? `⏱ ${duration}` : ''].filter(Boolean).join(' · ');
  const altText = truncateText(`🎙️ Blog เสียงตอนใหม่! ${title} — ${hosts}`, 390);

  return {
    type: 'flex',
    altText,
    contents: {
      type: 'bubble',
      size: 'mega',
      hero: {
        type: 'image',
        url: heroUrl,
        size: 'full',
        aspectRatio: '16:9',
        aspectMode: 'cover',
        action: {
          type: 'uri',
          uri: episodeUrl,
        },
      },
      body: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        backgroundColor: '#FAF5E8',
        contents: [
          {
            type: 'box',
            layout: 'horizontal',
            spacing: 'sm',
            alignItems: 'center',
            contents: [
              {
                type: 'text',
                text: '🎙️ BLOG เสียงตอนใหม่',
                weight: 'bold',
                size: 'xs',
                color: '#92400E',
                flex: 0,
              },
              {
                type: 'text',
                text: epId,
                weight: 'bold',
                size: 'xs',
                color: '#1C1917',
                align: 'end',
              },
            ],
          },
          {
            type: 'text',
            text: title,
            weight: 'bold',
            size: 'lg',
            color: '#15120F',
            wrap: true,
            margin: 'xs',
          },
          {
            type: 'text',
            text: `หมวด: ${category}`,
            size: 'xs',
            weight: 'bold',
            color: '#B45309',
            wrap: true,
          },
          {
            type: 'text',
            text: metaLine || 'อากงชัย & หลานๆ',
            size: 'xs',
            color: '#57534E',
            wrap: true,
          },
          {
            type: 'separator',
            color: '#E7DEC8',
            margin: 'sm',
          },
          {
            type: 'text',
            text: excerpt,
            size: 'sm',
            color: '#44403C',
            wrap: true,
            margin: 'sm',
            maxLines: 4,
          },
        ],
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        backgroundColor: '#FAF5E8',
        contents: [
          {
            type: 'button',
            style: 'primary',
            color: '#D97706',
            height: 'sm',
            action: {
              type: 'uri',
              label: '🎧 ฟังพอดแคสต์ตอนนี้',
              uri: episodeUrl,
            },
          },
          {
            type: 'button',
            style: 'link',
            height: 'sm',
            color: '#57534E',
            action: {
              type: 'uri',
              label: 'ดู Blog เสียงทั้งหมด',
              uri: podcastHubUrl,
            },
          },
        ],
      },
    },
  };
}

export async function pushLineMessage(accessToken, toId, messages, fetchImpl = fetch) {
  const retryKey = crypto.randomUUID();
  const res = await fetchImpl(LINE_PUSH_ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${accessToken}`,
      'x-line-retry-key': retryKey,
    },
    body: JSON.stringify({
      to: toId,
      messages: Array.isArray(messages) ? messages : [messages],
    }),
  });

  const responseText = await res.text();
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      to: toId,
      retryKey,
      error: responseText.slice(0, 400),
    };
  }

  return {
    ok: true,
    status: res.status,
    to: toId,
    retryKey,
    error: null,
  };
}

export async function readNotifiedState(kv) {
  if (!kv) {
    return {
      initialized: false,
      ids: [],
      lastCheckedAt: null,
      lastNotifiedAt: null,
      lastSyncMode: null,
    };
  }
  const raw = await kv.get(KV_KEY_NOTIFIED, { type: 'json' });
  if (!raw || typeof raw !== 'object') {
    return {
      initialized: false,
      ids: [],
      lastCheckedAt: null,
      lastNotifiedAt: null,
      lastSyncMode: null,
    };
  }
  return {
    initialized: Boolean(raw.initialized),
    ids: Array.isArray(raw.ids) ? raw.ids.map(String) : [],
    lastCheckedAt: raw.lastCheckedAt || null,
    lastNotifiedAt: raw.lastNotifiedAt || null,
    lastSyncMode: raw.lastSyncMode || null,
  };
}

export async function writeNotifiedState(kv, state) {
  if (!kv) return;
  await kv.put(KV_KEY_NOTIFIED, JSON.stringify(state));
}

export async function recordDiscoveredGroup(kv, source, eventType) {
  if (!kv || !source) return null;
  const groupId = source.groupId || source.roomId || '';
  if (!groupId) return null;

  const existing = (await kv.get(KV_KEY_GROUPS, { type: 'json' })) || [];
  const list = Array.isArray(existing) ? existing : [];
  const now = new Date().toISOString();
  const idx = list.findIndex((item) => item.groupId === groupId);

  const entry = {
    groupId,
    sourceType: source.type || (source.groupId ? 'group' : 'room'),
    firstSeenAt: idx >= 0 ? list[idx].firstSeenAt : now,
    lastSeenAt: now,
    lastEventType: eventType || 'unknown',
  };

  if (idx >= 0) {
    list[idx] = entry;
  } else {
    list.unshift(entry);
  }

  await kv.put(KV_KEY_GROUPS, JSON.stringify(list.slice(0, 20)));
  return entry;
}

export async function notifySingleEpisode(env, rawEpisode, { force = false, dryRun = false, to = '', fetchImpl = fetch } = {}) {
  const siteUrl = env?.SITE_URL || DEFAULT_SITE_URL;
  const kv = env?.PODCAST_NOTIFY_KV || null;
  const episode = rawEpisode?.Source_Post_IDs && Array.isArray(rawEpisode.Source_Post_IDs)
    ? rawEpisode
    : normalizePodcastRow(rawEpisode || {});

  if (!episode.Episode_ID || !episode.Title_TH) {
    return {
      success: false,
      status: 400,
      error: 'Missing required Episode_ID or Title_TH',
    };
  }

  const state = await readNotifiedState(kv);
  const seenSet = new Set(state.ids);
  if (seenSet.has(episode.Episode_ID) && !force) {
    return {
      success: true,
      status: 200,
      action: 'skipped_already_notified',
      episodeId: episode.Episode_ID,
      message: `${episode.Episode_ID} was already notified (pass force: true to resend)`,
    };
  }

  const flexMessage = buildPodcastFlexMessage(episode, siteUrl);
  const targetGroups = parseTargetGroupIds(env, to);
  const accessToken = env?.LINE_CHANNEL_ACCESS_TOKEN || '';

  if (dryRun) {
    return {
      success: true,
      status: 200,
      action: 'dry_run',
      episodeId: episode.Episode_ID,
      configured: Boolean(accessToken && targetGroups.length > 0),
      targetGroupCount: targetGroups.length,
      previewMessage: flexMessage,
    };
  }

  if (!accessToken || targetGroups.length === 0) {
    return {
      success: false,
      status: 503,
      action: 'missing_line_credentials',
      episodeId: episode.Episode_ID,
      error:
        'Missing LINE_CHANNEL_ACCESS_TOKEN or LINE_GROUP_ID Worker secret. Set secrets via Cloudflare Dashboard or wrangler secret put.',
    };
  }

  const deliveries = [];
  for (const groupId of targetGroups) {
    const result = await pushLineMessage(accessToken, groupId, flexMessage, fetchImpl);
    deliveries.push(result);
  }

  const allOk = deliveries.every((d) => d.ok);
  const anyOk = deliveries.some((d) => d.ok);

  if (anyOk) {
    seenSet.add(episode.Episode_ID);
    const now = new Date().toISOString();
    await writeNotifiedState(kv, {
      initialized: true,
      ids: Array.from(seenSet),
      lastCheckedAt: now,
      lastNotifiedAt: now,
      lastSyncMode: 'webhook-direct',
    });
  }

  return {
    success: allOk,
    status: allOk ? 200 : 502,
    action: allOk ? 'sent' : 'partial_or_failed',
    episodeId: episode.Episode_ID,
    deliveries,
  };
}

export async function checkAndNotifyNewPodcasts(
  env,
  {
    trigger = 'cron',
    dryRun = false,
    seedOnly = false,
    forceEpisodeId = '',
    to = '',
    datasetOverride = null,
    fetchImpl = fetch,
  } = {}
) {
  const siteUrl = env?.SITE_URL || DEFAULT_SITE_URL;
  const kv = env?.PODCAST_NOTIFY_KV || null;
  const now = new Date().toISOString();

  const syntheticRequest = new Request(`${siteUrl.replace(/\/+$/, '')}/api/podcasts`);
  const dataset =
    datasetOverride || (await loadPodcastsDataset(syntheticRequest, env, { bypassCache: true }));
  const episodes = (dataset.data || []).slice().sort((a, b) =>
    a.Episode_ID.localeCompare(b.Episode_ID, undefined, { numeric: true })
  );

  // If caller asked to send/test a specific episode by ID (e.g. POD-GNG-013)
  if (forceEpisodeId) {
    const target = episodes.find(
      (ep) =>
        ep.Episode_ID.toLowerCase() === forceEpisodeId.toLowerCase() ||
        ep.Slug.toLowerCase() === forceEpisodeId.toLowerCase()
    );
    if (!target) {
      return {
        success: false,
        status: 404,
        trigger,
        error: `Episode ${forceEpisodeId} not found`,
      };
    }
    const res = await notifySingleEpisode(env, target, {
      force: true,
      dryRun,
      to,
      fetchImpl,
    });
    return { ...res, trigger, syncMode: dataset.syncMode };
  }

  const state = await readNotifiedState(kv);
  const seenSet = new Set(state.ids);

  // Safety guardrail: First-ever run seeds existing episodes without spamming the LINE group
  if (!state.initialized || seedOnly) {
    const seededIds = Array.from(new Set([...state.ids, ...episodes.map((e) => e.Episode_ID)]));
    if (!dryRun) {
      await writeNotifiedState(kv, {
        initialized: true,
        ids: seededIds,
        lastCheckedAt: now,
        lastNotifiedAt: state.lastNotifiedAt,
        lastSyncMode: dataset.syncMode || 'unknown',
      });
    }
    return {
      success: true,
      status: 200,
      trigger,
      action: dryRun ? 'would_seed_baseline' : 'seeded_baseline',
      syncMode: dataset.syncMode,
      seededCount: seededIds.length,
      notified: [],
    };
  }

  const newEpisodes = episodes.filter((ep) => !seenSet.has(ep.Episode_ID));
  if (newEpisodes.length === 0) {
    if (!dryRun) {
      await writeNotifiedState(kv, {
        ...state,
        lastCheckedAt: now,
        lastSyncMode: dataset.syncMode || state.lastSyncMode,
      });
    }
    return {
      success: true,
      status: 200,
      trigger,
      action: 'no_new_episodes',
      syncMode: dataset.syncMode,
      totalEpisodes: episodes.length,
      notified: [],
    };
  }

  const batch = newEpisodes.slice(0, MAX_PUSH_PER_CRON_RUN);
  const targetGroups = parseTargetGroupIds(env, to);
  const accessToken = env?.LINE_CHANNEL_ACCESS_TOKEN || '';

  if (dryRun) {
    return {
      success: true,
      status: 200,
      trigger,
      action: 'dry_run',
      syncMode: dataset.syncMode,
      pendingCount: newEpisodes.length,
      wouldNotify: batch.map((ep) => ({
        episodeId: ep.Episode_ID,
        title: ep.Title_TH,
        flex: buildPodcastFlexMessage(ep, siteUrl),
      })),
    };
  }

  if (!accessToken || targetGroups.length === 0) {
    return {
      success: false,
      status: 503,
      trigger,
      action: 'missing_line_credentials',
      syncMode: dataset.syncMode,
      pendingEpisodeIds: newEpisodes.map((e) => e.Episode_ID),
      error: 'Missing LINE_CHANNEL_ACCESS_TOKEN or LINE_GROUP_ID Worker secret',
    };
  }

  const results = [];
  for (const ep of batch) {
    const flexMessage = buildPodcastFlexMessage(ep, siteUrl);
    const deliveries = [];
    for (const groupId of targetGroups) {
      const delivery = await pushLineMessage(accessToken, groupId, flexMessage, fetchImpl);
      deliveries.push(delivery);
    }
    const anyOk = deliveries.some((d) => d.ok);
    if (anyOk) {
      seenSet.add(ep.Episode_ID);
    }
    results.push({
      episodeId: ep.Episode_ID,
      ok: deliveries.every((d) => d.ok),
      deliveries,
    });
  }

  await writeNotifiedState(kv, {
    initialized: true,
    ids: Array.from(seenSet),
    lastCheckedAt: now,
    lastNotifiedAt: results.some((r) => r.ok) ? now : state.lastNotifiedAt,
    lastSyncMode: dataset.syncMode || state.lastSyncMode,
  });

  return {
    success: results.every((r) => r.ok),
    status: results.every((r) => r.ok) ? 200 : 502,
    trigger,
    action: 'notified_new_episodes',
    syncMode: dataset.syncMode,
    remainingPending: Math.max(0, newEpisodes.length - batch.length),
    notified: results,
  };
}
