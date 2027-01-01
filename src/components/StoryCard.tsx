import { Link } from 'react-router-dom';
import { Clock, Youtube } from 'lucide-react';
import type { GongsharePost } from '../types';
import { formatThaiDate, getAccentClasses, getCoverImageUrl } from '../lib/format';

interface StoryCardProps {
  post: GongsharePost;
  priority?: boolean;
}

export function StoryCard({ post, priority = false }: StoryCardProps) {
  const accent = getAccentClasses(post.Source_Accent);
  const articleHref = `/blog/${post.Source_ID}/${post.Slug}`;
  const epNum = post.Post_ID.replace(/^GNG-/, 'ตอน ');

  return (
    <article
      className="story-card group flex flex-col overflow-hidden"
      style={{ viewTransitionName: `story-${post.Post_ID.toLowerCase()}` }}
    >
      {/* 16:9 Manga Koma Panel Cover with sharp ink gutter */}
      <div className="relative aspect-video w-full overflow-hidden border-b-[2.5px] border-[var(--panel-border)] bg-[var(--bg-surface-soft)]">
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

        {/* Subtle Manga Radial Speedlines on Hover */}
        <div
          aria-hidden="true"
          className="manga-speedlines pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Top-left Slanted Manga Chapter Slash Stamp */}
        <div className="absolute top-2.5 left-3 flex items-center gap-2">
          <span className="manga-slash-badge bg-amber-300 px-2.5 py-0.5 font-mono-label text-[11px] font-black text-stone-950">
            <span>{epNum}</span>
          </span>
          {post.Featured && (
            <span className="manga-slash-badge bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white">
              <span>★ แนะนำ!</span>
            </span>
          )}
        </div>

        {/* Bottom-right Comic TV/YouTube Stamp */}
        {post.YouTube_Source_URL && (
          <div className="absolute right-2.5 bottom-2.5">
            <span className="inline-flex items-center gap-1 border-2 border-stone-950 bg-white px-2 py-0.5 text-[10px] font-extrabold text-stone-950 shadow-[2px_2px_0_#15120f]">
              <Youtube className="h-3 w-3 text-rose-600" aria-hidden="true" />
              <span>YOUTUBE</span>
            </span>
          </div>
        )}
      </div>

      {/* Koma Narrative Body with subtle corner screentone */}
      <div className=" relative flex flex-1 flex-col p-5">
        <div
          aria-hidden="true"
          className="manga-halftone-fade pointer-events-none absolute top-0 right-0 h-16 w-24 rotate-90 opacity-45"
        />

        {/* Category Caption Pill */}
        <div className="relative z-1 mb-2.5 flex flex-wrap items-center gap-2">
          <Link
            to={`/channel/${post.Source_ID}`}
            className={`inline-flex items-center gap-1.5 rounded-[3px] border-2 border-[var(--panel-border)] px-2.5 py-0.5 text-xs font-bold shadow-[2px_2px_0_var(--ink-shadow-color)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 ${accent.pillBg}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
            <span>{post.Source_Short}</span>
          </Link>
          <span className="font-mono-label text-[11px] font-bold text-[var(--ink-muted)]">
            #{post.Post_ID}
          </span>
        </div>

        {/* Thai Serif Headline */}
        <h3 className="font-display relative z-1 mb-2.5 line-clamp-2 text-[1.15rem] leading-[1.46] font-bold text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-amber-ink)]">
          <Link to={articleHref} className="card-link">
            {post.Title_TH}
          </Link>
        </h3>

        {/* Mini Manga Speech-Balloon Excerpt Box */}
        <div className="relative z-1 mb-4 flex-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/55 px-3 py-2.5">
          <p className="line-clamp-3 text-[0.92rem] leading-[1.7] text-[var(--ink-secondary)]">
            {post.Excerpt}
          </p>
        </div>

        {/* Footer: Ink-Framed Cast Avatars + Date + Comic Page-Turn CTA */}
        <footer className="relative z-1 mt-auto flex items-center justify-between gap-2 border-t-2 border-[var(--panel-border)] pt-3 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2">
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

            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-semibold">
              <span>{formatThaiDate(post.Published_Date, true)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {post.Read_Time}
              </span>
            </div>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-[3px] border border-[var(--panel-border)] bg-[var(--accent-amber-soft)] px-2 py-0.5 font-extrabold text-[var(--ink-primary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:bg-amber-300 group-hover:text-stone-950"
            aria-hidden="true"
          >
            <span>เปิดอ่าน ▸</span>
          </span>
        </footer>
      </div>
    </article>
  );
}
