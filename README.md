# อากงแชร์ (Gongshare) — `gongshare.asoulo.com`

แพลตฟอร์มบทความเล่าเรื่องภาษาไทย (Storytelling & Knowledge Hub) โดย **อากงชัย (70 ปี)** กับหลานชายวัย 5 ขวบ **น้องภีม** และ **น้องมิวนิค** ใช้สถาปัตยกรรม **Cloudflare Workers + Static Assets** แบบเดียวกับ `blog.asoulo.com`

## Tech Stack (Same Stack as `blog.asoulo.com`)
- **Frontend:** React 18 + Vite + Tailwind CSS v4 + React Router v7 (เสิร์ฟผ่าน Cloudflare Workers Static Assets)
- **Cloudflare Worker (`worker/index.js` + `worker/sources.js` + `wrangler.jsonc`):**
  - `GET /api/blogs` — Live Google Sheets CSV (`Gongshare_Blog_Master`) + SWR Cache + Token-guarded `?nocache=true` + Verified Snapshot Fallback
  - `GET /api/docs/:docId` — Live Google Docs HTML Export + Verified Snapshot Fallback
  - `GET /api/health` — Engine Health Check
  - `GET /api/rss.xml` — RSS 2.0 Feed
  - `HTMLRewriter` Dynamic SEO / Open Graph Injector สำหรับ `/blog/:sourceId/:slug` และ `/channel/:sourceId`
  - เปิด `observability.enabled` และ `observability.traces.enabled` พร้อม Custom Domain `gongshare.asoulo.com`

## Local Development & Verification
```bash
pnpm install
pnpm run build
pnpm run cf:dev
```

## Deploy to Cloudflare Workers
```bash
pnpm run deploy
```
หรือเชื่อม Git ใน Cloudflare Dashboard → **Workers & Pages → Create → Workers → Import a repository** (`HeartBrains/gongshare-blog`, Build command: `pnpm run build`, Deploy command: `npx wrangler deploy`).
