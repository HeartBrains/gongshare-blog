import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../worker/index.js';
import {
  KV_KEY_GROUPS,
  KV_KEY_NOTIFIED,
  buildPodcastFlexMessage,
  checkAndNotifyNewPodcasts,
  notifySingleEpisode,
  verifyLineSignature,
} from '../worker/lineNotify.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const podcastsSnap = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'public/data/podcasts.json'), 'utf8')
);

function createMockKv() {
  const store = new Map();
  return {
    store,
    async get(key, opts) {
      if (!store.has(key)) return null;
      const val = store.get(key);
      if (opts && opts.type === 'json') return JSON.parse(val);
      return val;
    },
    async put(key, val) {
      store.set(key, String(val));
    },
  };
}

test('buildPodcastFlexMessage creates valid LINE Flex bubble with cover, altText <= 400, and podcast URL', () => {
  const ep = podcastsSnap.data[0];
  const flex = buildPodcastFlexMessage(ep, 'https://gongshare.asoulo.com');

  assert.equal(flex.type, 'flex');
  assert.ok(flex.altText.length > 10 && flex.altText.length <= 400);
  assert.equal(flex.contents.type, 'bubble');
  assert.equal(flex.contents.hero.aspectRatio, '16:9');
  assert.match(flex.contents.hero.url, /^https:\/\/lh3\.googleusercontent\.com\/d\/.+=w1024$/);
  assert.equal(
    flex.contents.hero.action.uri,
    `https://gongshare.asoulo.com/podcast/${encodeURIComponent(ep.Slug)}`
  );
  assert.equal(flex.contents.footer.contents[0].action.uri, flex.contents.hero.action.uri);
});

test('first cron run seeds existing episodes without spamming LINE group, then notifies only newly added episode once', async () => {
  const kv = createMockKv();
  const pushCalls = [];
  const mockFetch = async (url, init) => {
    pushCalls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ sentMessages: [{ id: 'msg-1' }] }), { status: 200 });
  };

  const env = {
    SITE_URL: 'https://gongshare.asoulo.com',
    PODCAST_NOTIFY_KV: kv,
    LINE_CHANNEL_ACCESS_TOKEN: 'test-token-123',
    LINE_GROUP_ID: 'C11111111111111111111111111111111',
  };

  // Run 1: baseline seed (13 existing episodes -> 0 pushes sent!)
  const firstRun = await checkAndNotifyNewPodcasts(env, {
    trigger: 'cron',
    datasetOverride: { ...podcastsSnap, syncMode: 'live-sheet' },
    fetchImpl: mockFetch,
  });
  assert.equal(firstRun.success, true);
  assert.equal(firstRun.action, 'seeded_baseline');
  assert.equal(firstRun.seededCount, 13);
  assert.equal(pushCalls.length, 0);

  // Run 2: same 13 episodes -> no new episodes
  const secondRun = await checkAndNotifyNewPodcasts(env, {
    trigger: 'cron',
    datasetOverride: { ...podcastsSnap, syncMode: 'live-sheet' },
    fetchImpl: mockFetch,
  });
  assert.equal(secondRun.action, 'no_new_episodes');
  assert.equal(pushCalls.length, 0);

  // Run 3: new episode POD-GNG-014 added -> exactly 1 LINE Push sent
  const newEp = {
    ...podcastsSnap.data[12],
    Episode_ID: 'POD-GNG-014',
    Title_TH: 'ตอนใหม่ทดสอบแจ้งเตือน LINE (EP.14)',
    Slug: 'gongshare-podcast-ep14-test',
  };
  const thirdRun = await checkAndNotifyNewPodcasts(env, {
    trigger: 'cron',
    datasetOverride: { ...podcastsSnap, data: [...podcastsSnap.data, newEp], syncMode: 'live-sheet' },
    fetchImpl: mockFetch,
  });
  assert.equal(thirdRun.success, true);
  assert.equal(thirdRun.action, 'notified_new_episodes');
  assert.equal(thirdRun.notified.length, 1);
  assert.equal(thirdRun.notified[0].episodeId, 'POD-GNG-014');
  assert.equal(pushCalls.length, 1);
  assert.equal(pushCalls[0].headers.authorization, 'Bearer test-token-123');
  assert.ok(pushCalls[0].headers['x-line-retry-key']);
  assert.equal(pushCalls[0].body.to, 'C11111111111111111111111111111111');
  assert.equal(pushCalls[0].body.messages[0].type, 'flex');

  // Run 4: POD-GNG-014 already recorded in KV -> 0 duplicate pushes
  const fourthRun = await checkAndNotifyNewPodcasts(env, {
    trigger: 'cron',
    datasetOverride: { ...podcastsSnap, data: [...podcastsSnap.data, newEp], syncMode: 'live-sheet' },
    fetchImpl: mockFetch,
  });
  assert.equal(fourthRun.action, 'no_new_episodes');
  assert.equal(pushCalls.length, 1);
});

test('notifySingleEpisode supports private-sheet webhook push, deduplication, dryRun, and force resend', async () => {
  const kv = createMockKv();
  const pushCalls = [];
  const mockFetch = async (_url, init) => {
    pushCalls.push(JSON.parse(init.body));
    return new Response('{}', { status: 200 });
  };

  const env = {
    SITE_URL: 'https://gongshare.asoulo.com',
    PODCAST_NOTIFY_KV: kv,
    LINE_CHANNEL_ACCESS_TOKEN: 'tok',
    LINE_GROUP_ID: 'CgroupA, CgroupB',
  };

  const payload = {
    Episode_ID: 'POD-GNG-015',
    Title_TH: 'ตอนพิเศษส่งตรงจาก Apps Script',
    Slug: 'gongshare-podcast-ep15-direct',
    Category: 'เทคโนโลยีไทยแห่งอนาคต',
    Hosts: 'อากงชัย & น้องภีม',
    Duration_Est: '3:30',
    Excerpt: 'สรุปข่าวเทคโนโลยีไทยประจำสัปดาห์',
    Cover_Image_Url: 'https://lh3.googleusercontent.com/d/1Gyf2fiZdSAd1nPtIDWBAu6-NJpbS-588',
  };

  // Dry run does not send or write KV
  const dry = await notifySingleEpisode(env, payload, { dryRun: true, fetchImpl: mockFetch });
  assert.equal(dry.action, 'dry_run');
  assert.equal(dry.targetGroupCount, 2);
  assert.equal(pushCalls.length, 0);
  assert.equal(await kv.get(KV_KEY_NOTIFIED), null);

  // Live push sends to both comma-separated groups
  const sent = await notifySingleEpisode(env, payload, { fetchImpl: mockFetch });
  assert.equal(sent.success, true);
  assert.equal(sent.action, 'sent');
  assert.equal(pushCalls.length, 2);
  assert.deepEqual(
    pushCalls.map((p) => p.to),
    ['CgroupA', 'CgroupB']
  );

  // Duplicate push without force is skipped
  const dup = await notifySingleEpisode(env, payload, { fetchImpl: mockFetch });
  assert.equal(dup.action, 'skipped_already_notified');
  assert.equal(pushCalls.length, 2);

  // Force resend pushes again
  const forced = await notifySingleEpisode(env, payload, { force: true, fetchImpl: mockFetch });
  assert.equal(forced.action, 'sent');
  assert.equal(pushCalls.length, 4);
});

test('verifyLineSignature validates HMAC-SHA256 Base64 signature accurately', async () => {
  const secret = 'test-line-channel-secret';
  const rawBody = JSON.stringify({ events: [{ type: 'join', source: { type: 'group', groupId: 'Cabc123' } }] });

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody));
  const validSig = btoa(String.fromCharCode(...new Uint8Array(sigBuf)));

  assert.equal(await verifyLineSignature(rawBody, validSig, secret), true);
  assert.equal(await verifyLineSignature(rawBody + 'x', validSig, secret), false);
  assert.equal(await verifyLineSignature(rawBody, 'wrong-sig', secret), false);
});

test('Worker LINE endpoints enforce auth fail-closed and capture groupId via /api/line/webhook', async () => {
  const kv = createMockKv();
  const env = {
    PODCAST_NOTIFY_KV: kv,
    LINE_WEBHOOK_SECRET: 'super-secret-token',
    LINE_GROUP_ID: 'C1234567890abcdef',
  };

  // Unauthenticated notify & status return 403
  const unauthNotify = await worker.fetch(
    new Request('https://gongshare.asoulo.com/api/line/notify-podcast', { method: 'POST', body: '{}' }),
    env
  );
  assert.equal(unauthNotify.status, 403);

  const unauthStatus = await worker.fetch(
    new Request('https://gongshare.asoulo.com/api/line/status'),
    env
  );
  assert.equal(unauthStatus.status, 403);

  // LINE webhook captures groupId into KV
  const webhookRes = await worker.fetch(
    new Request('https://gongshare.asoulo.com/api/line/webhook', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        events: [
          {
            type: 'join',
            source: { type: 'group', groupId: 'C99999999999999999999999999999999' },
          },
        ],
      }),
    }),
    env
  );
  assert.equal(webhookRes.status, 200);
  const webhookJson = await webhookRes.json();
  assert.equal(webhookJson.capturedGroups, 1);

  const groupsInKv = await kv.get(KV_KEY_GROUPS, { type: 'json' });
  assert.equal(groupsInKv[0].groupId, 'C99999999999999999999999999999999');

  // Authenticated status exposes masked config + discovered groups without secrets
  const statusRes = await worker.fetch(
    new Request('https://gongshare.asoulo.com/api/line/status', {
      headers: { 'x-webhook-secret': 'super-secret-token' },
    }),
    env
  );
  assert.equal(statusRes.status, 200);
  const statusJson = await statusRes.json();
  assert.equal(statusJson.config.hasKvBinding, true);
  assert.equal(statusJson.config.configuredGroupCount, 1);
  assert.equal(statusJson.discoveredGroups.length, 1);
  assert.equal(statusJson.discoveredGroups[0].groupId, 'C99999999999999999999999999999999');
});
