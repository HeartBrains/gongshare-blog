import { Link } from 'react-router-dom';
import { Clock, Youtube, ArrowRight } from 'lucide-react';
import type { GongsharePost } from '../types';
import { formatThaiDate, getAccentClasses, getCoverImageUrl } from '../lib/format';

interface StoryCardProps {
  post: GongsharePost;
  priority?: boolean;
}

export function StoryCard({ post, priority = false }: StoryCardProps) {
  const accent = getAccentClasses(post.Source_Accent);
  const articleHref = `/blog/${post.Source_ID}/${post.Slug}`;

  return (
    <article
      className="story-card group flex flex-col overflow-hidden rounded-2xl"
      style={{ viewTransitionName: `story-${post.Post_ID.toLowerCase()}` }}
    >
      {/* 16:9 Cover Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-surface-soft)]">
        <img
          src={getCoverImageUrl(post.Cover_Image_Url, 800)}
          alt={post.Title_TH}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallback) {
              img.dataset.fallback = '1';
              img.src = '/brand/gongshare-hero-bangkok.webp';
            }
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {/* Subtle bottom vignette only for badge legibility */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
          <span className="font-mono-label inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
            {post.Post_ID}
          </span>
          {post.YouTube_Source_URL && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
              <Youtube className="h-3 w-3 text-rose-400" aria-hidden="true" />
              <span>YouTube Story</span>
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Category Pill + Featured badge */}
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <Link
            to={`/channel/${post.Source_ID}`}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-opacity hover:opacity-85 ${accent.pillBg}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
            <span>{post.Source_Short}</span>
          </Link>

          {post.Featured && (
            <span className="inline-flex items-center rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-amber-ink)]">
              ★ อากงแนะนำ
            </span>
          )}
        </div>

        {/* Thai Serif Headline (stretched link covers whole card per Modern Web Guidance) */}
        <h3 className="font-display mb-2.5 line-clamp-2 text-[1.15rem] leading-[1.48] font-bold text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-amber-ink)]">
          <Link to={articleHref} className="card-link">
            {post.Title_TH}
          </Link>
        </h3>

        {/* Readable Thai Excerpt */}
        <p className="mb-4 line-clamp-3 flex-1 text-[0.94rem] leading-[1.72] text-[var(--ink-secondary)]">
          {post.Excerpt}
        </p>

        {/* Footer: Overlapping 3D Cast Avatars + Date/Read Time + Read CTA */}
        <footer className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2.5">
            <div className="flex -space-x-2" aria-label="ตัวละครร่วมเล่าเรื่อง: อากงชัย น้องภีม น้องมิวนิค">
              <img
                src="/brand/avatar-ahgong.webp"
                alt="อากงชัย"
                width={26}
                height={26}
                loading="lazy"
                className="h-6.5 w-6.5 rounded-full border-2 border-[var(--bg-surface)] object-cover"
              />
              <img
                src="/brand/avatar-pheem.webp"
                alt="น้องภีม"
                width={26}
                height={26}
                loading="lazy"
                className="h-6.5 w-6.5 rounded-full border-2 border-[var(--bg-surface)] object-cover"
              />
              <img
                src="/brand/avatar-munich.webp"
                alt="น้องมิวนิค"
                width={26}
                height={26}
                loading="lazy"
                className="h-6.5 w-6.5 rounded-full border-2 border-[var(--bg-surface)] object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{formatThaiDate(post.Published_Date)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {post.Read_Time}
              </span>
            </div>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--ink-primary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--accent-amber-ink)]"
            aria-hidden="true"
          >
            <span>อ่านต่อ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </footer>
      </div>
    </article>
  );
}
