import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Database, ExternalLink, Sparkles } from 'lucide-react';
import type { BlogsDataset } from '../types';
import { formatThaiDate, getAccentClasses } from '../lib/format';

interface SourcesPageProps {
  dataset: BlogsDataset;
}

export function SourcesPage({ dataset }: SourcesPageProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        กลับหน้าหลักอากงแชร์
      </Link>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-label mb-1 text-xs font-semibold text-[var(--accent-amber-ink)] uppercase">
            // HEADLESS CMS · GOOGLE SHEETS &amp; CHARACTERS REGISTRY
          </p>
          <h1 className="headline-article text-[var(--ink-primary)]">
            คลังข้อมูล Google Sheets &amp; ตัวละครอากงแชร์
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
            สถาปัตยกรรม Serverless Multi-Channel เดียวกับ blog.asoulo.com เชื่อมตรงกับชีต{' '}
            <strong>Gongshare_Blog_Master</strong> และโฟลเดอร์ Google Docs + Gallery บน Google Drive
          </p>
        </div>

        <a
          href="https://docs.google.com/spreadsheets/d/1KHEA6HLf3WC4vdy0oDhKF8ccght1OqNFi0c28JKDUjk/edit"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:border-amber-500"
        >
          <Database className="h-3.5 w-3.5 text-amber-600" />
          <span>เปิด Gongshare_Blog_Master</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* Sync summary bar */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">บทความเผยแพร่ทั้งหมด</p>
          <p className="font-display mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {dataset.totalPublished}
          </p>
          <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
            ● Synced from Blog_Posts_Master
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">ช่องหมวดหมู่เรื่องเล่า</p>
          <p className="font-display mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {dataset.sources.length}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">รองรับ /channel/:id และ /api/blogs</p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">สถานะระบบ Edge API</p>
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
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-amber-500/60"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${accent.pillBg}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                      {src.badge} · {src.shortLabel}
                    </span>
                    <span className="font-mono-label text-xs font-semibold text-[var(--ink-primary)]">
                      {src.postCount} เรื่อง
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                    {src.labelTh}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {src.description}
                  </p>
                </div>
                <p className="mt-3 text-[11px] text-[var(--ink-muted)]">
                  อัปเดตล่าสุด: {formatThaiDate(src.latestDate)}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3D Character World Gallery */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-600" />
          <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
            ภาพอ้างอิงโลกตัวละคร 3D (Gongshare Cast &amp; Scenes)
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { src: '/brand/gongshare-cast-lineup.webp', caption: 'Cast Lineup: อากงชัย, น้องภีม, น้องมิวนิค' },
            { src: '/brand/gongshare-hero-bangkok.webp', caption: 'โฮโลแกรมอนาคตวัดอรุณและเมืองไทย' },
            { src: '/brand/gongshare-hero-sofa.webp', caption: 'มุมโซฟาอ่านเรื่องราวโลกกับหลานๆ' },
            { src: '/brand/gongshare-scene-train.webp', caption: 'รถไฟความเร็วสูงและพลังงานสะอาด' },
            { src: '/brand/gongshare-scene-kitchen.webp', caption: 'วิทยาศาสตร์สนุกในห้องครัวบ้านอากง' },
            { src: '/brand/gongshare-scene-stargazing.webp', caption: 'ดูดาวบนดาดฟ้า ชวนฝันถึงอนาคต' },
          ].map((item) => (
            <figure
              key={item.src}
              className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            >
              <img
                src={item.src}
                alt={item.caption}
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
              <figcaption className="px-4 py-2.5 text-xs font-medium text-[var(--ink-secondary)]">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
