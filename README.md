# อากงแชร์ (Gongshare) — `gongshare.asoulo.com`

แพลตฟอร์มบทความเล่าเรื่องภาษาไทย (Storytelling & Knowledge Hub) โดย **อากงชัย (70 ปี)** กับหลานชายวัย 5 ขวบ **น้องภีม** และ **น้องมิวนิค** ใช้สถาปัตยกรรม Serverless Multi-Channel แบบเดียวกับ `blog.asoulo.com`

## Tech Stack
- **Frontend:** React 18 + Vite + Tailwind CSS v4 + React Router v7
- **Edge Functions (Cloudflare Pages Functions):**
  - `GET /api/blogs` — Live Google Sheets CSV (`Gongshare_Blog_Master`) + SWR Cache + Token-guarded `?nocache=true` + Verified Snapshot Fallback
  - `GET /api/docs/:docId` — Live Google Docs HTML Export + Verified Snapshot Fallback
  - `GET /api/health` — Engine Health Check
  - `GET /api/rss.xml` — RSS 2.0 Feed
  - `functions/_middleware.js` — `HTMLRewriter` Dynamic Open Graph / SEO Meta Injector
- **Content & Assets:** Synced from Google Drive `Gongshare/` (`122` published articles, `123` 16:9 covers, and 3D Clay-Vinyl Character assets)

## Local Development
```bash
pnpm install
pnpm dev
```

## Production Build & Cloudflare Pages Deploy
- **Build command:** `pnpm run build`
- **Build output directory:** `dist`
- **Node version:** `22`
- **Custom domain:** `gongshare.asoulo.com`
- **Optional Environment Variables:**
  - `SHEET_ID`: `1KHEA6HLf3WC4vdy0oDhKF8ccght1OqNFi0c28JKDUjk`
  - `SHEET_NAME`: `Blog_Posts_Master`
  - `SITE_URL`: `https://gongshare.asoulo.com`
  - `CACHE_PURGE_TOKEN`: Secret token to unlock `?nocache=true&token=...`
