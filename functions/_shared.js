// Shared helpers for Gongshare Cloudflare Pages Functions
// Mirrors blog.asoulo.com Worker architecture: live Google Sheets/Docs + SWR cache + verified snapshot fallback

export const DEFAULT_SHEET_ID = '1KHEA6HLf3WC4vdy0oDhKF8ccght1OqNFi0c28JKDUjk';
export const DEFAULT_SHEET_NAME = 'Blog_Posts_Master';
export const DEFAULT_SITE_URL = 'https://gongshare.asoulo.com';

export const CHANNEL_MAP = {
  'เรื่องเล่าโลกและเมกะเทรนด์': {
    id: 'world-trends',
    name: 'World Stories & Megatrends',
    labelTh: 'เรื่องเล่าโลกและเมกะเทรนด์',
    shortLabel: 'เรื่องเล่าโลก',
    accent: 'amber',
    badge: 'WLD',
    leadCharacter: 'munich',
    description: 'สารคดี YouTube ระดับโลก เศรษฐกิจ และเมกะเทรนด์ที่ส่งผลต่อชีวิตคนไทยในอีก 3–5 ปีข้างหน้า',
  },
  'เทคโนโลยีไทยแห่งอนาคต': {
    id: 'thailand-future',
    name: 'Thailand Future Tech',
    labelTh: 'เทคโนโลยีไทยแห่งอนาคต',
    shortLabel: 'อนาคตไทย',
    accent: 'cobalt',
    badge: 'TH',
    leadCharacter: 'ahgong',
    description: 'AI, Data Center, EV, Smart Farming, MedTech และนวัตกรรมที่กำลังผลักดันประเทศไทยสู่อนาคต',
  },
  'วิทยาศาสตร์และสิ่งประดิษฐ์ใกล้ตัว': {
    id: 'everyday-science',
    name: 'Everyday Science & Inventions',
    labelTh: 'วิทยาศาสตร์และสิ่งประดิษฐ์ใกล้ตัว',
    shortLabel: 'วิทย์ใกล้ตัว',
    accent: 'sky',
    badge: 'SCI',
    leadCharacter: 'pheem',
    description: 'ย่อยวิทยาศาสตร์ สุขภาพ และสิ่งประดิษฐ์ซับซ้อนให้เด็ก 5 ขวบและทุกคนในบ้านเข้าใจง่ายใน 5 นาที',
  },
  'ภูมิปัญญาและบทเรียนชีวิตสู่อนาคต': {
    id: 'wisdom-life',
    name: 'Wisdom & Future Mindset',
    labelTh: 'ภูมิปัญญาและบทเรียนชีวิตสู่อนาคต',
    shortLabel: 'ข้อคิดอากง',
    accent: 'rose',
    badge: 'WIS',
    leadCharacter: 'ahgong',
    description: 'ข้อคิดอบอุ่นจากอากงวัย 70 ปี เชื่อมประสบการณ์ชีวิตเข้ากับโลกยุคใหม่เพื่อส่งต่อให้ลูกหลาน',
  },
  'พลังงานสะอาดและเมืองอัจฉริยะ': {
    id: 'clean-energy',
    name: 'Clean Energy & Smart Cities',
    labelTh: 'พลังงานสะอาดและเมืองอัจฉริยะ',
    shortLabel: 'พลังงานสะอาด',
    accent: 'emerald',
    badge: 'ECO',
    leadCharacter: 'munich',
    description: 'โซลาร์รูฟท็อป รถไฟฟ้า ระบบราง และโครงสร้างพื้นฐานเมืองสีเขียวที่ยั่งยืน',
  },
  'อื่นๆ / ทั่วไป': {
    id: 'family-stories',
    name: 'Stories & Good Vibes',
    labelTh: 'เรื่องเล่าชวนยิ้มและทั่วไป',
    shortLabel: 'เรื่องชวนยิ้ม',
    accent: 'coral',
    badge: 'FUN',
    leadCharacter: 'pheem',
    description: 'เรื่องราวไวรัลอบอุ่นหัวใจ ข่าวดีเมืองไทย กีฬา และเรื่องเล่าชวนยิ้มรอบโต๊ะบ้านอากง',
  },
};

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      // ignore CR
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = (r[idx] || '').trim();
    });
    return obj;
  });
}

function extractDocId(url) {
  const m = String(url || '').match(/\/d\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : '';
}

function extractYtId(url) {
  const s = String(url || '');
  const m =
    s.match(/[?&]v=([a-zA-Z0-9_-]{6,})/) ||
    s.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/) ||
    s.match(/shorts\/([a-zA-Z0-9_-]{6,})/);
  return m ? m[1] : '';
}

export function isNocacheAllowed(request, env) {
  const url = new URL(request.url);
  if (url.searchParams.get('nocache') !== 'true') return false;
  const requiredToken = env?.CACHE_PURGE_TOKEN;
  if (!requiredToken) return false;
  const supplied =
    url.searchParams.get('token') ||
    request.headers.get('x-cache-token') ||
    '';
  return supplied === requiredToken;
}

export async function loadPostsDataset(context) {
  const { request, env } = context;
  const sheetId = env?.SHEET_ID || DEFAULT_SHEET_ID;
  const sheetName = env?.SHEET_NAME || DEFAULT_SHEET_NAME;
  const url = new URL(request.url);

  // 1. Try live Google Sheets CSV feed if publicly readable
  try {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
    const liveRes = await fetch(gvizUrl, {
      redirect: 'manual',
      cf: { cacheTtl: 120, cacheEverything: true },
    });
    if (liveRes.status === 200) {
      const csvText = await liveRes.text();
      if (csvText.includes('Post_ID') && csvText.includes('Title_TH')) {
        const rawRows = parseCsv(csvText);
        const posts = rawRows
          .filter((r) => (r.Status || '').toLowerCase() === 'published')
          .map((r) => {
            const cat = r.Category || 'อื่นๆ / ทั่วไป';
            const ch = CHANNEL_MAP[cat] || CHANNEL_MAP['อื่นๆ / ทั่วไป'];
            const rt = r.Read_Time || '5 นาที';
            const rtMin = parseInt((rt.match(/(\d+)/) || [])[1] || '5', 10);
            return {
              Post_ID: r.Post_ID,
              Title_TH: r.Title_TH,
              Slug: r.Slug,
              Category: cat,
              Published_Date: r.Published_Date,
              Author: r.Author || 'อากงชัย (Gongshare)',
              Excerpt: r.Excerpt,
              Cover_Image_Url: r.Cover_Image_Url,
              Tags: (r.Tags || '').split(',').map((t) => t.trim()).filter(Boolean),
              Doc_URL: r.Doc_URL,
              Doc_ID: extractDocId(r.Doc_URL),
              Read_Time: rt,
              Read_Time_Minutes: rtMin,
              Featured: String(r.Featured || '').toUpperCase() === 'TRUE',
              Status: 'Published',
              YouTube_Source_URL: r.YouTube_Source_URL || '',
              YouTube_Video_ID: extractYtId(r.YouTube_Source_URL),
              Character_Cast: (r.Character_Cast || '')
                .split(',')
                .map((c) => c.trim())
                .filter(Boolean),
              Source_ID: ch.id,
              Source_Name: ch.name,
              Source_Label_TH: ch.labelTh,
              Source_Short: ch.shortLabel,
              Source_Accent: ch.accent,
              Source_Badge: ch.badge,
            };
          })
          .sort((a, b) =>
            `${b.Published_Date}:${b.Post_ID}`.localeCompare(`${a.Published_Date}:${a.Post_ID}`)
          );

        if (posts.length > 0) {
          // Load bundled characters metadata for consistency
          let characters = [];
          try {
            const snapRes = await env.ASSETS.fetch(new URL('/data/posts.json', url.origin));
            if (snapRes.ok) {
              const snap = await snapRes.json();
              characters = snap.characters || [];
            }
          } catch {
            // ignore
          }
          const sources = Object.entries(CHANNEL_MAP).map(([catTh, ch]) => {
            const chPosts = posts.filter((p) => p.Source_ID === ch.id);
            return {
              ...ch,
              sheetId,
              sheetName,
              sheetUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
              enabled: true,
              status: 'ok',
              syncMode: 'live-sheet',
              postCount: chPosts.length,
              latestDate: chPosts[0]?.Published_Date || '',
              categories: [catTh],
              error: null,
            };
          });
          return {
            success: true,
            service: 'Gongshare Storytelling Knowledge Hub',
            syncMode: 'live-sheet',
            syncedAt: new Date().toISOString(),
            count: posts.length,
            total: posts.length,
            totalPublished: posts.length,
            sources,
            characters,
            data: posts,
          };
        }
      }
    }
  } catch {
    // Fall through cleanly to bundled snapshot
  }

  // 2. Fallback to verified static snapshot bundled from Gongshare_Blog_Master
  const snapRes = await env.ASSETS.fetch(new URL('/data/posts.json', url.origin));
  const snap = await snapRes.json();
  return {
    ...snap,
    syncMode: 'snapshot-fallback',
  };
}
