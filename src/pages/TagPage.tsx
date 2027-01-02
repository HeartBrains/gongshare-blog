import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Hash, HeartPulse } from 'lucide-react';
import type { BlogsDataset } from '../types';
import { StoryCard } from '../components/StoryCard';

interface TagPageProps {
  dataset: BlogsDataset;
}

export function TagPage({ dataset }: TagPageProps) {
  const { tag } = useParams();
  const decodedTag = decodeURIComponent(tag || '');
  const isHealthSection = decodedTag === 'สุขภาพดี';

  const posts = dataset.data.filter((p) =>
    p.Tags.some((t) => t.toLowerCase() === decodedTag.toLowerCase())
  );

  return (
    <main>
      <section className="gongshare-hero-backdrop border-b-2 border-[var(--panel-border)]">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-10">
          <div className="lg:col-span-7">
            <Link
              to="/"
              className="comic-badge-ink mb-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              กลับหน้าหลักอากงแชร์
            </Link>

            <div className="mb-3 flex flex-wrap items-center gap-2">
              {isHealthSection ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-[var(--panel-border)] bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-950 shadow-[2px_2px_0_var(--ink-shadow-color)] dark:bg-emerald-950/70 dark:text-emerald-200">
                  <HeartPulse className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>สุขภาพดี · ดูแลกายใจสไตล์อากงแชร์</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-[var(--panel-border)] bg-[var(--accent-amber-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-amber-ink)] shadow-[2px_2px_0_var(--ink-shadow-color)]">
                  <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>หมวดแท็กเรื่องเล่า</span>
                </span>
              )}
              <span className="font-mono-label rounded-md border-2 border-[var(--panel-border)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-bold text-[var(--ink-primary)]">
                {posts.length} บทความ
              </span>
            </div>

            <h1 className="headline-hero text-[var(--ink-primary)]">
              {isHealthSection ? (
                <>
                  เคล็ดลับ <span className="comic-marker-highlight">สุขภาพดี</span> ฉบับอากงแชร์
                </>
              ) : (
                `#${decodedTag}`
              )}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-[1.82] text-[var(--ink-secondary)]">
              {isHealthSection
                ? 'รวมเรื่องเล่าดูแลสุขภาพ การนอน การกิน การขยับร่างกาย และวิธีดูแลใจให้สดใสแบบเข้าใจง่าย จากอากงชัยและหลานๆ'
                : `รวมเรื่องเล่าทั้งหมด ${posts.length} บทความที่ติดแท็ก #${decodedTag} อ่านเพลินเข้าใจง่ายพร้อมข้อคิดอบอุ่น`}
            </p>
          </div>

          <div className="flex items-center justify-center lg:col-span-5 lg:justify-end">
            <img
              src={isHealthSection ? '/brand/headers/header-health.webp' : '/brand/headers/header-family-stories.webp'}
              alt={
                isHealthSection
                  ? 'ภาพการ์ตูนลายเส้นสุขภาพดีอากงชัยออกกำลังกายกับน้องภีมและน้องมิวนิค'
                  : `ภาพการ์ตูนลายเส้นแท็ก ${decodedTag}`
              }
              width={777}
              height={699}
              fetchPriority="high"
              decoding="async"
              className="manga-header-art max-h-[250px] w-auto max-w-full object-contain sm:max-h-[290px]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {posts.length === 0 ? (
          <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--ink-muted)]">
            ไม่พบบทความที่ติดแท็ก #{decodedTag}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <StoryCard key={post.Post_ID} post={post} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

