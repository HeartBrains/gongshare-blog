import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Headphones, Play } from 'lucide-react';
import type { PodcastEpisode } from '../types';
import { getAccentClasses, getCoverImageUrl } from '../lib/format';

interface PodcastCarouselProps {
  episodes: PodcastEpisode[];
  title?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  headingId?: string;
}

export function PodcastCarousel({
  episodes,
  title = 'Blog เสียง Gongshare',
  viewAllHref = '/podcast',
  viewAllLabel = 'ดูทั้งหมด',
  headingId = 'podcast-carousel-heading',
}: PodcastCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const userScrolledRef = useRef(false);

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(episodes.length > 1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const syncScrollState = useCallback(
    (announce = false) => {
      const el = trackRef.current;
      if (!el) return;

      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const nextCanPrev = el.scrollLeft > 4;
      const nextCanNext = el.scrollLeft < maxScroll - 4;

      if (!nextCanPrev && document.activeElement === prevBtnRef.current) {
        nextBtnRef.current?.focus();
      } else if (!nextCanNext && document.activeElement === nextBtnRef.current) {
        prevBtnRef.current?.focus();
      }

      setCanPrev(nextCanPrev);
      setCanNext(nextCanNext);

      const firstCard = el.firstElementChild as HTMLElement | null;
      const step = firstCard ? firstCard.offsetWidth + 16 : 360;
      const idx = Math.min(
        episodes.length - 1,
        Math.max(0, Math.round(el.scrollLeft / Math.max(1, step)))
      );

      setCurrentIndex((prev) => {
        if (announce && userScrolledRef.current && idx !== prev) {
          setStatusMessage(`ตอนที่ ${idx + 1} จาก ${episodes.length}: ${episodes[idx]?.Title_TH || ''}`);
        }
        return idx;
      });
    },
    [episodes]
  );

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollLeft = 0;

    let rafId = 0;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const supportsScrollEnd = 'onscrollend' in window;

    const onScroll = () => {
      userScrolledRef.current = true;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          syncScrollState(false);
        });
      }
      if (!supportsScrollEnd) {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => syncScrollState(true), 140);
      }
    };

    const onScrollEnd = () => syncScrollState(true);
    const onResize = () => syncScrollState(false);

    el.addEventListener('scroll', onScroll, { passive: true });
    if (supportsScrollEnd) {
      el.addEventListener('scrollend', onScrollEnd, { passive: true });
    }
    window.addEventListener('resize', onResize, { passive: true });

    syncScrollState(false);

    return () => {
      el.removeEventListener('scroll', onScroll);
      if (supportsScrollEnd) {
        el.removeEventListener('scrollend', onScrollEnd);
      }
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
      if (debounceTimer) clearTimeout(debounceTimer);
    };
  }, [syncScrollState]);

  const scrollByStep = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    userScrolledRef.current = true;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 16 : 380;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: dir * step,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  if (!episodes.length) return null;

  const isScrollable = canPrev || canNext;

  return (
    <section
      aria-roledescription="carousel"
      aria-labelledby={headingId}
      className="mx-auto max-w-7xl px-4 pt-9 sm:px-6"
    >
      {/* Header Row — modeled after blog.asoulo.com Podcast Carousel */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="comic-caption shrink-0 px-2.5 py-0.5 font-mono-label text-[11px] uppercase">
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PODCAST</span>
          </span>
          <h2
            id={headingId}
            className="font-display truncate text-lg font-bold tracking-tight text-[var(--ink-primary)] sm:text-xl"
          >
            {title}
          </h2>
          <span className="font-mono-label shrink-0 text-xs font-bold text-[var(--ink-muted)]">
            ({episodes.length})
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {isScrollable && (
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                ref={prevBtnRef}
                type="button"
                disabled={!canPrev}
                onClick={() => scrollByStep(-1)}
                aria-label="เลื่อน Podcast ไปทางซ้าย"
                style={{ touchAction: 'manipulation' }}
                className="comic-badge-ink inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--accent-amber-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                ref={nextBtnRef}
                type="button"
                disabled={!canNext}
                onClick={() => scrollByStep(1)}
                aria-label="เลื่อน Podcast ไปทางขวา"
                style={{ touchAction: 'manipulation' }}
                className="comic-badge-ink inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--accent-amber-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <Link
            to={viewAllHref}
            className="comic-badge-ink inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 font-mono-label text-xs font-bold text-[var(--ink-primary)] transition-colors hover:bg-amber-300 hover:text-stone-950"
          >
            <span>{viewAllLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Horizontal Scroll-Snap Carousel Track (3 cards on desktop, 2 on tablet, 1+peek on mobile) */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="รายการตอนพอดแคสต์ Blog เสียง Gongshare"
        style={{ overscrollBehaviorX: 'contain', touchAction: 'manipulation' }}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 pt-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
      >
        {episodes.map((ep, idx) => {
          const accent = getAccentClasses(ep.Source_Accent);
          const epBadge = `EP.${ep.Episode_ID.replace(/^POD-GNG-/, '').slice(-2)}`;
          return (
            <div
              key={ep.Episode_ID}
              role="group"
              aria-roledescription="slide"
              aria-label={`ตอนที่ ${idx + 1} จาก ${episodes.length}: ${ep.Title_TH}`}
              className="w-[84%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
            >
              <Link
                to={`/podcast/${ep.Slug}`}
                title={ep.Title_TH}
                aria-label={`${epBadge} (${ep.Duration_Est}) — ${ep.Title_TH}`}
                className="group relative block aspect-video overflow-hidden rounded-xl border-2 border-[var(--panel-border)] bg-stone-950 shadow-[4px_4px_0_var(--ink-shadow-color)] transition-transform duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
              >
                <img
                  src={getCoverImageUrl(ep.Cover_Image_Url, 720)}
                  srcSet={`${getCoverImageUrl(ep.Cover_Image_Url, 480)} 480w, ${getCoverImageUrl(ep.Cover_Image_Url, 720)} 720w, ${getCoverImageUrl(ep.Cover_Image_Url, 960)} 960w`}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 84vw"
                  alt={ep.Title_TH}
                  width={720}
                  height={405}
                  loading={idx < 3 ? undefined : 'lazy'}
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

                {/* Subtle bottom scrim so metadata pills stay legible without hiding artwork */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-stone-950/85 via-stone-950/35 to-transparent"
                />

                {/* Top-left compact category + duration pill (matching blog.asoulo.com style) */}
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-stone-950/80 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                    <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
                    <span>{ep.Source_Short}</span>
                  </span>
                  <span className="rounded-full border border-white/20 bg-stone-950/75 px-2 py-0.5 font-mono-label text-[10px] font-bold text-amber-300 backdrop-blur-xs">
                    {ep.Duration_Est}
                  </span>
                </div>

                {/* Bottom row: EP badge & Hosts (left) + circular amber Play button (right) */}
                <div className="absolute right-3 bottom-2.5 left-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-stone-950/75 px-2 py-0.5 font-mono-label text-[11px] font-bold text-white backdrop-blur-xs">
                      {epBadge} · {ep.Hosts}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-stone-950 bg-amber-400 text-stone-950 shadow-[2px_2px_0_#15120f] transition-transform duration-200 group-hover:scale-110 group-hover:bg-amber-300"
                  >
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  </span>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Visually hidden polite live region for assistive tech */}
      <p className="sr-only" role="status" aria-live="polite" data-current-slide={currentIndex + 1}>
        {statusMessage}
      </p>
    </section>
  );
}
