import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Newspaper,
  RefreshCw,
  Search,
  Sparkles,
  X,
  Youtube,
  Clock,
  BookOpen,
} from 'lucide-react';
import type {
  BlogsDataset,
  GalleryDataset,
  GongsharePost,
  PodcastsDataset,
  SocialFeedDataset,
} from '../types';
import { formatThaiDate, getAccentClasses, getCoverImageUrl, runViewTransition } from '../lib/format';
import { StoryCard } from '../components/StoryCard';
import { PodcastCarousel } from '../components/PodcastCarousel';
import { HeroGalleryCarousel } from '../components/HeroGalleryCarousel';
import { MangaComicFeedCard } from '../components/MangaComicFeedCard';

interface HomePageProps {
  dataset: BlogsDataset;
  podcasts: PodcastsDataset | null;
  gallery: GalleryDataset | null;
  socialFeed?: SocialFeedDataset | null;
  onSync: () => Promise<void>;
  syncing: boolean;
}

type SortMode = 'latest' | 'oldest' | 'featured';
type ArchiveView = 'grid' | 'list';

const INITIAL_ARCHIVE_COUNT = 18;

export function HomePage({
  dataset,
  podcasts,
  gallery,
  socialFeed,
  onSync,
  syncing,
}: HomePageProps) {
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('latest');
  const [archiveView, setArchiveView] = useState<ArchiveView>('list');
  const [visibleCount, setVisibleCount] = useState(INITIAL_ARCHIVE_COUNT);

  const searchRef = useRef<HTMLInputElement>(null);
  const featuredRailRef = useRef<HTMLDivElement>(null);
  const archiveSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchRef.current) {
        setQuery('');
        searchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const featuredPosts = useMemo(
    () => dataset.data.filter((p) => p.Featured).slice(0, 12),
    [dataset.data]
  );

  const latestPosts = useMemo(() => dataset.data.slice(0, 6), [dataset.data]);
  const latestDate = latestPosts[0]?.Published_Date || '';

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();

    let list = dataset.data.filter((p) => {
      if (selectedChannel !== 'all' && p.Source_ID !== selectedChannel) return false;
      if (q) {
        const hay = `${p.Post_ID} ${p.Title_TH} ${p.Excerpt} ${p.Category} ${p.Tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === 'oldest') {
      list = [...list].sort((a, b) =>
        `${a.Published_Date}:${a.Post_ID}`.localeCompare(`${b.Published_Date}:${b.Post_ID}`)
      );
    } else if (sortMode === 'featured') {
      list = [...list].sort((a, b) => {
        if (a.Featured !== b.Featured) return a.Featured ? -1 : 1;
        return `${b.Published_Date}:${b.Post_ID}`.localeCompare(`${a.Published_Date}:${a.Post_ID}`);
      });
    }
    return list;
  }, [dataset.data, selectedChannel, query, sortMode]);

  const handleChannelChange = (id: string) => {
    runViewTransition(() => {
      setSelectedChannel(id);
      setVisibleCount(INITIAL_ARCHIVE_COUNT);
    });
  };

  const scrollFeatured = (dir: -1 | 1) => {
    const el = featuredRailRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 380, behavior: 'smooth' });
  };

  const isFiltering = selectedChannel !== 'all' || query.trim().length > 0;

  const homePodcastCarousel = useMemo(() => {
    const all = podcasts?.data || [];
    if (!all.length || query.trim().length > 0) return null;

    if (selectedChannel !== 'all') {
      const eps = all.filter((ep) => ep.Source_ID === selectedChannel);
      if (!eps.length) return null;
      const src = dataset.sources.find((s) => s.id === selectedChannel);
      return {
        episodes: eps,
        title: src ? `Podcast หมวด ${src.shortLabel}` : 'Blog เสียง Gongshare',
        viewAllHref: `/podcast?category=${encodeURIComponent(eps[0].Category)}`,
      };
    }

    return {
      episodes: all,
      title: 'Blog เสียง Gongshare',
      viewAllHref: '/podcast',
    };
  }, [podcasts, query, selectedChannel, dataset.sources]);

  const homeSocialFeed = useMemo(() => {
    const all = socialFeed?.data || [];
    if (!all.length || query.trim().length > 0) return null;

    if (selectedChannel !== 'all') {
      const src = dataset.sources.find((s) => s.id === selectedChannel);
      const matching = all.filter(
        (item) =>
          item.sourceId === selectedChannel ||
          (src && src.categories.includes(item.category))
      );
      if (!matching.length) return null;
      return {
        items: matching.slice(0, 2),
        totalCount: matching.length,
        title: src ? `การ์ตูนข่าว 3 ช่อง · ${src.shortLabel}` : 'ฟีดการ์ตูนข่าวรายวัน',
        viewAllHref: `/feed?category=${encodeURIComponent(matching[0].category)}`,
      };
    }

    return {
      items: all.slice(0, 2),
      totalCount: all.length,
      title: 'ฟีดการ์ตูนข่าวรายวันอากงแชร์',
      viewAllHref: '/feed',
    };
  }, [socialFeed, query, selectedChannel, dataset.sources]);

  return (
    <main>
      {/* 1. AUTHENTIC MANGA KOMA-WARI × COMIC HERO SPREAD */}
      <section className="gongshare-hero-backdrop border-b-[2.5px] border-[var(--panel-border)]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-13">
          {/* Left Editorial Masthead & Sharp Comic Filter Tabs */}
          <div className="lg:col-span-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="comic-caption px-3 py-1 font-mono-label text-[11px] uppercase">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>เล่มที่ 01 · เรื่องเล่าอากงแชร์</span>
              </span>
              <span className="manga-slash-badge bg-amber-300 px-2.5 py-0.5 font-mono-label text-[11px] font-black text-stone-950">
                <span>{dataset.totalPublished} ตอน</span>
              </span>
            </div>

            <h1 className="headline-hero text-[var(--ink-primary)]">
              อากงเล่าเรื่องโลกและ{' '}
              <span className="comic-marker-highlight">อนาคตไทย</span>
              <br />
              ให้หลาน 5 ขวบฟัง
            </h1>

            <p className="mt-4 max-w-xl text-base leading-[1.82] text-[var(--ink-secondary)] sm:text-[1.06rem]">
              รวมเรื่องเล่าจากสารคดี YouTube วิทยาศาสตร์ สุขภาพ และเทคโนโลยีอนาคต
              ถ่ายทอดผ่านช่องการ์ตูนและบทสนทนาอบอุ่นระหว่าง <strong>อากงชัย (70 ปี)</strong> กับ{' '}
              <strong>น้องภีม &amp; น้องมิวนิค (5 ขวบ)</strong> — อ่านง่าย สนุก จบใน 5 นาที
            </p>

            {/* Sharp Inked Channel Filter Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleChannelChange('all')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-[3px] border-2 border-[var(--panel-border)] px-4 py-2 text-sm font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 ${
                  selectedChannel === 'all'
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-[3px_3px_0_var(--accent-amber)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[2px_2px_0_var(--ink-shadow-color)]'
                }`}
              >
                <span>ทุกช่อง</span>
                <span className="font-mono-label text-xs opacity-80">{dataset.totalPublished}</span>
              </button>

              {dataset.sources.map((src) => {
                const accent = getAccentClasses(src.accent);
                const active = selectedChannel === src.id;
                return (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => handleChannelChange(src.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border-2 border-[var(--panel-border)] px-3 py-1.5 text-sm font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 ${
                      active
                        ? `${accent.pillBg} shadow-[3px_3px_0_var(--ink-shadow-color)]`
                        : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] shadow-[2px_2px_0_var(--ink-shadow-color)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full border border-black/25 ${accent.dot}`} aria-hidden="true" />
                    <span>{src.shortLabel}</span>
                    <span className="font-mono-label text-xs opacity-75">{src.postCount}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Live Gallery 5-Image Carousel inside Manga Page Sheet */}
          <div className="lg:col-span-6">
            <HeroGalleryCarousel gallery={gallery} totalPublished={dataset.totalPublished} />
          </div>
        </div>
      </section>

      {/* 1.5 GONGSHARE PODCAST CAROUSEL (Overview + per-section filtered carousel) */}
      {homePodcastCarousel && (
        <PodcastCarousel
          episodes={homePodcastCarousel.episodes}
          title={homePodcastCarousel.title}
          viewAllHref={homePodcastCarousel.viewAllHref}
        />
      )}

      {/* 1.8 DAILY MANGA × COMIC SOCIAL FEED HIGHLIGHT (Modeled after asoulo.com Daily Feed + JOB-002) */}
      {homeSocialFeed && (
        <section
          aria-labelledby="social-feed-featured-heading"
          className="social-feed-backdrop border-b-[2.5px] border-[var(--panel-border)]"
        >
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border-2 border-[var(--panel-border)] bg-rose-500 px-2.5 py-0.5 font-mono-label text-[11px] font-black text-white shadow-[2px_2px_0_var(--ink-shadow-color)]">
                  <Newspaper className="h-3 w-3" aria-hidden="true" />
                  <span>SOCIAL FEED</span>
                </span>
                <h2
                  id="social-feed-featured-heading"
                  className="font-display text-lg font-bold tracking-tight text-[var(--ink-primary)] sm:text-xl"
                >
                  {homeSocialFeed.title}
                </h2>
                <span className="font-mono-label text-xs font-semibold text-[var(--ink-muted)]">
                  ({homeSocialFeed.totalCount})
                </span>
              </div>

              <Link
                to={homeSocialFeed.viewAllHref}
                className="comic-badge-ink inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300 hover:text-stone-950"
              >
                <span>ดูทั้งหมด</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div
              className={
                homeSocialFeed.items.length > 1
                  ? 'grid grid-cols-1 gap-7 lg:grid-cols-2'
                  : 'mx-auto max-w-2xl'
              }
            >
              {homeSocialFeed.items.map((item) => (
                <MangaComicFeedCard key={item.id} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2. FEATURED TANKOBON SPOTLIGHT STRIP */}
      {!isFiltering && featuredPosts.length > 0 && (
        <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="comic-caption px-3 py-1 font-mono-label text-[11px] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>FEATURED KOMA</span>
              </span>
              <h2 id="featured-heading" className="font-display text-lg font-bold text-[var(--ink-primary)] sm:text-xl">
                ตอนเด่นอากงแนะนำ
              </h2>
              <span className="font-mono-label text-sm font-semibold text-[var(--ink-muted)]">
                ({featuredPosts.length})
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollFeatured(-1)}
                aria-label="เลื่อนดูเรื่องเด่นก่อนหน้า"
                className="comic-badge-ink inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollFeatured(1)}
                aria-label="เลื่อนดูเรื่องเด่นถัดไป"
                className="comic-badge-ink inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={featuredRailRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pt-1"
          >
            {featuredPosts.map((post) => {
              const accent = getAccentClasses(post.Source_Accent);
              const chCode = post.Post_ID.replace(/^GNG-/, 'ตอน ');
              return (
                <article
                  key={post.Post_ID}
                  className="story-card group relative w-[300px] shrink-0 snap-start overflow-hidden sm:w-[360px]"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-surface-soft)]">
                    <img
                      src={getCoverImageUrl(post.Cover_Image_Url, 760)}
                      alt={post.Title_TH}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallback) {
                          img.dataset.fallback = '1';
                          img.src = '/brand/gongshare-hero-bangkok.webp';
                        }
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent" />
                    <div className="absolute top-2.5 left-3 flex items-center gap-2">
                      <span className="manga-slash-badge bg-amber-300 px-2 py-0.5 font-mono-label text-[10px] font-black text-stone-950">
                        <span>{chCode}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 border-2 border-stone-950 bg-white px-2 py-0.5 text-[10px] font-bold text-stone-950 shadow-[2px_2px_0_#15120f]">
                        <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                        {post.Source_Short}
                      </span>
                    </div>
                    <div className="absolute right-3 bottom-3 left-3">
                      <h3 className="font-display line-clamp-2 text-[0.98rem] leading-[1.44] font-bold text-white drop-shadow-xs">
                        <Link to={`/blog/${post.Source_ID}/${post.Slug}`} className="card-link">
                          {post.Title_TH}
                        </Link>
                      </h3>
                      <p className="mt-1 font-mono-label text-[11px] font-medium text-amber-200">
                        {formatThaiDate(post.Published_Date)} · {post.Read_Time}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. LATEST EDITION 3-COLUMN MANGA KOMA GRID */}
      {!isFiltering && (
        <section aria-labelledby="latest-heading" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="comic-caption mb-2 px-3 py-1 font-mono-label text-[11px] uppercase">
                LATEST ISSUE · อัปเดต {formatThaiDate(latestDate)}
              </span>
              <h2 id="latest-heading" className="headline-section text-[var(--ink-primary)]">
                ตอนใหม่ล่าสุดจากบ้านอากง ({latestPosts.length} เรื่อง)
              </h2>
            </div>

            <a
              href="#archive"
              className="comic-badge-ink inline-flex items-center gap-1.5 rounded-[3px] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]"
            >
              เปิดสารบัญครบ {dataset.totalPublished} ตอน ↓
            </a>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post, idx) => (
              <StoryCard key={post.Post_ID} post={post} priority={idx < 3} />
            ))}
          </div>
        </section>
      )}

      {/* 4. FULL MANGA CHAPTER INDEX & SEARCH ARCHIVE */}
      <section
        id="archive"
        ref={archiveSectionRef}
        aria-labelledby="archive-heading"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6"
      >
        <div className="manga-panel mb-6 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(INITIAL_ARCHIVE_COUNT);
                }}
                placeholder="ค้นหาตอนที่อยากอ่าน เช่น SpaceX, สุขภาพ, เศรษฐกิจไทย, ปิงปอง... (กด /)"
                aria-label="ค้นหาบทความในอากงแชร์"
                className="w-full rounded-[3px] border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] py-2.5 pr-10 pl-10 text-sm font-medium text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-amber-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="ล้างคำค้นหา"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="เรียงลำดับบทความ"
                className="inline-flex rounded-[3px] border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] p-1 text-xs font-bold"
              >
                {(
                  [
                    ['latest', 'ล่าสุด'],
                    ['featured', 'แนะนำ'],
                    ['oldest', 'เก่าสุด'],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => runViewTransition(() => setSortMode(mode))}
                    className={`cursor-pointer rounded-[2px] px-3 py-1.5 transition-colors ${
                      sortMode === mode
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label="รูปแบบการแสดงผล"
                className="inline-flex rounded-[3px] border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] p-1"
              >
                <button
                  type="button"
                  onClick={() => setArchiveView('list')}
                  aria-label="แสดงแบบสารบัญตอน"
                  title="แบบสารบัญตอน (Manga Chapter List)"
                  className={`cursor-pointer rounded-[2px] p-1.5 ${
                    archiveView === 'list'
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveView('grid')}
                  aria-label="แสดงแบบช่องมังงะ"
                  title="แบบช่องมังงะ 3 คอลัมน์"
                  className={`cursor-pointer rounded-[2px] p-1.5 ${
                    archiveView === 'grid'
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={onSync}
                disabled={syncing}
                className="comic-badge-ink inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>Sync</span>
              </button>
            </div>
          </div>

          {isFiltering && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[var(--border-subtle)] pt-3 text-xs">
              <p className="font-medium text-[var(--ink-secondary)]">
                พบ <strong className="text-[var(--ink-primary)]">{filteredPosts.length}</strong> ตอนที่ตรงเงื่อนไข
              </p>
              <button
                type="button"
                onClick={() =>
                  runViewTransition(() => {
                    setSelectedChannel('all');
                    setQuery('');
                  })
                }
                className="cursor-pointer font-bold text-[var(--accent-amber-ink)] underline underline-offset-2"
              >
                ล้างตัวกรองทั้งหมด
              </button>
            </div>
          )}
        </div>

        {/* Archive Header */}
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono-label text-xs font-bold text-[var(--accent-amber-ink)] uppercase">
              // MANGA CHAPTER INDEX · สารบัญเรื่องเล่าทั้งหมด
            </p>
            <h2 id="archive-heading" className="headline-section text-[var(--ink-primary)]">
              คลังบทความอากงแชร์ครบทุกตอน
            </h2>
          </div>
          <p className="font-mono-label border-2 border-[var(--panel-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)]">
            แสดง {Math.min(visibleCount, filteredPosts.length)} / {filteredPosts.length} ตอน
          </p>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="manga-panel px-6 py-14 text-center">
            <img
              src="/brand/avatar-ahgong.webp"
              alt="อากงชัย"
              width={68}
              height={68}
              className="comic-badge-ink mx-auto mb-3 h-17 w-17 rounded-[4px] object-cover"
            />
            <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
              ไม่พบตอนที่ตรงกับคำค้นหานี้ครับหลานเอ๊ย
            </p>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              ลองค้นด้วยคำสั้นๆ เช่น “สุขภาพ”, “ปิงปอง”, “เศรษฐกิจ”, หรือ “AI” ดูนะครับ
            </p>
          </div>
        ) : archiveView === 'grid' ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.slice(0, visibleCount).map((post) => (
              <StoryCard key={post.Post_ID} post={post} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.slice(0, visibleCount).map((post, idx) => (
              <ArchiveRow key={post.Post_ID} post={post} index={idx + 1} />
            ))}
          </div>
        )}

        {visibleCount < filteredPosts.length && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + 18)}
              className="manga-panel-sm inline-flex cursor-pointer items-center gap-2 bg-[var(--bg-surface)] px-6 py-3 text-sm font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]"
            >
              <span>
                เปิดหน้าถัดไป (+{Math.min(18, filteredPosts.length - visibleCount)} จาก{' '}
                {filteredPosts.length - visibleCount} ตอนที่เหลือ) ▸
              </span>
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

function ArchiveRow({ post, index }: { post: GongsharePost; index: number }) {
  const accent = getAccentClasses(post.Source_Accent);
  const num = String(index).padStart(2, '0');
  const href = `/blog/${post.Source_ID}/${post.Slug}`;

  return (
    <article
      className="story-card group flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
      style={{ viewTransitionName: `row-${post.Post_ID.toLowerCase()}` }}
    >
      {/* Manga Spine Number Box */}
      <div className="hidden w-12 shrink-0 flex-col items-center justify-center border-2 border-[var(--panel-border)] bg-[var(--accent-amber-soft)] py-2 text-center sm:flex">
        <span className="text-[10px] font-black tracking-wider text-[var(--accent-amber-ink)]">
          ตอนที่
        </span>
        <span className="font-mono-label text-lg leading-none font-black text-[var(--ink-primary)]">
          {num}
        </span>
      </div>

      {/* Sharp Ink-Bordered 16:9 Koma Thumbnail */}
      <div className="relative aspect-video w-full shrink-0 overflow-hidden border-2 border-[var(--panel-border)] bg-[var(--bg-surface-soft)] sm:w-44">
        <img
          src={getCoverImageUrl(post.Cover_Image_Url, 520)}
          alt={post.Title_TH}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallback) {
              img.dataset.fallback = '1';
              img.src = '/brand/gongshare-hero-bangkok.webp';
            }
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Editorial Text */}
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono-label border border-[var(--panel-border)] bg-[var(--bg-surface-soft)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]">
            {post.Post_ID}
          </span>
          <Link
            to={`/channel/${post.Source_ID}`}
            className={`inline-flex items-center gap-1.5 border border-[var(--panel-border)] px-2 py-0.5 font-bold ${accent.pillBg}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
            {post.Source_Short}
          </Link>
          {post.Featured && (
            <span className="border border-stone-950 bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
              ★ แนะนำ
            </span>
          )}
          <span className="inline-flex items-center gap-1 font-medium text-[var(--ink-muted)]">
            <Clock className="h-3 w-3" />
            {post.Read_Time}
          </span>
          <span className="font-medium text-[var(--ink-muted)]">
            {formatThaiDate(post.Published_Date)}
          </span>
          {post.YouTube_Source_URL && (
            <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
              <Youtube className="h-3.5 w-3.5" />
              <span>YouTube</span>
            </span>
          )}
        </div>

        <h3 className="font-display text-base leading-[1.46] font-bold text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-amber-ink)] sm:text-lg">
          <Link to={href} className="card-link">
            {post.Title_TH}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-[1.72] text-[var(--ink-secondary)]">
          {post.Excerpt}
        </p>

        {post.Tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {post.Tags.slice(0, 5).map((tag) => (
              <Link
                key={tag}
                to={`/tag/${encodeURIComponent(tag)}`}
                className="border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)] transition-colors hover:border-[var(--panel-border)] hover:bg-[var(--accent-amber-soft)] hover:text-[var(--accent-amber-ink)]"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
