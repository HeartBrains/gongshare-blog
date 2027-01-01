import { loadPostsDataset, DEFAULT_SITE_URL } from '../_shared.js';

function escXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function onRequestGet(context) {
  const siteUrl = context.env?.SITE_URL || DEFAULT_SITE_URL;
  const dataset = await loadPostsDataset(context);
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
