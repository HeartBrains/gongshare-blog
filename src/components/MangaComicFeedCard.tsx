import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, Headphones, Share2 } from 'lucide-react';
import type { ChannelAccent, SocialFeedPost } from '../types';
import { formatThaiDate, getAccentClasses, getCoverImageUrl } from '../lib/format';

interface MangaComicFeedCardProps {
  post: SocialFeedPost;
  priority?: boolean;
  showStoryMeta?: boolean;
  highlighted?: boolean;
  onSelectCategory?: (category: string) => void;
}

const CATEGORY_ACCENT_FALLBACK: Record<string, { short: string; accent: ChannelAccent }> = {
  'เทคโนโลยีไทยแห่งอนาคต': { short: 'อนาคตไทย', accent: 'cobalt' },
  'เรื่องเล่าโลกและเมกะเทรนด์': { short: 'เรื่องเล่าโลก', accent: 'amber' },
  'วิทยาศาสตร์และสิ่งประดิษฐ์ใกล้ตัว': { short: 'วิทย์ใกล้ตัว', accent: 'sky' },
  'พลังงานสะอาดและเมืองอัจฉริยะ': { short: 'พลังงานสะอาด', accent: 'emerald' },
  'ภูมิปัญญาและบทเรียนชีวิตสู่อนาคต': { short: 'ข้อคิดอากง', accent: 'rose' },
  'อื่นๆ / ทั่วไป': { short: 'เรื่องชวนยิ้ม', accent: 'coral' },
};

export function MangaComicFeedCard({
  post,
  priority = false,
  showStoryMeta = true,
  highlighted = false,
  onSelectCategory,
}: MangaComicFeedCardProps) {
  const [copied, setCopied] = useState(false);

  const fallbackMeta = CATEGORY_ACCENT_FALLBACK[post.category] || {
    short: post.category,
    accent: 'amber' as ChannelAccent,
  };
  const accent = getAccentClasses(post.sourceAccent || fallbackMeta.accent);
  const shortCategory = post.sourceShort || fallbackMeta.short;
  const isPodcastLink = post.cta_url.startsWith('/podcast');

  const img0 = post.images[0] || '/brand/gongshare-hero-bangkok.webp';
  const img1 = post.images[1] || img0;
  const img2 = post.images[2] || img0;

  const handleCopyShare = async () => {
    const shareHref =
      typeof window !== 'undefined'
        ? `${window.location.origin}/feed#${encodeURIComponent(post.id)}`
        : `/feed#${encodeURIComponent(post.id)}`;
    try {
      await navigator.clipboard.writeText(shareHref);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard fallback failure
    }
  };

  return (
    <article
      id={post.id}
      aria-label={`${post.scene_label} — ${post.news_title}`}
      className={`flex flex-col scroll-mt-24 transition-transform ${
        highlighted ? 'ring-4 ring-amber-400 rounded-2xl' : ''
      }`}
    >
      {/* Authentic 70% Manga × 30% Comic 3-Panel Page Sheet (Matches REF_JOB-002) */}
      <div className="relative rounded-2xl border-[3px] border-[#111111] bg-white p-3.5 text-[#111111] shadow-[6px_6px_0px_#111111] sm:p-5">
        {/* 1. Card Header Bar */}
        <header className="mb-3.5 flex items-start justify-between gap-3 border-b-[2.5px] border-[#111111] pb-2.5 sm:mb-4 sm:items-center">
          <div className="min-w-0">
            <p className="font-mono-label text-[11.5px] leading-snug font-extrabold tracking-wide text-[#2B2B2B] sm:text-[13.5px]">
              <span>หน้า {post.page_no} // </span>
              <span className="font-bold whitespace-nowrap">อากงแชร์</span>
              <span> MANGA EDITION</span>
            </p>
          </div>

          <div className="shrink-0 text-right leading-tight">
            <p className="font-mono-label text-[10.5px] font-extrabold tracking-wider text-[#111111] sm:text-xs">
              READ LEFT ▸ RIGHT
            </p>
            <p className="font-mono-label text-[10px] font-semibold text-[#57534E]">
              {formatThaiDate(post.date, true)}
            </p>
          </div>
        </header>

        {/* 2. Panel 1: Top Full-Width 16:9 Hero + HTML/CSS/SVG Comic Overlays */}
        <div className="relative mb-2.5 sm:mb-3.5">
          {/* Top-Right Jagged SVG Comic Starburst (Overlaps top-right frame above character heads) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-3.5 -right-1 z-20 sm:-top-4 sm:-right-1.5"
            style={{ filter: 'drop-shadow(3px 3px 0px #111111)' }}
          >
            <div className="relative flex items-center justify-center px-5 py-2.5 sm:px-7 sm:py-3">
              <svg
                viewBox="0 0 220 84"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible"
              >
                <polygon
                  points="110,3 132,14 162,5 170,20 206,15 194,35 217,46 193,57 204,74 168,69 156,81 130,71 108,81 86,70 56,80 48,66 12,72 25,54 3,43 27,32 14,15 51,21 63,6 89,15"
                  fill="#FFE033"
                  stroke="#111111"
                  strokeWidth="4.5"
                  strokeLinejoin="miter"
                />
              </svg>
              <span className="relative z-10 whitespace-nowrap text-[11px] font-black tracking-tight text-[#111111] sm:text-sm">
                {post.starburst_text}
              </span>
            </div>
          </div>

          <div className="group/hero relative aspect-video w-full overflow-hidden border-[3px] border-[#111111] bg-stone-900">
            <Link
              to={post.cta_url}
              aria-label={`เปิดฟังหรืออ่านเรื่อง ${post.news_title}`}
              className="block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-amber-400"
            >
              <img
                src={getCoverImageUrl(img0, 960)}
                alt={`${post.scene_label} — ${post.news_title}`}
                width={960}
                height={540}
                fetchPriority={priority ? 'high' : undefined}
                loading={priority ? undefined : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallback) {
                    img.dataset.fallback = '1';
                    img.src = '/brand/gongshare-hero-bangkok.webp';
                  }
                }}
                className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover/hero:scale-[1.03]"
              />
            </Link>

            {/* Top-Left Yellow Scene Label */}
            <div className="pointer-events-none absolute top-2 left-2 z-10 max-w-[58%] border-[2.5px] border-[#111111] bg-[#FFD426] px-2.5 py-0.5 shadow-[3px_3px_0px_#111111] sm:top-3 sm:left-3 sm:px-3.5 sm:py-1">
              <span className="block truncate text-[10.5px] font-black text-[#111111] sm:text-[13px]">
                {post.scene_label}
              </span>
            </div>

            {/* Bottom-Left Rounded Pill Speech Bubble with Crisp Upward Pointer */}
            <div className="pointer-events-none absolute bottom-2 left-2 z-10 max-w-[82%] sm:bottom-3 sm:left-3 sm:max-w-[75%]">
              <div className="relative">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 22 15"
                  className="absolute -top-[11px] left-5 z-10 h-3 w-5 overflow-visible sm:-top-[13px] sm:left-7 sm:h-3.5"
                >
                  <path
                    d="M 3 14 L 8 1 L 17 14 Z"
                    fill="#FFFFFF"
                    stroke="#111111"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  <path d="M 4.5 14 L 15.5 14" stroke="#FFFFFF" strokeWidth="4" />
                </svg>

                <div className="rounded-[22px] border-[2.5px] border-[#111111] bg-white px-3 py-1.5 shadow-[3px_3px_0px_#111111] sm:rounded-[28px] sm:border-[3px] sm:px-4 sm:py-2.5 sm:shadow-[4px_4px_0px_#111111]">
                  <p className="line-clamp-2 text-[11px] leading-[1.38] font-black text-[#111111] sm:text-[13.5px] sm:leading-[1.42]">
                    {post.speech_bubble}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Bottom 2-Column 4:3 Panels (Panel 2 Story + Panel 3 Closing CTA) */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
          {/* Panel 2 (Bottom-Left, 4:3) */}
          <div className="relative aspect-[4/3] w-full overflow-hidden border-[3px] border-[#111111] bg-stone-900">
            <img
              src={getCoverImageUrl(img1, 640)}
              alt={`${post.panel2_caption} — ${post.news_title}`}
              width={640}
              height={480}
              loading={priority ? undefined : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = '1';
                  img.src = '/brand/gongshare-hero-sofa.webp';
                }
              }}
              className="block h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute bottom-1.5 left-1.5 max-w-[88%] border-[2.5px] border-[#111111] bg-white px-2 py-0.5 shadow-[2px_2px_0px_#111111] sm:bottom-2.5 sm:left-2.5 sm:px-3 sm:py-1">
              <span className="block truncate text-[10px] font-black text-[#111111] sm:text-xs">
                {post.panel2_caption}
              </span>
            </div>
          </div>

          {/* Panel 3 (Bottom-Right, 4:3) with Interactive Pill CTA */}
          <div className="group/p3 relative aspect-[4/3] w-full overflow-hidden border-[3px] border-[#111111] bg-stone-900">
            <Link
              to={post.cta_url}
              tabIndex={-1}
              aria-hidden="true"
              className="block h-full w-full"
            >
              <img
                src={getCoverImageUrl(img2, 640)}
                alt={`อ่านหรือฟังต่อ: ${post.news_title}`}
                width={640}
                height={480}
                loading={priority ? undefined : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallback) {
                    img.dataset.fallback = '1';
                    img.src = '/brand/gongshare-cast-lineup.webp';
                  }
                }}
                className="block h-full w-full object-cover transition-transform duration-500 group-hover/p3:scale-[1.03]"
              />
            </Link>

            <Link
              to={post.cta_url}
              aria-label={`${post.cta_label} — ${post.news_title}`}
              className="absolute right-1.5 bottom-1.5 z-10 inline-flex min-h-[32px] max-w-[92%] items-center justify-center rounded-full border-[2.5px] border-[#111111] bg-[#FFF5F8] px-2.5 py-1 text-[10.5px] font-black text-[#111111] shadow-[2px_2px_0px_#111111] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFD426] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:right-2.5 sm:bottom-2.5 sm:min-h-[36px] sm:px-3.5 sm:py-1.5 sm:text-xs"
            >
              <span className="truncate">{post.cta_label}</span>
            </Link>
          </div>
        </div>

        {/* 4. Card Footer Colophon Bar */}
        <footer className="mt-3.5 flex items-center justify-between gap-2 border-t-[2.5px] border-[#111111] pt-2.5 sm:mt-4 sm:pt-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 border-2 border-[#111111] bg-[#FFB800]"
            />
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 border-2 border-[#111111] bg-[#00AEEF]"
            />
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 border-2 border-[#111111] bg-[#FF2A5F]"
            />
            <span className="ml-1 truncate font-mono-label text-[10.5px] font-bold tracking-wider text-[#4A4A4A] sm:text-xs">
              70% MANGA × 30% COMIC
            </span>
          </div>

          <span className="shrink-0 font-mono-label text-xs font-black tracking-wide text-[#111111] sm:text-sm">
            {post.footer_right}
          </span>
        </footer>
      </div>

      {/* 5. Companion Editorial Caption & Usability Action Bar */}
      {showStoryMeta && (
        <div className="relative mt-3 flex flex-1 flex-col rounded-xl border-2 border-[var(--panel-border)] bg-[var(--bg-surface)] p-3.5 shadow-[3px_3px_0_var(--ink-shadow-color)] sm:p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {onSelectCategory ? (
                <button
                  type="button"
                  onClick={() => onSelectCategory(post.category)}
                  className={`inline-flex min-h-[28px] cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--panel-border)] px-2.5 py-0.5 text-xs font-bold transition-transform hover:-translate-y-0.5 ${accent.pillBg}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
                  <span>{shortCategory}</span>
                </button>
              ) : (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--panel-border)] px-2.5 py-0.5 text-xs font-bold ${accent.pillBg}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
                  <span>{shortCategory}</span>
                </span>
              )}
              <span className="font-mono-label text-[11px] font-semibold text-[var(--ink-muted)]">
                {formatThaiDate(post.date)}
              </span>
            </div>

            <span className="font-mono-label text-[10.5px] font-bold text-[var(--ink-muted)]">
              #{post.id}
            </span>
          </div>

          <h3 className="font-display text-base leading-snug font-bold text-[var(--ink-primary)] sm:text-lg">
            <Link
              to={post.cta_url}
              className="transition-colors hover:text-[var(--accent-amber-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
            >
              {post.news_title}
            </Link>
          </h3>

          <p className="mt-1.5 flex-1 text-xs leading-[1.72] text-[var(--ink-secondary)] sm:text-sm">
            {post.news_summary}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-start gap-2.5 border-t border-dashed border-[var(--border-subtle)] pt-3">
            <Link
              to={post.cta_url}
              className="comic-badge-ink inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-black text-stone-950 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
            >
              {isPodcastLink ? (
                <>
                  <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>ฟังพอดแคสต์ตอนนี้ ▸</span>
                </>
              ) : (
                <>
                  <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>อ่านบทความเต็ม ▸</span>
                </>
              )}
            </Link>

            <button
              type="button"
              onClick={handleCopyShare}
              aria-label={`คัดลอกลิงก์แชร์การ์ด ${post.news_title}`}
              className="comic-badge-ink inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--bg-surface-soft)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--accent-amber-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>คัดลอกลิงก์แล้ว</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>แชร์การ์ดนี้</span>
                </>
              )}
            </button>
          </div>

          <span className="sr-only" role="status" aria-live="polite">
            {copied ? `คัดลอกลิงก์แชร์การ์ด ${post.news_title} เรียบร้อยแล้ว` : ''}
          </span>
        </div>
      )}
    </article>
  );
}
