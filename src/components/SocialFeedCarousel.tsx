import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Newspaper } from 'lucide-react';
import type { SocialFeedPost } from '../types';
import { MangaComicFeedCard } from './MangaComicFeedCard';

interface SocialFeedCarouselProps {
  posts: SocialFeedPost[];
  title?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  headingId?: string;
  embedded?: boolean;
  onSelectCategory?: (category: string) => void;
}

export function SocialFeedCarousel({
  posts,
  title = 'ฟีดการ์ตูนข่าวรายวันอากงแชร์',
  viewAllHref = '/feed',
  viewAllLabel = 'ดูทั้งหมด',
  headingId = 'social-feed-featured-heading',
  embedded = false,
  onSelectCategory,
}: SocialFeedCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const userInteractedRef = useRef(false);
  const pendingTargetRef = useRef<number | null>(null);

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(posts.length > 1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const getSlideStep = (el: HTMLDivElement) => {
    const firstSlide = el.firstElementChild as HTMLElement | null;
    if (!firstSlide) return el.clientWidth;
    const style = window.getComputedStyle(el);
    const gap = parseFloat(style.columnGap || style.gap || '24') || 24;
    return firstSlide.offsetWidth + gap;
  };

  const syncScrollState = useCallback(
    (settled = false) => {
      const el = trackRef.current;
      if (!el) return;

      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const nextCanPrev = el.scrollLeft > 4;
      const nextCanNext = el.scrollLeft < maxScroll - 4;

      if (settled) {
        pendingTargetRef.current = null;
        if (!nextCanPrev && document.activeElement === prevBtnRef.current) {
          nextBtnRef.current?.focus();
        } else if (!nextCanNext && document.activeElement === nextBtnRef.current) {
          prevBtnRef.current?.focus();
        }
      }

      setCanPrev(nextCanPrev);
      setCanNext(nextCanNext);

      if (!settled && pendingTargetRef.current !== null) {
        return;
      }

      const step = Math.max(1, getSlideStep(el));
      const idx = Math.min(
        posts.length - 1,
        Math.max(0, Math.round(el.scrollLeft / step))
      );

      setActiveIndex((prev) => {
        if (settled && userInteractedRef.current && idx !== prev) {
          setStatusMessage(
            `แผ่นที่ ${idx + 1} จาก ${posts.length}: ${posts[idx]?.news_title || ''}`
          );
        }
        return idx;
      });
    },
    [posts]
  );

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    pendingTargetRef.current = null;
    setActiveIndex(0);

    let rafId = 0;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const supportsScrollEnd = 'onscrollend' in window;

    const onScroll = () => {
      userInteractedRef.current = true;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          syncScrollState(false);
        });
      }
      if (!supportsScrollEnd) {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => syncScrollState(true), 150);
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

  const scrollToIndex = (targetIndex: number) => {
    const el = trackRef.current;
    if (!el || !posts.length) return;
    const clamped = Math.min(posts.length - 1, Math.max(0, targetIndex));
    userInteractedRef.current = true;
    pendingTargetRef.current = clamped;
    setActiveIndex(clamped);

    const step = getSlideStep(el);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({
      left: clamped * step,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const scrollByStep = (dir: -1 | 1) => {
    const baseIndex = pendingTargetRef.current ?? activeIndex;
    scrollToIndex(baseIndex + dir);
  };

  if (!posts.length) return null;

  const isScrollable = canPrev || canNext;

  const content = (
    <>
      {/* Header Row + Controls (Before track in DOM order per WCAG/MWG) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          {!embedded && (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border-2 border-[var(--panel-border)] bg-rose-500 px-2.5 py-0.5 font-mono-label text-[11px] font-black text-white shadow-[2px_2px_0_var(--ink-shadow-color)]">
              <Newspaper className="h-3 w-3" aria-hidden="true" />
              <span>SOCIAL FEED</span>
            </span>
          )}
          <h2
            id={headingId}
            className="font-display text-lg font-bold tracking-tight text-[var(--ink-primary)] sm:text-xl"
          >
            {title}
          </h2>
          <span className="font-mono-label shrink-0 text-xs font-semibold text-[var(--ink-muted)]">
            ({posts.length})
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isScrollable && (
            <div className="flex items-center gap-1.5">
              <button
                ref={prevBtnRef}
                type="button"
                disabled={!canPrev}
                onClick={() => scrollByStep(-1)}
                aria-label="เลื่อนฟีดการ์ตูนข่าวไปทางซ้าย"
                style={{ touchAction: 'manipulation' }}
                className="comic-badge-ink inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:bg-amber-300 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                ref={nextBtnRef}
                type="button"
                disabled={!canNext}
                onClick={() => scrollByStep(1)}
                aria-label="เลื่อนฟีดการ์ตูนข่าวไปทางขวา"
                style={{ touchAction: 'manipulation' }}
                className="comic-badge-ink inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:bg-amber-300 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {!embedded && (
            <Link
              to={viewAllHref}
              className="comic-badge-ink inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300 hover:text-stone-950"
            >
              <span>{viewAllLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Horizontal Scroll-Snap Carousel Track */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="รายการการ์ตูนข่าว 3 ช่องในฟีด"
        style={{ overscrollBehaviorX: 'contain', touchAction: 'manipulation' }}
        className="no-scrollbar relative flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 pt-1 pr-2 sm:gap-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
      >
        {posts.map((post, idx) => (
          <div
            key={post.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`แผ่นที่ ${idx + 1} จาก ${posts.length}: ${post.news_title}`}
            className="w-[90%] shrink-0 snap-start sm:w-[78%] lg:w-[calc((100%-1.5rem)/2)]"
          >
            <MangaComicFeedCard
              post={post}
              priority={idx === 0}
              onSelectCategory={onSelectCategory}
            />
          </div>
        ))}
      </div>

      {/* Slide Markers (Accessible >= 24x24px target size + non-color width/border active state) */}
      {posts.length > 1 && (
        <nav
          aria-label="เลือกแผ่นการ์ตูนข่าว"
          className="mt-3 flex flex-wrap items-center justify-center gap-1.5"
        >
          {posts.map((post, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => scrollToIndex(idx)}
                aria-current={isActive ? 'true' : undefined}
                aria-label={`ไปที่แผ่นที่ ${idx + 1}: ${post.news_title}`}
                style={{ touchAction: 'manipulation' }}
                className="inline-flex min-h-6 min-w-6 cursor-pointer items-center justify-center rounded-full p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2.5 rounded-full border-2 border-[var(--panel-border)] transition-all ${
                    isActive
                      ? 'w-7 bg-amber-400 shadow-[1.5px_1.5px_0_var(--ink-shadow-color)]'
                      : 'w-2.5 bg-[var(--bg-surface)] hover:bg-[var(--accent-amber-soft)]'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      )}

      {/* Polite Live Region for Screen Reader Slide Announcements */}
      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>
    </>
  );

  if (embedded) {
    return (
      <div aria-roledescription="carousel" aria-labelledby={headingId}>
        {content}
      </div>
    );
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-labelledby={headingId}
      className="social-feed-backdrop border-b-[2.5px] border-[var(--panel-border)]"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{content}</div>
    </section>
  );
}
