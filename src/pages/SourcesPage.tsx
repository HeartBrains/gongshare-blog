import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Database, ExternalLink, Headphones, Sparkles } from 'lucide-react';
import type { BlogsDataset, PodcastsDataset } from '../types';
import { formatThaiDate, getAccentClasses } from '../lib/format';

interface SourcesPageProps {
  dataset: BlogsDataset;
  podcasts?: PodcastsDataset | null;
}

export function SourcesPage({ dataset, podcasts }: SourcesPageProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        to="/"
        className="comic-badge-ink mb-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        กลับหน้าหลักอากงแชร์
      </Link>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="comic-caption mb-2 rounded-md px-3 py-1 font-mono-label text-[11px] uppercase">
            HEADLESS CMS · GOOGLE SHEETS &amp; CAST GALLERY
          </span>
          <h1 className="headline-article text-[var(--ink-primary)]">
            คลังข้อมูล Google Sheets &amp; ตัวละครอากงแชร์
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
            สถาปัตยกรรม Cloudflare Workers + Static Assets เดียวกับ blog.asoulo.com เชื่อมตรงกับชีต{' '}
            <strong>Gongshare_Blog_Master</strong> และ <strong>Gongshare_Podcast_Master</strong>{' '}
            พร้อมโฟลเดอร์ Google Docs + Audio + Covers บน Google Drive
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://docs.google.com/spreadsheets/d/1KHEA6HLf3WC4vdy0oDhKF8ccght1OqNFi0c28JKDUjk/edit"
            target="_blank"
            rel="noopener noreferrer"
            className="comic-badge-ink inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-amber-300"
          >
            <Database className="h-3.5 w-3.5" />
            <span>เปิด Gongshare_Blog_Master</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://docs.google.com/spreadsheets/d/1olcnSS4h_MMGqKj-P_gv2_fED12EkWgfSdXrCDxpNAI/edit"
            target="_blank"
            rel="noopener noreferrer"
            className="comic-badge-ink inline-flex items-center gap-2 rounded-lg bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
          >
            <Headphones className="h-3.5 w-3.5 text-amber-600" />
            <span>เปิด Gongshare_Podcast_Master</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Sync summary bar */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="manga-panel-sm rounded-xl p-5">
          <p className="text-xs font-semibold text-[var(--ink-muted)]">ตอนที่เผยแพร่ทั้งหมด</p>
          <p className="font-display mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {dataset.totalPublished}
          </p>
          <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            ● Synced from Blog_Posts_Master
          </p>
        </div>

        <Link
          to="/podcast"
          className="manga-panel-sm block rounded-xl p-5 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]/50"
        >
          <p className="text-xs font-semibold text-[var(--ink-muted)]">Blog เสียง (Podcast)</p>
          <p className="font-display mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {podcasts?.count ?? 13}
          </p>
          <p className="mt-1 text-xs font-semibold text-[var(--accent-amber-ink)]">
            ● Synced from Podcast_Episodes →
          </p>
        </Link>

        <div className="manga-panel-sm rounded-xl p-5">
          <p className="text-xs font-semibold text-[var(--ink-muted)]">ช่องหมวดหมู่เรื่องเล่า</p>
          <p className="font-display mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {dataset.sources.length}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">รองรับ /channel/:id, /podcast และ /api/*</p>
        </div>

        <div className="manga-panel-sm rounded-xl p-5">
          <p className="text-xs font-semibold text-[var(--ink-muted)]">สถานะ Cloudflare Worker</p>
          <p className="font-display mt-1 flex items-center gap-2 text-xl font-bold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            <span>Healthy</span>
          </p>
          <p className="font-mono-label mt-1 text-[11px] text-[var(--ink-muted)]">
            Mode: {dataset.syncMode || 'live-ready'}
          </p>
        </div>
      </div>

      {/* Channels List */}
      <section className="mb-12">
        <h2 className="font-display mb-4 text-xl font-bold text-[var(--ink-primary)]">
          ช่องเรื่องเล่าทั้ง 6 หมวด (Channels)
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {dataset.sources.map((src) => {
            const accent = getAccentClasses(src.accent);
            return (
              <Link
                key={src.id}
                to={`/channel/${src.id}`}
                className="manga-panel-sm flex flex-col justify-between rounded-xl p-5 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-md border border-[var(--panel-border)] px-2.5 py-0.5 text-xs font-bold ${accent.pillBg}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                      {src.badge} · {src.shortLabel}
                    </span>
                    <span className="font-mono-label text-xs font-bold text-[var(--ink-primary)]">
                      {src.postCount} ตอน
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                    {src.labelTh}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {src.description}
                  </p>
                </div>
                <p className="mt-3 text-[11px] font-medium text-[var(--ink-muted)]">
                  อัปเดตล่าสุด: {formatThaiDate(src.latestDate)}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3D Character Manga Artbook Gallery */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-600" />
          <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
            แกลเลอรีฉากและตัวละคร 3D (Gongshare Artbook)
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { src: '/brand/gongshare-cast-lineup.webp', caption: 'Cast Lineup: อากงชัย, น้องภีม, น้องมิวนิค' },
            { src: '/brand/gongshare-hero-bangkok.webp', caption: 'โฮโลแกรมอนาคตวัดอรุณและเมืองไทย' },
            { src: '/brand/gongshare-hero-sofa.webp', caption: 'มุมโซฟาอ่านเรื่องราวโลกกับหลานๆ' },
            { src: '/brand/gongshare-scene-train.webp', caption: 'รถไฟความเร็วสูงและพลังงานสะอาด' },
            { src: '/brand/gongshare-scene-kitchen.webp', caption: 'วิทยาศาสตร์สนุกในห้องครัวบ้านอากง' },
            { src: '/brand/gongshare-scene-stargazing.webp', caption: 'ดูดาวบนดาดฟ้า ชวนฝันถึงอนาคต' },
          ].map((item, idx) => (
            <figure key={item.src} className="manga-panel-sm overflow-hidden rounded-xl">
              <div className="relative border-b-2 border-[var(--panel-border)]">
                <img
                  src={item.src}
                  alt={item.caption}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
                <span className="font-mono-label absolute top-2 left-2 rounded border border-stone-950 bg-amber-300 px-1.5 py-0.5 text-[10px] font-bold text-stone-950">
                  PLATE 0{idx + 1}
                </span>
              </div>
              <figcaption className="px-4 py-2.5 text-xs font-bold text-[var(--ink-primary)]">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
