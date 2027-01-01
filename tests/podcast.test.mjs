import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PODCAST_CATEGORY_ORDER,
  buildPodcastCategories,
  formatGalleryCaption,
  isPodcastEpisodeVisible,
  normalizePodcastRow,
  parseDriveEmbeddedFolder,
  parseKeyThemes,
  parseSourcePostIds,
} from '../worker/sources.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const podcastsSnap = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'public/data/podcasts.json'), 'utf8')
);
const postsSnap = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'public/data/posts.json'), 'utf8')
);
const gallerySnap = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'public/data/gallery.json'), 'utf8')
);

test('parseSourcePostIds strips trailing Thai counts and deduplicates GNG IDs', () => {
  const parsed = parseSourcePostIds(
    'GNG-007, GNG-008, gng-007, GNG-047 (10 บทความ)'
  );
  assert.deepEqual(parsed, ['GNG-007', 'GNG-008', 'GNG-047']);
});

test('parseKeyThemes splits pipe-delimited themes and strips numbering', () => {
  const themes = parseKeyThemes('1) First theme | 2) Second theme | 3) Third theme');
  assert.deepEqual(themes, ['First theme', 'Second theme', 'Third theme']);
});

test('isPodcastEpisodeVisible filters strictly on Web_Ready=Yes and Ready for Blog / Published', () => {
  assert.equal(isPodcastEpisodeVisible({ Web_Ready: 'Yes', Status: 'Ready for Blog' }), true);
  assert.equal(isPodcastEpisodeVisible({ Web_Ready: 'yes', Status: 'Published' }), true);
  assert.equal(isPodcastEpisodeVisible({ Web_Ready: 'No', Status: 'Ready for Blog' }), false);
  assert.equal(isPodcastEpisodeVisible({ Web_Ready: 'Yes', Status: 'Draft' }), false);
});

test('podcasts.json contains 13 episodes sorted POD-GNG-001..013 across all 6 categories', () => {
  assert.equal(podcastsSnap.count, 13);
  assert.equal(podcastsSnap.data.length, 13);

  const ids = podcastsSnap.data.map((ep) => ep.Episode_ID);
  const expectedIds = Array.from(
    { length: 13 },
    (_, i) => `POD-GNG-${String(i + 1).padStart(3, '0')}`
  );
  assert.deepEqual(ids, expectedIds);

  const cats = buildPodcastCategories(podcastsSnap.data);
  assert.equal(cats.length, 6);
  assert.deepEqual(
    cats.map((c) => c.category),
    PODCAST_CATEGORY_ORDER
  );
  for (const cat of cats) {
    assert.ok(cat.episodeCount >= 1, `Expected >= 1 episode in category ${cat.category}`);
  }
});

test('all 122 blog posts in Gongshare_Blog_Master map cleanly to Source_Post_IDs with 0 broken refs', () => {
  const blogPostIds = new Set(postsSnap.data.map((p) => p.Post_ID));
  const podcastPostIds = new Set(podcastsSnap.data.flatMap((ep) => ep.Source_Post_IDs));

  assert.equal(blogPostIds.size, 122);
  assert.equal(podcastPostIds.size, 122);

  for (const id of podcastPostIds) {
    assert.ok(blogPostIds.has(id), `Podcast references unknown blog post ${id}`);
  }
});

test('every podcast episode has valid Drive embed URL, fallback URLs, cover CDN URL, and SEO fields', () => {
  for (const ep of podcastsSnap.data) {
    assert.match(
      ep.Audio_Embed_URL,
      /^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+\/preview$/,
      `Invalid Audio_Embed_URL for ${ep.Episode_ID}`
    );
    assert.match(ep.Audio_URL, /^https:\/\/drive\.google\.com\/file\/d\//);
    assert.match(ep.Audio_Direct_URL, /^https:\/\/drive\.google\.com\/uc\?export=download&id=/);
    assert.match(ep.Cover_Image_Url, /^https:\/\/lh3\.googleusercontent\.com\/d\//);
    assert.match(ep.OG_Image_Url, /^https:\/\/lh3\.googleusercontent\.com\/d\//);
    assert.ok(ep.SEO_Title.length > 10, `Missing SEO_Title for ${ep.Episode_ID}`);
    assert.ok(ep.Meta_Description.length > 20, `Missing Meta_Description for ${ep.Episode_ID}`);
    assert.ok(ep.Key_Themes_List.length >= 3, `Missing Key_Themes_List for ${ep.Episode_ID}`);
  }
});

test('normalizePodcastRow produces consistent normalized structure', () => {
  const row = normalizePodcastRow({
    Episode_ID: 'POD-GNG-001',
    Channel: 'Gongshare (เทคโนโลยีไทยแห่งอนาคต)',
    Hosts: 'อากงชัย & น้องภีม',
    Title_TH: 'ไทยสู่ฮับ AI',
    Slug: 'ep01',
    Category: 'เทคโนโลยีไทยแห่งอนาคต',
    Source_Post_IDs: 'GNG-007, GNG-008 (2 บทความ)',
    Key_Themes: '1) A | 2) B',
    Audio_Embed_URL: 'https://drive.google.com/file/d/abc123/preview',
    Cover_Image_Url: 'https://lh3.googleusercontent.com/d/xyz',
    OG_Image_Url: 'https://lh3.googleusercontent.com/d/xyz',
    SEO_Title: 'SEO EP.01',
    Meta_Description: 'Desc EP.01',
    Tags: 'AI, Data Center',
    Duration_Est: '3:42',
    Web_Ready: 'Yes',
    Status: 'Ready for Blog',
  });
  assert.equal(row.Source_ID, 'thailand-future');
  assert.equal(row.Audio_File_ID, 'abc123');
  assert.deepEqual(row.Source_Post_IDs, ['GNG-007', 'GNG-008']);
  assert.deepEqual(row.Key_Themes_List, ['A', 'B']);
});

test('parseDriveEmbeddedFolder extracts folders and files from Drive embeddedfolderview HTML', () => {
  const sampleHtml = `
    <div class="flip-entry" id="entry-folder123">
      <div class="flip-entry-info">
        <a href="https://drive.google.com/drive/folders/folder123?usp=drive_web">
          <div class="flip-entry-title">2027-01-01</div>
        </a>
      </div>
      <div class="flip-entry-last-modified"><div>Jan 1, 2027</div></div>
    </div>
    <div class="flip-entry" id="entry-img456">
      <div class="flip-entry-info">
        <a href="https://drive.google.com/file/d/img456/view?usp=drive_web">
          <div class="flip-entry-title">01_H_WatArun_Drone_LightShow_2027.jpg</div>
        </a>
      </div>
      <div class="flip-entry-last-modified"><div>Jan 1, 2027</div></div>
    </div>
  `;
  const entries = parseDriveEmbeddedFolder(sampleHtml);
  assert.equal(entries.length, 2);
  assert.equal(entries[0].isFolder, true);
  assert.equal(entries[0].name, '2027-01-01');
  assert.equal(entries[1].isFolder, false);
  assert.equal(entries[1].id, 'img456');
  assert.equal(
    formatGalleryCaption('01_H_WatArun_Drone_LightShow_2027.jpg'),
    'โดรนแปรอักษรและแสงสีวัดอรุณ 2027'
  );
  assert.equal(
    formatGalleryCaption('06_H_SmartFarm_Solar_2027.jpg'),
    'Smart Farm Solar 2027'
  );
});

test('gallery.json snapshot has 5 valid horizontal Drive gallery images', () => {
  assert.equal(gallerySnap.count, 5);
  assert.equal(gallerySnap.data.length, 5);
  for (const item of gallerySnap.data) {
    assert.match(item.url, /^https:\/\/lh3\.googleusercontent\.com\/d\/[a-zA-Z0-9_-]+$/);
    assert.match(item.driveUrl, /^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+\/view$/);
    assert.ok(item.caption.length > 0, `Missing caption for ${item.name}`);
  }
});
