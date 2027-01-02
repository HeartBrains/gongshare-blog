// Gongshare Multi-Channel Sources & Sheet Registry (mirrors blog.asoulo.com worker/sources.js)

export const DEFAULT_SHEET_ID = '1KHEA6HLf3WC4vdy0oDhKF8ccght1OqNFi0c28JKDUjk';
export const DEFAULT_SHEET_NAME = 'Blog_Posts_Master';
export const DEFAULT_PODCAST_SHEET_ID = '1olcnSS4h_MMGqKj-P_gv2_fED12EkWgfSdXrCDxpNAI';
export const DEFAULT_PODCAST_SHEET_NAME = 'Podcast_Episodes';
export const DEFAULT_GALLERY_FOLDER_ID = '1ZithLBaicSzNBFatjb3iOhaFKvDk0lVv';
export const DEFAULT_SITE_URL = 'https://gongshare.asoulo.com';

export const PODCAST_CATEGORY_ORDER = [
  'เทคโนโลยีไทยแห่งอนาคต',
  'เรื่องเล่าโลกและเมกะเทรนด์',
  'วิทยาศาสตร์และสิ่งประดิษฐ์ใกล้ตัว',
  'พลังงานสะอาดและเมืองอัจฉริยะ',
  'ภูมิปัญญาและบทเรียนชีวิตสู่อนาคต',
  'อื่นๆ / ทั่วไป',
];

export const CHANNEL_MAP = {
  'เรื่องเล่าโลกและเมกะเทรนด์': {
    id: 'world-trends',
    name: 'World Stories & Megatrends',
    labelTh: 'เรื่องเล่าโลกและเมกะเทรนด์',
    shortLabel: 'เรื่องเล่าโลก',
    accent: 'amber',
    badge: 'WLD',
    leadCharacter: 'munich',
    description:
      'สารคดี YouTube ระดับโลก เศรษฐกิจ และเมกะเทรนด์ที่ส่งผลต่อชีวิตคนไทยในอีก 3–5 ปีข้างหน้า',
  },
  'เทคโนโลยีไทยแห่งอนาคต': {
    id: 'thailand-future',
    name: 'Thailand Future Tech',
    labelTh: 'เทคโนโลยีไทยแห่งอนาคต',
    shortLabel: 'อนาคตไทย',
    accent: 'cobalt',
    badge: 'TH',
    leadCharacter: 'ahgong',
    description:
      'AI, Data Center, EV, Smart Farming, MedTech และนวัตกรรมที่กำลังผลักดันประเทศไทยสู่อนาคต',
  },
  'วิทยาศาสตร์และสิ่งประดิษฐ์ใกล้ตัว': {
    id: 'everyday-science',
    name: 'Everyday Science & Inventions',
    labelTh: 'วิทยาศาสตร์และสิ่งประดิษฐ์ใกล้ตัว',
    shortLabel: 'วิทย์ใกล้ตัว',
    accent: 'sky',
    badge: 'SCI',
    leadCharacter: 'pheem',
    description:
      'ย่อยวิทยาศาสตร์ สุขภาพ และสิ่งประดิษฐ์ซับซ้อนให้หลานๆ และทุกคนในบ้านเข้าใจง่ายใน 5 นาที',
  },
  'ภูมิปัญญาและบทเรียนชีวิตสู่อนาคต': {
    id: 'wisdom-life',
    name: 'Wisdom & Future Mindset',
    labelTh: 'ภูมิปัญญาและบทเรียนชีวิตสู่อนาคต',
    shortLabel: 'ข้อคิดอากง',
    accent: 'rose',
    badge: 'WIS',
    leadCharacter: 'ahgong',
    description:
      'ข้อคิดอบอุ่นจากอากงชัย เชื่อมประสบการณ์ชีวิตเข้ากับโลกยุคใหม่เพื่อส่งต่อให้ลูกหลาน',
  },
  'พลังงานสะอาดและเมืองอัจฉริยะ': {
    id: 'clean-energy',
    name: 'Clean Energy & Smart Cities',
    labelTh: 'พลังงานสะอาดและเมืองอัจฉริยะ',
    shortLabel: 'พลังงานสะอาด',
    accent: 'emerald',
    badge: 'ECO',
    leadCharacter: 'munich',
    description:
      'โซลาร์รูฟท็อป รถไฟฟ้า ระบบราง และโครงสร้างพื้นฐานเมืองสีเขียวที่ยั่งยืน',
  },
  'อื่นๆ / ทั่วไป': {
    id: 'family-stories',
    name: 'Stories & Good Vibes',
    labelTh: 'เรื่องเล่าชวนยิ้มและทั่วไป',
    shortLabel: 'เรื่องชวนยิ้ม',
    accent: 'coral',
    badge: 'FUN',
    leadCharacter: 'pheem',
    description:
      'เรื่องราวไวรัลอบอุ่นหัวใจ ข่าวดีเมืองไทย กีฬา และเรื่องเล่าชวนยิ้มรอบโต๊ะบ้านอากง',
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

export async function loadPostsDataset(request, env, { bypassCache = false } = {}) {
  const sheetId = env?.SHEET_ID || DEFAULT_SHEET_ID;
  const sheetName = env?.SHEET_NAME || DEFAULT_SHEET_NAME;
  const url = new URL(request.url);

  // 1. Try live Google Sheets CSV feed if publicly readable
  try {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
    const liveRes = await fetch(gvizUrl, {
      redirect: 'manual',
      cf: bypassCache ? { cacheTtl: 0 } : { cacheTtl: 120, cacheEverything: true },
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
              Tags: (r.Tags || '')
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean),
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
            service: 'Gongshare Multi-Sheet Blog Engine',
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
    // Fall back cleanly to bundled verified snapshot
  }

  // 2. Fallback to verified snapshot bundled in Workers Static Assets
  const snapRes = await env.ASSETS.fetch(new URL('/data/posts.json', url.origin));
  const snap = await snapRes.json();
  return {
    ...snap,
    syncMode: 'snapshot-fallback',
  };
}

export function parseSourcePostIds(raw) {
  const matches = String(raw || '').match(/\bGNG-\d+\b/gi) || [];
  return Array.from(new Set(matches.map((id) => id.toUpperCase())));
}

export function parseKeyThemes(raw) {
  return String(raw || '')
    .split('|')
    .map((item) => item.trim().replace(/^\d+\)\s*/, ''))
    .filter(Boolean);
}

export function isPodcastEpisodeVisible(row) {
  const webReady = String(row?.Web_Ready || '').trim().toLowerCase();
  const status = String(row?.Status || '').trim().toLowerCase();
  return webReady === 'yes' && (status === 'ready for blog' || status === 'published');
}

export function normalizePodcastRow(r) {
  const cat = String(r.Category || '').trim() || 'อื่นๆ / ทั่วไป';
  const ch = CHANNEL_MAP[cat] || CHANNEL_MAP['อื่นๆ / ทั่วไป'];
  const sourceIds = parseSourcePostIds(r.Source_Post_IDs);
  const keyThemesList = parseKeyThemes(r.Key_Themes);
  const tags = String(r.Tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const audioEmbedUrl = String(r.Audio_Embed_URL || '').trim();
  const audioUrl = String(r.Audio_URL || '').trim();
  const audioDirectUrl = String(r.Audio_Direct_URL || '').trim();
  const audioFileId = extractDocId(audioEmbedUrl || audioUrl);

  return {
    Episode_ID: String(r.Episode_ID || '').trim(),
    Channel: String(r.Channel || '').trim(),
    Hosts: String(r.Hosts || '').trim() || 'อากงชัย',
    Title_TH: String(r.Title_TH || '').trim(),
    Slug: String(r.Slug || '').trim(),
    Category: cat,
    Period_Start: String(r.Period_Start || '').trim(),
    Period_End: String(r.Period_End || '').trim(),
    Published_Date: String(r.Published_Date || '').trim(),
    Source_Post_IDs: sourceIds,
    Source_Post_IDs_Raw: String(r.Source_Post_IDs || '').trim(),
    Key_Themes: String(r.Key_Themes || '').trim(),
    Key_Themes_List: keyThemesList,
    Excerpt: String(r.Excerpt || '').trim(),
    Audio_URL: audioUrl,
    Audio_Embed_URL: audioEmbedUrl,
    Audio_Direct_URL: audioDirectUrl,
    Audio_File_ID: audioFileId,
    Cover_Image_Url: String(r.Cover_Image_Url || '').trim(),
    OG_Image_Url: String(r.OG_Image_Url || r.Cover_Image_Url || '').trim(),
    Script_Doc_URL: String(r.Script_Doc_URL || '').trim(),
    SEO_Title: String(r.SEO_Title || '').trim(),
    Meta_Description: String(r.Meta_Description || '').trim(),
    Tags: tags,
    Duration_Est: String(r.Duration_Est || '').trim(),
    Web_Ready: String(r.Web_Ready || '').trim(),
    Blog_Published_URL: String(r.Blog_Published_URL || '').trim(),
    Status: String(r.Status || '').trim(),
    Source_ID: ch.id,
    Source_Name: ch.name,
    Source_Label_TH: cat,
    Source_Short: ch.shortLabel,
    Source_Accent: ch.accent,
    Source_Badge: ch.badge,
  };
}

export function buildPodcastCategories(episodes) {
  return PODCAST_CATEGORY_ORDER.map((catTh) => {
    const ch = CHANNEL_MAP[catTh] || CHANNEL_MAP['อื่นๆ / ทั่วไป'];
    const eps = episodes.filter((e) => e.Category === catTh);
    const postCount = new Set(eps.flatMap((e) => e.Source_Post_IDs || [])).size;
    return {
      category: catTh,
      id: ch.id,
      shortLabel: ch.shortLabel,
      accent: ch.accent,
      badge: ch.badge,
      episodeCount: eps.length,
      sourcePostCount: postCount,
    };
  });
}

export async function loadPodcastsDataset(request, env, { bypassCache = false } = {}) {
  const sheetId = env?.PODCAST_SHEET_ID || DEFAULT_PODCAST_SHEET_ID;
  const sheetName = env?.PODCAST_SHEET_NAME || DEFAULT_PODCAST_SHEET_NAME;
  const url = new URL(request.url);

  // 1. Try live Google Sheets gviz CSV feed with Cloudflare edge caching / SWR
  try {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
    const liveRes = await fetch(gvizUrl, {
      redirect: 'manual',
      cf: bypassCache ? { cacheTtl: 0 } : { cacheTtl: 120, cacheEverything: true },
    });

    if (liveRes.status === 200) {
      const csvText = await liveRes.text();
      if (csvText.includes('Episode_ID') && csvText.includes('Title_TH')) {
        const rawRows = parseCsv(csvText);
        const episodes = rawRows
          .filter(isPodcastEpisodeVisible)
          .map(normalizePodcastRow)
          .sort((a, b) =>
            a.Episode_ID.localeCompare(b.Episode_ID, undefined, { numeric: true })
          );

        if (episodes.length > 0) {
          const totalSourcePosts = new Set(episodes.flatMap((e) => e.Source_Post_IDs)).size;
          return {
            success: true,
            service: 'Gongshare Podcast Audio Hub',
            sheetId,
            sheetName,
            sheetUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
            syncMode: 'live-sheet',
            syncedAt: new Date().toISOString(),
            count: episodes.length,
            total: episodes.length,
            totalSourcePosts,
            categories: buildPodcastCategories(episodes),
            data: episodes,
          };
        }
      }
    }
  } catch {
    // Fall back cleanly to bundled verified snapshot
  }

  // 2. Fallback to verified snapshot bundled in Workers Static Assets
  const snapRes = await env.ASSETS.fetch(new URL('/data/podcasts.json', url.origin));
  const snap = await snapRes.json();
  const episodes = (snap.data || [])
    .filter(isPodcastEpisodeVisible)
    .sort((a, b) => a.Episode_ID.localeCompare(b.Episode_ID, undefined, { numeric: true }));
  const totalSourcePosts = new Set(episodes.flatMap((e) => e.Source_Post_IDs || [])).size;

  return {
    ...snap,
    syncMode: 'snapshot-fallback',
    count: episodes.length,
    total: episodes.length,
    totalSourcePosts,
    categories: buildPodcastCategories(episodes),
    data: episodes,
  };
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

export function parseDriveEmbeddedFolder(html) {
  const entries = [];
  const regex =
    /<div class="flip-entry" id="entry-([^"]+)"[^>]*>[\s\S]*?<a href="([^"]+)"[^>]*>[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>[\s\S]*?<div class="flip-entry-last-modified"><div>([^<]*)<\/div>/g;
  let m;
  while ((m = regex.exec(html)) !== null) {
    entries.push({
      id: m[1].trim(),
      href: m[2].trim(),
      name: decodeHtmlEntities(m[3].trim()),
      modifiedLabel: decodeHtmlEntities(m[4].trim()),
      isFolder: m[2].includes('/drive/folders/'),
    });
  }
  return entries;
}

const KNOWN_GALLERY_META = {
  '2027-01-02_01_H_Bangkok_EMV_Rail_17_45.jpg': {
    caption: 'รถไฟฟ้ากรุงเทพฯ แตะจ่าย EMV อัตราใหม่ 17–45 บาท',
    summary: 'อัปเดตระบบตั๋วร่วมและแตะบัตร EMV เดินทางรถไฟฟ้าในกรุงเทพฯ อัตราค่าโดยสารใหม่ 17–45 บาท สะดวกไร้รอยต่อ',
  },
  '2027-01-02_02_H_EGAT_SmartGrid_FloatingSolar.jpg': {
    caption: 'โครงข่ายไฟฟ้าอัจฉริยะ กฟผ. & โซลาร์ลอยน้ำ',
    summary: 'กฟผ. ยกระดับโครงข่ายไฟฟ้าอัจฉริยะ (Smart Grid) เชื่อมต่อพลังงานสะอาดจากโซลาร์เซลล์ลอยน้ำเสริมความมั่นคงไฟฟ้าไทย',
  },
  '2027-01-02_03_H_Thailand_AI_Agent_Team.jpg': {
    caption: 'ทีม AI Agent อัจฉริยะขับเคลื่อนงานไทยยุคใหม่',
    summary: 'ก้าวใหม่ของการทำงานร่วมกับทีม AI Agent อัจฉริยะในประเทศไทย ช่วยวิเคราะห์ข้อมูล ประสานงาน และยกระดับผลิตภาพ',
  },
  '2027-01-02_04_H_Green_Ammonia_CleanWater_Science.jpg': {
    caption: 'นวัตกรรมแอมโมเนียสีเขียวและน้ำสะอาดจากวิทยาศาสตร์ยุคใหม่',
    summary: 'ความก้าวหน้าทางวิทยาศาสตร์ในการผลิตแอมโมเนียสีเขียวและเทคโนโลยีน้ำสะอาด ช่วยลดคาร์บอนและสร้างความยั่งยืนให้โลก',
  },
  '2027-01-02_05_H_Thailand_DataCenter_Electronics_Boom.jpg': {
    caption: 'ไทยบูม Data Center และอุตสาหกรรมอิเล็กทรอนิกส์ยุคใหม่',
    summary: 'กระแสการลงทุนศูนย์ข้อมูล Data Center และฐานการผลิตอิเล็กทรอนิกส์ขั้นสูงในประเทศไทยเติบโตแรงรับปี 2027',
  },
  '01_H_WatArun_Drone_LightShow_2027.jpg': {
    caption: 'โดรนแปรอักษรและแสงสีวัดอรุณ ต้อนรับปีใหม่ 2027',
    summary: 'การแสดงโดรนแปรอักษรและแสงสีริมแม่น้ำเจ้าพระยาหน้าวัดอรุณฯ ต้อนรับศักราชใหม่ปี 2027',
  },
  '02_H_EGAT_FloatingSolar_CleanEnergy_2027.jpg': {
    caption: 'โซลาร์ลอยน้ำ กฟผ. พลังงานสะอาดแห่งอนาคต 2027',
    summary: 'ขยายกำลังผลิตโซลาร์เซลล์ลอยน้ำไฮบริดบนเขื่อน กฟผ. เดินหน้าโครงข่ายไฟฟ้าพลังงานสะอาดของไทย',
  },
  '03_H_Thailand_EV_MadeInThailand_2027.jpg': {
    caption: 'รถยนต์ไฟฟ้า Made in Thailand 2027',
    summary: 'อุตสาหกรรมยานยนต์ไฟฟ้าและสถานีชาร์จในประเทศไทยเดินเครื่องผลิตในประเทศเต็มรูปแบบรับปี 2027',
  },
  '04_H_Quadrantids_MeteorShower_2027.jpg': {
    caption: 'ปรากฏการณ์ฝนดาวตกควอดแรนติดส์ มกราคม 2027',
    summary: 'ชวนชมปรากฏการณ์ดาราศาสตร์แรกแห่งปี ฝนดาวตกควอดแรนติดส์ (Quadrantids) บนท้องฟ้ายามค่ำคืนต้นเดือนมกราคม',
  },
  '05_H_AI_DataCenter_GreenGrid_2027.jpg': {
    caption: 'AI Data Center & โครงข่ายไฟฟ้าสีเขียว 2027',
    summary: 'การลงทุนโครงสร้างพื้นฐาน AI Data Center ควบคู่ระบบพลังงานสีเขียวผลักดันไทยสู่ฮับดิจิทัลอาเซียน',
  },
  '06_V_HighwayPolice_TrafficDrone_NewYear2027.jpg': {
    caption: 'โดรนจราจรตำรวจทางหลวง ดูแลเดินทางปีใหม่ 2027',
    summary: 'นำเทคโนโลยีโดรนตรวจการณ์ทางอากาศช่วยวิเคราะห์และคลี่คลายการจราจรบนทางหลวงช่วงเทศกาลปีใหม่ 2027',
  },
  '07_V_Personal_AI_Agent_2027.jpg': {
    caption: 'ยุคผู้ช่วยส่วนตัว Personal AI Agent 2027',
    summary: 'ผู้ช่วย AI อัจฉริยะก้าวสู่ชีวิตประจำวัน ช่วยวางแผนการเรียนรู้ การทำงาน และการดูแลสุขภาพของคนในครอบครัว',
  },
  '08_V_Lunar_SpaceRace_Artemis_Lunarlink_2027.jpg': {
    caption: 'ศึกอวกาศดวงจันทร์ Artemis & Lunarlink 2027',
    summary: 'ความคืบหน้าโครงการสำรวจดวงจันทร์ยุคใหม่และการวางโครงข่ายสื่อสารอวกาศรับยุคตั้งฐานดวงจันทร์',
  },
  '09_V_WasteToEnergy_CircularEconomy_2027.jpg': {
    caption: 'เปลี่ยนขยะเป็นพลังงานสะอาด & เศรษฐกิจหมุนเวียน 2027',
    summary: 'นวัตกรรมโรงไฟฟ้าพลังงานจากขยะและแนวคิดเศรษฐกิจหมุนเวียนที่ช่วยลดมลพิษและสร้างพลังงานให้ชุมชน',
  },
  '10_V_Thailand_2027_Economy_SME_AI.jpg': {
    caption: 'เศรษฐกิจไทย 2027 & SME ปรับตัวด้วยพลัง AI',
    summary: 'ภาพรวมโอกาสใหม่ของธุรกิจ SME ไทยที่นำเครื่องมือ AI และระบบดิจิทัลมายกระดับประสิทธิภาพในปี 2027',
  },
};

const GALLERY_TERM_MAP = [
  [/\bFloating\s*Solar\b/gi, 'โซลาร์ลอยน้ำ'],
  [/\bSmart\s*Grid\b/gi, 'โครงข่ายไฟฟ้าอัจฉริยะ'],
  [/\bSmart\s*Farm\b/gi, 'สมาร์ตฟาร์ม'],
  [/\bClean\s*Energy\b/gi, 'พลังงานสะอาด'],
  [/\bClean\s*Water\b/gi, 'น้ำสะอาด'],
  [/\bGreen\s*Ammonia\b/gi, 'แอมโมเนียสีเขียว'],
  [/\bGreen\s*Grid\b/gi, 'โครงข่ายไฟฟ้าสีเขียว'],
  [/\bData\s*Center\b/gi, 'ศูนย์ข้อมูล Data Center'],
  [/\bAI\s*Agent\b/gi, 'ผู้ช่วย AI Agent'],
  [/\bNew\s*Year\b/gi, 'ปีใหม่'],
  [/\bLight\s*Show\b/gi, 'การแสดงแสงสี'],
  [/\bMeteor\s*Shower\b/gi, 'ฝนดาวตก'],
  [/\bWaste\s*To\s*Energy\b/gi, 'พลังงานจากขยะ'],
  [/\bCircular\s*Economy\b/gi, 'เศรษฐกิจหมุนเวียน'],
  [/\bThailand\b/gi, 'ไทย'],
  [/\bBangkok\b/gi, 'กรุงเทพฯ'],
  [/\bEGAT\b/gi, 'กฟผ.'],
  [/\bRail\b/gi, 'รถไฟฟ้า'],
  [/\bDrone\b/gi, 'โดรน'],
  [/\bSolar\b/gi, 'พลังงานแสงอาทิตย์'],
  [/\bElectronics\b/gi, 'อิเล็กทรอนิกส์'],
  [/\bScience\b/gi, 'วิทยาศาสตร์'],
  [/\bEconomy\b/gi, 'เศรษฐกิจ'],
  [/\bTraffic\b/gi, 'จราจร'],
  [/\bSpace\b/gi, 'อวกาศ'],
  [/\bLunar\b/gi, 'ดวงจันทร์'],
  [/\bHealth\b/gi, 'สุขภาพ'],
  [/\bRobot\b/gi, 'หุ่นยนต์'],
  [/\bChip\b/gi, 'ชิป'],
  [/\bSemiconductor\b/gi, 'เซมิคอนดักเตอร์'],
  [/\bEnergy\b/gi, 'พลังงาน'],
  [/\bGreen\b/gi, 'สีเขียว'],
  [/\bWater\b/gi, 'น้ำ'],
  [/\bTeam\b/gi, 'ทีม'],
  [/\bBoom\b/gi, 'เติบโตแรง'],
  [/\bEV\b/g, 'รถยนต์ไฟฟ้า EV'],
];

const HAS_THAI_RE = /[\u0E00-\u0E7F]/;

export function formatGalleryCaption(filename) {
  const key = String(filename || '').trim();
  if (KNOWN_GALLERY_META[key]?.caption) {
    return KNOWN_GALLERY_META[key].caption;
  }
  const withoutDate = key.replace(/^\d{4}-\d{2}-\d{2}_/, '');
  if (KNOWN_GALLERY_META[withoutDate]?.caption) {
    return KNOWN_GALLERY_META[withoutDate].caption;
  }

  let cleaned = withoutDate
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/^\d+_[HV]_/i, '')
    .replace(/^GNG-\d+_(?:Cover_)?/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [pattern, replacement] of GALLERY_TERM_MAP) {
    cleaned = cleaned.replace(pattern, replacement);
  }
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  if (!cleaned) return 'ภาพเหตุการณ์สำคัญประจำเดือน';
  if (!HAS_THAI_RE.test(cleaned)) {
    return `ภาพเหตุการณ์สำคัญ: ${cleaned}`;
  }
  return cleaned;
}

export function formatGallerySummary(filename) {
  const key = String(filename || '').trim();
  if (KNOWN_GALLERY_META[key]?.summary) {
    return KNOWN_GALLERY_META[key].summary;
  }
  const withoutDate = key.replace(/^\d{4}-\d{2}-\d{2}_/, '');
  if (KNOWN_GALLERY_META[withoutDate]?.summary) {
    return KNOWN_GALLERY_META[withoutDate].summary;
  }
  const caption = formatGalleryCaption(key);
  return `ภาพบันทึกเหตุการณ์สำคัญประจำเดือนจากแกลเลอรีอากงแชร์ — ${caption}`;
}

export function detectGalleryOrientation(filename) {
  if (/_V_/i.test(String(filename || ''))) return 'portrait';
  return 'landscape';
}

export function buildGalleryMonths(items) {
  const byMonth = new Map();
  for (const item of items) {
    const eventDate = item.eventDate || item.dateFolder || '';
    const monthKey = item.monthKey || eventDate.slice(0, 7) || 'unknown';
    if (!byMonth.has(monthKey)) {
      byMonth.set(monthKey, {
        monthKey,
        count: 0,
        latestDate: eventDate,
        datesSet: new Set(),
      });
    }
    const bucket = byMonth.get(monthKey);
    bucket.count += 1;
    if (eventDate) {
      bucket.datesSet.add(eventDate);
      if (eventDate > bucket.latestDate) {
        bucket.latestDate = eventDate;
      }
    }
  }
  return Array.from(byMonth.values())
    .sort((a, b) => b.monthKey.localeCompare(a.monthKey))
    .map(({ monthKey, count, latestDate, datesSet }) => ({
      monthKey,
      count,
      latestDate,
      dates: Array.from(datesSet).sort((a, b) => b.localeCompare(a)),
    }));
}

export async function loadGalleryDataset(
  request,
  env,
  { limit = 0, orientation = 'all', month = '', bypassCache = false } = {}
) {
  const folderId = env?.GALLERY_FOLDER_ID || DEFAULT_GALLERY_FOLDER_ID;
  const url = new URL(request.url);
  const maxItems = Number(limit) > 0 ? Math.min(100, Number(limit)) : 0;

  const filterAndFinalize = (allItems, meta) => {
    const months = buildGalleryMonths(allItems);
    let filtered = allItems;
    if (month) {
      filtered = filtered.filter((it) => (it.monthKey || it.dateFolder?.slice(0, 7)) === month);
    }
    if (orientation === 'landscape' || orientation === 'portrait') {
      const matched = filtered.filter((it) => it.orientation === orientation);
      if (matched.length > 0) {
        filtered = matched;
      }
    }
    if (maxItems > 0) {
      filtered = filtered.slice(0, maxItems);
    }
    return {
      ...meta,
      count: filtered.length,
      total: allItems.length,
      months,
      data: filtered,
    };
  };

  try {
    const rootRes = await fetch(
      `https://drive.google.com/embeddedfolderview?id=${folderId}`,
      {
        cf: bypassCache ? { cacheTtl: 0 } : { cacheTtl: 300, cacheEverything: true },
      }
    );

    if (rootRes.status === 200) {
      const rootHtml = await rootRes.text();
      const rootEntries = parseDriveEmbeddedFolder(rootHtml);
      const dateFolders = rootEntries
        .filter((e) => e.isFolder && /^\d{4}-\d{2}-\d{2}$/.test(e.name))
        .sort((a, b) => b.name.localeCompare(a.name))
        .slice(0, 24);

      const folderBatches = await Promise.all(
        dateFolders.map(async (df) => {
          try {
            const subRes = await fetch(
              `https://drive.google.com/embeddedfolderview?id=${df.id}`,
              {
                cf: bypassCache ? { cacheTtl: 0 } : { cacheTtl: 300, cacheEverything: true },
              }
            );
            if (subRes.status !== 200) return [];
            const subEntries = parseDriveEmbeddedFolder(await subRes.text());
            return subEntries
              .filter((e) => !e.isFolder && /\.(jpg|jpeg|png|webp)$/i.test(e.name))
              .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
              .map((entry) => ({
                id: entry.id,
                name: entry.name,
                caption: formatGalleryCaption(entry.name),
                summary: formatGallerySummary(entry.name),
                dateFolder: df.name,
                eventDate: df.name,
                monthKey: df.name.slice(0, 7),
                orientation: detectGalleryOrientation(entry.name),
                url: `https://lh3.googleusercontent.com/d/${entry.id}`,
                driveUrl: `https://drive.google.com/file/d/${entry.id}/view`,
              }));
          } catch {
            return [];
          }
        })
      );

      const allItems = folderBatches.flat();
      if (allItems.length > 0) {
        return filterAndFinalize(allItems, {
          success: true,
          service: 'Gongshare Monthly Events Gallery',
          folderId,
          folderUrl: `https://drive.google.com/drive/folders/${folderId}`,
          dateFolder: dateFolders[0]?.name || allItems[0].eventDate,
          dateFolderId: dateFolders[0]?.id || folderId,
          syncMode: 'live-drive-gallery',
          syncedAt: new Date().toISOString(),
        });
      }
    }
  } catch {
    // Fall back cleanly to bundled verified snapshot
  }

  const snapRes = await env.ASSETS.fetch(new URL('/data/gallery.json', url.origin));
  const snap = await snapRes.json();
  const snapItems = (snap.data || []).map((item) => ({
    ...item,
    eventDate: item.eventDate || item.dateFolder || '2027-01-01',
    monthKey: item.monthKey || (item.eventDate || item.dateFolder || '2027-01-01').slice(0, 7),
    orientation: item.orientation || detectGalleryOrientation(item.name),
    summary: item.summary || formatGallerySummary(item.name),
  }));
  return filterAndFinalize(snapItems, {
    ...snap,
    syncMode: 'snapshot-fallback',
  });
}

export function normalizeSocialFeedPost(raw, index = 0) {
  const category = CHANNEL_MAP[raw?.category]
    ? raw.category
    : 'เทคโนโลยีไทยแห่งอนาคต';
  const ch = CHANNEL_MAP[category] || CHANNEL_MAP['เทคโนโลยีไทยแห่งอนาคต'];
  const pageNo = String(raw?.page_no || index + 1).padStart(2, '0');
  const date = String(raw?.date || '2027-01-01').trim();
  const id = String(raw?.id || `FEED-${date}-${pageNo}`).trim();
  const imagesRaw = Array.isArray(raw?.images) ? raw.images.filter(Boolean) : [];
  const fallbackImg = 'https://lh3.googleusercontent.com/d/1_2H1kEgM_NqCqPfuCHg7Ec_HBYG8KPAj';
  const images = [
    String(imagesRaw[0] || fallbackImg).trim(),
    String(imagesRaw[1] || imagesRaw[0] || fallbackImg).trim(),
    String(imagesRaw[2] || imagesRaw[0] || fallbackImg).trim(),
  ];

  return {
    id,
    page_no: pageNo,
    date,
    category,
    scene_label: String(raw?.scene_label || `ฉากที่ ${pageNo} · บ้านอากงชัย`).trim(),
    starburst_text: String(raw?.starburst_text || 'ว้าว!! ล้ำสุดๆ!').trim(),
    speech_bubble: String(
      raw?.speech_bubble || '“ดูสิหลานเอ๊ย... เมืองไทยอนาคตล้ำแค่ไหน!”'
    ).trim(),
    panel2_caption: String(raw?.panel2_caption || 'มุมโซฟา 5 นาที').trim(),
    cta_label: String(raw?.cta_label || '✦ เล่าอีกครับ!').trim(),
    cta_url: String(
      raw?.cta_url || '/podcast/gongshare-podcast-ep01-thailand-ai-datacenter-hub'
    ).trim(),
    news_title: String(raw?.news_title || 'เรื่องเด่นประจำวันจากบ้านอากงแชร์').trim(),
    news_summary: String(
      raw?.news_summary || 'สรุปข่าวและเรื่องราวน่ารู้สไตล์การ์ตูน 3 ช่อง อ่านสนุก เข้าใจใน 1 นาที'
    ).trim(),
    footer_right: String(raw?.footer_right || '122 CHAPTERS').trim(),
    images,
    sourceId: ch.id,
    sourceShort: ch.shortLabel,
    sourceAccent: ch.accent,
    sourceBadge: ch.badge,
  };
}

export function buildSocialFeedCategories(posts) {
  return PODCAST_CATEGORY_ORDER.map((catName) => {
    const ch = CHANNEL_MAP[catName] || CHANNEL_MAP['อื่นๆ / ทั่วไป'];
    const count = posts.filter((p) => p.category === catName).length;
    return {
      category: catName,
      id: ch.id,
      shortLabel: ch.shortLabel,
      accent: ch.accent,
      badge: ch.badge,
      postCount: count,
    };
  });
}

export async function loadSocialFeedDataset(request, env, { bypassCache = false } = {}) {
  const folderId = env?.GALLERY_FOLDER_ID || DEFAULT_GALLERY_FOLDER_ID;
  const url = new URL(request.url);

  // Load verified bundled snapshot first so we always have seed cards ready
  let seedPosts = [];
  try {
    const snapRes = await env.ASSETS.fetch(new URL('/data/social-feed.json', url.origin));
    if (snapRes.ok) {
      const snap = await snapRes.json();
      seedPosts = Array.isArray(snap?.data) ? snap.data : [];
    }
  } catch {
    seedPosts = [];
  }

  // Try live Gallery / Podcast-Support / YYYY-MM-DD / feed_post.json discovery
  let livePosts = [];
  let syncMode = 'snapshot-fallback';

  try {
    const rootRes = await fetch(
      `https://drive.google.com/embeddedfolderview?id=${folderId}`,
      {
        cf: bypassCache ? { cacheTtl: 0 } : { cacheTtl: 180, cacheEverything: true },
      }
    );

    if (rootRes.status === 200) {
      const rootHtml = await rootRes.text();
      const rootEntries = parseDriveEmbeddedFolder(rootHtml);
      const supportFolder = rootEntries.find(
        (e) => e.isFolder && /^podcast[-_ ]?support$/i.test(e.name)
      );

      if (supportFolder) {
        const supRes = await fetch(
          `https://drive.google.com/embeddedfolderview?id=${supportFolder.id}`,
          {
            cf: bypassCache ? { cacheTtl: 0 } : { cacheTtl: 180, cacheEverything: true },
          }
        );

        if (supRes.status === 200) {
          const supHtml = await supRes.text();
          const dateFolders = parseDriveEmbeddedFolder(supHtml)
            .filter((e) => e.isFolder && /^\d{4}-\d{2}-\d{2}$/.test(e.name))
            .sort((a, b) => b.name.localeCompare(a.name))
            .slice(0, 10);

          const dailyResults = await Promise.all(
            dateFolders.map(async (df, idx) => {
              try {
                const dayRes = await fetch(
                  `https://drive.google.com/embeddedfolderview?id=${df.id}`,
                  {
                    cf: bypassCache ? { cacheTtl: 0 } : { cacheTtl: 180, cacheEverything: true },
                  }
                );
                if (dayRes.status !== 200) return null;
                const dayEntries = parseDriveEmbeddedFolder(await dayRes.text());
                const jsonFile = dayEntries.find(
                  (e) => !e.isFolder && /^feed_post\.json$/i.test(e.name)
                );
                const imgFiles = dayEntries
                  .filter((e) => !e.isFolder && /\.(jpg|jpeg|png|webp)$/i.test(e.name))
                  .sort((a, b) => a.name.localeCompare(b.name));

                if (jsonFile) {
                  const jfRes = await fetch(
                    `https://drive.google.com/uc?export=download&id=${jsonFile.id}`,
                    {
                      cf: bypassCache ? { cacheTtl: 0 } : { cacheTtl: 180, cacheEverything: true },
                    }
                  );
                  if (jfRes.ok) {
                    const parsed = await jfRes.json();
                    if (
                      (!Array.isArray(parsed.images) || parsed.images.length < 3) &&
                      imgFiles.length >= 3
                    ) {
                      parsed.images = imgFiles
                        .slice(0, 3)
                        .map((f) => `https://lh3.googleusercontent.com/d/${f.id}`);
                    }
                    return normalizeSocialFeedPost(
                      { date: df.name, ...parsed },
                      idx
                    );
                  }
                } else if (imgFiles.length >= 3) {
                  return normalizeSocialFeedPost(
                    {
                      id: `FEED-${df.name}`,
                      date: df.name,
                      images: imgFiles
                        .slice(0, 3)
                        .map((f) => `https://lh3.googleusercontent.com/d/${f.id}`),
                    },
                    idx
                  );
                }
              } catch {
                return null;
              }
              return null;
            })
          );

          livePosts = dailyResults.filter(Boolean);
          if (livePosts.length > 0) {
            syncMode = 'live-drive-feed';
          }
        }
      }
    }
  } catch {
    // Fall back cleanly to verified seed snapshot
  }

  // Merge live daily posts ahead of seed snapshot posts (deduplicated by id)
  const seenIds = new Set();
  const merged = [];
  for (const item of [...livePosts, ...seedPosts]) {
    const norm = normalizeSocialFeedPost(item, merged.length);
    if (!seenIds.has(norm.id)) {
      seenIds.add(norm.id);
      merged.push({
        ...norm,
        page_no: String(merged.length + 1).padStart(2, '0'),
      });
    }
  }

  return {
    success: true,
    service: 'Gongshare Manga Social Feed',
    folderId,
    folderUrl: `https://drive.google.com/drive/folders/${folderId}`,
    syncMode,
    syncedAt: new Date().toISOString(),
    count: merged.length,
    total: merged.length,
    categories: buildSocialFeedCategories(merged),
    data: merged,
  };
}
