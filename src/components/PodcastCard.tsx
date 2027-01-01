import { Link } from 'react-router-dom';
import { BookOpen, Clock, Headphones } from 'lucide-react';
import type { PodcastEpisode } from '../types';
import { getAccentClasses, getCoverImageUrl } from '../lib/format';

interface PodcastCardProps {
  episode: PodcastEpisode;
  priority?: boolean;
}

export function getHostAvatars(hosts: string) {
  const list: Array<{ name: string; src: string }> = [
    { name: 'อากงชัย', src: '/brand/avatar-ahgong.webp' },
  ];
  if (hosts.includes('ภีม')) {
    list.push({ name: 'น้องภีม', src: '/brand/avatar-pheem.webp' });
  }
  if (hosts.includes('มิวนิค')) {
    list.push({ name: 'น้องมิวนิค', src: '/brand/avatar-munich.webp' });
  }
  if (list.length === 1) {
    list.push({ name: 'น้องภีม', src: '/brand/avatar-pheem.webp' });
  }
  return list;
}

export function PodcastCard({ episode, priority = false }: PodcastCardProps) {
  const accent = getAccentClasses(episode.Source_Accent);
  const epLabel = episode.Episode_ID.replace(/^POD-GNG-0*/, 'EP.');
  const epPadded = `EP.${episode.Episode_ID.replace(/^POD-GNG-/, '').slice(-2)}`;
  const hostAvatars = getHostAvatars(episode.Hosts);
  const href = `/podcast/${episode.Slug}`;

  return (
    <article
      className="story-card group flex flex-col overflow-hidden"
      style={{ viewTransitionName: `podcast-${episode.Episode_ID.toLowerCase()}` }}
    >
      {/* 16:9 Clay-Vinyl Cover Panel */}
      <div className="relative aspect-video w-full overflow-hidden border-b-[2.5px] border-[var(--panel-border)] bg-[var(--bg-surface-soft)]">
        <img
          src={getCoverImageUrl(episode.Cover_Image_Url, 800)}
          alt={episode.Title_TH}
          width={800}
          height={450}
          loading={priority ? undefined : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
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

        {/* Top-left Slanted Episode Stamp */}
        <div className="absolute top-2.5 left-3 flex items-center gap-2">
          <span
            className="manga-slash-badge bg-amber-300 px-2.5 py-0.5 font-mono-label text-[11px] font-black text-stone-950"
            title={epLabel}
          >
            <span>{epPadded}</span>
          </span>
          <span className="inline-flex items-center gap-1 border-2 border-stone-950 bg-stone-950/90 px-2 py-0.5 font-mono-label text-[10px] font-bold text-amber-300 shadow-[2px_2px_0_#15120f]">
            <Headphones className="h-3 w-3" aria-hidden="true" />
            <span>{episode.Duration_Est}</span>
          </span>
        </div>

        {/* Bottom-right Source Articles Count Stamp */}
        <div className="absolute right-2.5 bottom-2.5">
          <span className="inline-flex items-center gap-1 border-2 border-stone-950 bg-white px-2 py-0.5 text-[10px] font-extrabold text-stone-950 shadow-[2px_2px_0_#15120f]">
            <BookOpen className="h-3 w-3 text-amber-600" aria-hidden="true" />
            <span>{episode.Source_Post_IDs.length} บทความ</span>
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="relative flex flex-1 flex-col p-5">
        <div
          aria-hidden="true"
          className="manga-halftone-fade pointer-events-none absolute top-0 right-0 h-16 w-24 rotate-90 opacity-45"
        />

        {/* Category & Episode ID */}
        <div className="relative z-1 mb-2.5 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-[3px] border-2 border-[var(--panel-border)] px-2.5 py-0.5 text-xs font-bold shadow-[2px_2px_0_var(--ink-shadow-color)] ${accent.pillBg}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
            <span>{episode.Category}</span>
          </span>
          <span className="font-mono-label text-[11px] font-bold text-[var(--ink-muted)]">
            {episode.Episode_ID}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-display relative z-1 mb-2.5 line-clamp-2 text-[1.12rem] leading-[1.46] font-bold text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-amber-ink)]">
          <Link to={href} className="card-link">
            {episode.Title_TH}
          </Link>
        </h3>

        {/* Excerpt */}
        <div className="relative z-1 mb-4 flex-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/55 px-3 py-2.5">
          <p className="line-clamp-3 text-[0.9rem] leading-[1.7] text-[var(--ink-secondary)]">
            {episode.Excerpt}
          </p>
        </div>

        {/* Footer: Hosts Avatars + Duration + CTA */}
        <footer className="relative z-1 mt-auto flex items-center justify-between gap-2 border-t-2 border-[var(--panel-border)] pt-3 text-xs text-[var(--ink-muted)]">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex shrink-0 -space-x-2" aria-label={`ผู้ดำเนินรายการ: ${episode.Hosts}`}>
              {hostAvatars.map((av) => (
                <img
                  key={av.name}
                  src={av.src}
                  alt={av.name}
                  width={26}
                  height={26}
                  loading="lazy"
                  className="h-6.5 w-6.5 rounded-full border-2 border-[var(--panel-border)] object-cover"
                />
              ))}
            </div>
            <div className="min-w-0 truncate font-semibold text-[var(--ink-secondary)]">
              <span className="truncate">{episode.Hosts}</span>
              <span className="ml-1.5 inline-flex items-center gap-0.5 font-mono-label text-[11px] text-[var(--ink-muted)]">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {episode.Duration_Est}
              </span>
            </div>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-[3px] border border-[var(--panel-border)] bg-[var(--accent-amber-soft)] px-2.5 py-0.5 font-extrabold text-[var(--ink-primary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:bg-amber-300 group-hover:text-stone-950"
            aria-hidden="true"
          >
            <span>ฟังตอนนี้ ▸</span>
          </span>
        </footer>
      </div>
    </article>
  );
}
