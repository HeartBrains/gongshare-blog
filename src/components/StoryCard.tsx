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
  const epNum = post.Post_ID.replace(/^GNG-/, 'CH.');

  return (
    <article
      className="story-card group flex flex-col overflow-hidden rounded-xl"
      style={{ viewTransitionName: `story-${post.Post_ID.toLowerCase()}` }}
    >
      {/* 16:9 Manga Panel Cover with crisp bottom ink gutter line */}
      <div className="relative aspect-video w-full overflow-hidden border-b-2 border-[var(--panel-border)] bg-[var(--bg-surface-soft)]">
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

        {/* Top-left Comic Issue Corner Stamp (30% Comic energy) */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span className="font-mono-label inline-flex items-center rounded border-2 border-stone-950 bg-amber-300 px-2 py-0.5 text-[11px] font-bold tracking-tight text-stone-950 shadow-[2px_2px_0_#181411]">
            {epNum}
          </span>
          {post.Featured && (
            <span className="inline-flex items-center rounded border-2 border-stone-950 bg-rose-500 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-[2px_2px_0_#181411]">
              ★ PICK!
            </span>
          )}
        </div>

        {/* Bottom-right YouTube Comic Tag */}
        {post.YouTube_Source_URL && (
          <div className="absolute right-2.5 bottom-2.5">
            <span className="inline-flex items-center gap-1 rounded border-2 border-stone-950 bg-white/95 px-2 py-0.5 text-[10px] font-bold text-stone-950 shadow-[2px_2px_0_#181411]">
              <Youtube className="h-3 w-3 text-rose-600" aria-hidden="true" />
              <span>STORY</span>
            </span>
          </div>
        )}
      </div>

      {/* Editorial Body on Clean Warm Paper */}
      <div className="flex flex-1 flex-col p-5">
        {/* Category Caption Pill */}
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <Link
            to={`/channel/${post.Source_ID}`}
            className={`inline-flex items-center gap-1.5 rounded-md border-2 border-[var(--panel-border)] px-2.5 py-0.5 text-xs font-bold shadow-[2px_2px_0_var(--ink-shadow-color)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 ${accent.pillBg}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
            <span>{post.Source_Short}</span>
          </Link>
          <span className="font-mono-label text-[11px] font-semibold text-[var(--ink-muted)]">
            {post.Post_ID}
          </span>
        </div>

        {/* Thai Serif Headline */}
        <h3 className="font-display mb-2.5 line-clamp-2 text-[1.15rem] leading-[1.48] font-bold text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-amber-ink)]">
          <Link to={articleHref} className="card-link">
            {post.Title_TH}
          </Link>
        </h3>

        {/* Readable Thai Excerpt */}
        <p className="mb-4 line-clamp-3 flex-1 text-[0.94rem] leading-[1.74] text-[var(--ink-secondary)]">
          {post.Excerpt}
        </p>

        {/* Footer: Ink-Framed Cast Avatars + Date + Read CTA */}
        <footer className="mt-auto flex items-center justify-between gap-2 border-t-2 border-dashed border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2.5">
            <div className="flex -space-x-2" aria-label="ตัวละครร่วมเล่าเรื่อง: อากงชัย น้องภีม น้องมิวนิค">
              <img
                src="/brand/avatar-ahgong.webp"
                alt="อากงชัย"
                width={26}
                height={26}
                loading="lazy"
                className="h-6.5 w-6.5 rounded-full border-2 border-[var(--panel-border)] object-cover"
              />
              <img
                src="/brand/avatar-pheem.webp"
                alt="น้องภีม"
                width={26}
                height={26}
                loading="lazy"
                className="h-6.5 w-6.5 rounded-full border-2 border-[var(--panel-border)] object-cover"
              />
              <img
                src="/brand/avatar-munich.webp"
                alt="น้องมิวนิค"
                width={26}
                height={26}
                loading="lazy"
                className="h-6.5 w-6.5 rounded-full border-2 border-[var(--panel-border)] object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium">
              <span>{formatThaiDate(post.Published_Date)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {post.Read_Time}
              </span>
            </div>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1 font-bold text-[var(--ink-primary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--accent-amber-ink)]"
            aria-hidden="true"
          >
            <span>เปิดอ่าน</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </footer>
      </div>
    </article>
  );
}
