import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PODCAST_CATEGORY_ORDER,
  buildSocialFeedCategories,
  normalizeSocialFeedPost,
} from '../worker/sources.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const socialFeedSnap = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'public/data/social-feed.json'), 'utf8')
);
const podcastsSnap = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'public/data/podcasts.json'), 'utf8')
);
const postsSnap = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'public/data/posts.json'), 'utf8')
);

const CJK_REGEX = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/;

test('social-feed.json seed snapshot has >= 3 cards covering all 6 Gongshare categories', () => {
  assert.equal(socialFeedSnap.success, true);
  assert.ok(Array.isArray(socialFeedSnap.data), 'Expected data array');
  assert.ok(socialFeedSnap.data.length >= 3, 'Expected at least 3 seed cards');
  assert.equal(socialFeedSnap.count, socialFeedSnap.data.length);

  const normalized = socialFeedSnap.data.map((item, idx) =>
    normalizeSocialFeedPost(item, idx)
  );
  const cats = buildSocialFeedCategories(normalized);
  assert.equal(cats.length, 6);
  assert.deepEqual(
    cats.map((c) => c.category),
    PODCAST_CATEGORY_ORDER
  );
  for (const cat of cats) {
    assert.ok(cat.postCount >= 1, `Expected >= 1 social feed card in ${cat.category}`);
  }
});

test('every social feed card has required schema fields, 3 Drive CDN images, valid internal CTA URL, and zero CJK text', () => {
  const validPodcastSlugs = new Set(podcastsSnap.data.map((ep) => ep.Slug));
  const validBlogSlugs = new Set(postsSnap.data.map((p) => p.Slug));

  const requiredStringFields = [
    'id',
    'page_no',
    'date',
    'category',
    'scene_label',
    'starburst_text',
    'speech_bubble',
    'panel2_caption',
    'cta_label',
    'cta_url',
    'news_title',
    'news_summary',
    'footer_right',
  ];

  const seenIds = new Set();
  for (const card of socialFeedSnap.data) {
    for (const field of requiredStringFields) {
      assert.equal(
        typeof card[field],
        'string',
        `Expected string field ${field} on ${card.id}`
      );
      assert.ok(card[field].trim().length > 0, `Empty field ${field} on ${card.id}`);
      assert.equal(
        CJK_REGEX.test(card[field]),
        false,
        `Unexpected CJK character in ${field} on ${card.id}: ${card[field]}`
      );
    }

    assert.equal(seenIds.has(card.id), false, `Duplicate social feed ID ${card.id}`);
    seenIds.add(card.id);

    assert.match(card.date, /^\d{4}-\d{2}-\d{2}$/, `Invalid date on ${card.id}`);
    assert.ok(
      PODCAST_CATEGORY_ORDER.includes(card.category),
      `Unknown category ${card.category} on ${card.id}`
    );

    assert.ok(Array.isArray(card.images), `Expected images array on ${card.id}`);
    assert.equal(card.images.length, 3, `Expected exactly 3 images on ${card.id}`);
    for (const imgUrl of card.images) {
      assert.match(
        imgUrl,
        /^https:\/\/lh3\.googleusercontent\.com\/d\/[a-zA-Z0-9_-]+$/,
        `Invalid Drive CDN URL on ${card.id}: ${imgUrl}`
      );
    }

    if (card.cta_url.startsWith('/podcast/')) {
      const slug = card.cta_url.replace(/^\/podcast\//, '').replace(/\/$/, '');
      assert.ok(
        validPodcastSlugs.has(slug),
        `CTA references unknown podcast slug ${slug} on ${card.id}`
      );
    } else if (card.cta_url.startsWith('/blog/')) {
      const parts = card.cta_url.replace(/^\/blog\//, '').split('/').filter(Boolean);
      const slug = parts[parts.length - 1];
      assert.ok(
        validBlogSlugs.has(slug),
        `CTA references unknown blog slug ${slug} on ${card.id}`
      );
    } else {
      assert.fail(`Invalid internal cta_url ${card.cta_url} on ${card.id}`);
    }
  }
});

test('normalizeSocialFeedPost fills safe defaults and maps channel metadata accurately', () => {
  const normalized = normalizeSocialFeedPost(
    {
      id: 'FEED-2027-01-02',
      date: '2027-01-02',
      category: 'พลังงานสะอาดและเมืองอัจฉริยะ',
      news_title: 'AI & Solar Grid',
      images: ['https://lh3.googleusercontent.com/d/abc123'],
    },
    3
  );

  assert.equal(normalized.page_no, '04');
  assert.equal(normalized.sourceId, 'clean-energy');
  assert.equal(normalized.sourceShort, 'พลังงานสะอาด');
  assert.equal(normalized.sourceAccent, 'emerald');
  assert.equal(normalized.images.length, 3);
  assert.equal(normalized.news_title, 'AI & Solar Grid');
});
