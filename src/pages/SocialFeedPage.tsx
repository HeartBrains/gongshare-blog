import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Columns2,
  GalleryHorizontalEnd,
  Headphones,
  Newspaper,
  Rows3,
  Search,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import type { ChannelAccent, PodcastsDataset, SocialFeedDataset } from '../types';
import { getAccentClasses, runViewTransition } from '../lib/format';
import { MangaComicFeedCard } from '../components/MangaComicFeedCard';
import { SocialFeedCarousel } from '../components/SocialFeedCarousel';

interface SocialFeedPageProps {
  socialFeed: SocialFeedDataset;
  podcasts: PodcastsDataset | null;
}

const SIX_CATEGORIES: Array<{
  category: string;
  shortLabel: string;
  accent: ChannelAccent;
}> = [
  { category: 'เทคโนโลยีไทยแห่งอนาคต', shortLabel: 'อนาคตไทย', accent: 'cobalt' },
  { category: 'เรื่องเล่าโลกและเมกะเทรนด์', shortLabel: 'เรื่องเล่าโลก', accent: 'amber' },
  { category: 'วิทยาศาสตร์และสิ่งประดิษฐ์ใกล้ตัว', shortLabel: 'วิทย์ใกล้ตัว', accent: 'sky' },
  { category: 'พลังงานสะอาดและเมืองอัจฉริยะ', shortLabel: 'พลังงานสะอาด', accent: 'emerald' },
  { category: 'ภูมิปัญญาและบทเรียนชีวิตสู่อนาคต', shortLabel: 'ข้อคิดอากง', accent: 'rose' },
  { category: 'อื่นๆ / ทั่วไป', shortLabel: 'เรื่องชวนยิ้ม', accent: 'coral' },
];

export function SocialFeedPage({ socialFeed, podcasts }: SocialFeedPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const initialCategory = searchParams.get('category') || 'all';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [query, setQuery] = useState('');
  const [layoutCols, setLayoutCols] = useState<'carousel' | 'two' | 'single'>('two');
  const [pageLinkCopied, setPageLinkCopied] = useState(false);

  const highlightedId = location.hash ? decodeURIComponent(location.hash.slice(1)) : '';

  useEffect(() => {
    document.title =
      'Social Feed การ์ตูนข่าวรายวัน (70% Manga × 30% Comic) — อากงแชร์ (Gongshare)';
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    return () => {
      document.title =
        'อากงแชร์ (Gongshare) — คลังเรื่องเล่าโลกและอนาคตไทย โดยอากงชัยกับสองหลาน';
    };
  }, [location.hash]);

  useEffect(() => {
    if (!highlightedId) return;
    const target = document.getElementById(highlightedId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedId]);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    if (paramCat !== selectedCategory) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of SIX_CATEGORIES) {
      const count = socialFeed.data.filter((p) => p.category === item.category).length;
      map.set(item.category, count);
    }
    return map;
  }, [socialFeed.data]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return socialFeed.data.filter((post) => {
      if (selectedCategory !== 'all' && post.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const hay = [
          post.id,
          post.category,
          post.scene_label,
          post.starburst_text,
          post.speech_bubble,
          post.panel2_caption,
          post.news_title,
          post.news_summary,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [socialFeed.data, selectedCategory, query]);

  const handleSelectCategory = (cat: string) => {
    runViewTransition(() => {
      setSelectedCategory(cat);
      if (cat === 'all') {
        setSearchParams({}, { replace: true });
      } else {
        setSearchParams({ category: cat }, { replace: true });
      }
    });
  };

  const handleCopyFeedUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setPageLinkCopied(true);
      setTimeout(() => setPageLinkCopied(false), 2200);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <main className="social-feed-backdrop min-h-dvh pb-16">
      {/* 1. SOCIAL FEED HERO HEADER */}
      <section className="gongshare-hero-backdrop border-b-[2.5px] border-[var(--panel-border)]">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/"
                className="comic-badge-ink inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>กลับหน้าหลัก</span>
              </Link>
              <span className="comic-caption px-3 py-1 font-mono-label text-[11px] uppercase">
                <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                <span>DAILY MANGA SOCIAL FEED · 70% MANGA × 30% COMIC</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/podcast"
                className="comic-badge-ink inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-black text-stone-950 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300"
              >
                <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ฟัง Blog เสียงครบ {podcasts?.count || 13} ตอน ▸</span>
              </Link>

              <button
                type="button"
                onClick={handleCopyFeedUrl}
                aria-label="คัดลอกลิงก์หน้า Social Feed"
                className="comic-badge-ink inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                {pageLinkCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>คัดลอกลิงก์แล้ว</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>แชร์หน้าฟีด</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="headline-hero text-[var(--ink-primary)]">
                <span className="whitespace-nowrap">ฟีดการ์ตูนข่าวรายวัน</span>{' '}
                <span className="comic-marker-highlight whitespace-nowrap">อากงแชร์ 3 ช่อง</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-[1.8] text-[var(--ink-secondary)] sm:text-base">
                สรุปข่าวเด่น เทคโนโลยีอนาคตไทย วิทยาศาสตร์ และข้อคิดอบอุ่นในรูปแบบหน้าหนังสือการ์ตูน{' '}
                <strong>3 ช่องจบ (70% Manga × 30% Comic)</strong> อ่านไวใน 1 นาที
                และกดปุ่ม <strong>“✦ เล่าอีกครับ!”</strong> เพื่อฟังพอดแคสต์ตอนเต็มจากอากงชัยและหลานๆ ได้ทันที
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="manga-panel-sm inline-flex items-center gap-1.5 bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  <span>{socialFeed.total || socialFeed.data.length} แผ่นการ์ตูน</span>
                </span>
                <span className="manga-panel-sm inline-flex items-center gap-1.5 bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]">
                  <Headphones className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                  <span>เชื่อมครบ 6 หมวดพอดแคสต์</span>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center lg:col-span-5 lg:justify-end">
              <img
                src="/brand/headers/header-social-feed.webp"
                alt="ภาพการ์ตูนลายเส้นฟีดการ์ตูนข่าวรายวันอากงชัยกับน้องภีมและน้องมิวนิค"
                width={876}
                height={696}
                fetchPriority="high"
                decoding="async"
                className="manga-header-art max-h-[245px] w-auto max-w-full object-contain sm:max-h-[285px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FILTER & USABILITY TOOLBAR (6 Categories + Search + Column Density) */}
      <section aria-label="ตัวกรองและการแสดงผล Social Feed" className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="manga-panel p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* 6-Category Filter Chips */}
            <div
              role="group"
              aria-label="กรองการ์ตูนตามหมวดหมู่"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={() => handleSelectCategory('all')}
                aria-pressed={selectedCategory === 'all'}
                className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[var(--panel-border)] px-3.5 py-1.5 text-xs font-bold transition-transform hover:-translate-y-0.5 ${
                  selectedCategory === 'all'
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-[2px_2px_0_var(--accent-amber)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[2px_2px_0_var(--ink-shadow-color)]'
                }`}
              >
                <span>ทั้งหมด</span>
                <span className="font-mono-label opacity-80">{socialFeed.data.length}</span>
              </button>

              {SIX_CATEGORIES.map((item) => {
                const active = selectedCategory === item.category;
                const accent = getAccentClasses(item.accent);
                const count = categoryCounts.get(item.category) || 0;
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => handleSelectCategory(item.category)}
                    aria-pressed={active}
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[var(--panel-border)] px-3 py-1.5 text-xs font-bold transition-transform hover:-translate-y-0.5 ${
                      active
                        ? `${accent.pillBg} shadow-[2px_2px_0_var(--ink-shadow-color)]`
                        : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] shadow-[2px_2px_0_var(--ink-shadow-color)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full border border-black/25 ${accent.dot}`} aria-hidden="true" />
                    <span>{item.shortLabel}</span>
                    <span className="font-mono-label opacity-75">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Search + Desktop Column Mode Toggle */}
            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1 sm:w-64">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ค้นหาหัวข้อข่าวในการ์ตูน..."
                  aria-label="ค้นหาการ์ดใน Social Feed"
                  className="min-h-9 w-full rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] py-1.5 pr-8 pl-8.5 text-xs font-medium text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-amber-500 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="ล้างคำค้นหา"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div
                role="group"
                aria-label="รูปแบบการแสดงผลการ์ด"
                className="inline-flex shrink-0 rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLayoutCols('carousel')}
                  aria-pressed={layoutCols === 'carousel'}
                  aria-label="แสดงแบบ Carousel เลื่อนซ้ายขวา"
                  title="แสดงแบบ Carousel เลื่อนซ้ายขวา"
                  className={`cursor-pointer rounded-md p-1.5 ${
                    layoutCols === 'carousel'
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <GalleryHorizontalEnd className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutCols('two')}
                  aria-pressed={layoutCols === 'two'}
                  aria-label="แสดงแบบตาราง 2 คอลัมน์"
                  title="แสดงแบบ 2 คอลัมน์"
                  className={`cursor-pointer rounded-md p-1.5 ${
                    layoutCols === 'two'
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Columns2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutCols('single')}
                  aria-pressed={layoutCols === 'single'}
                  aria-label="แสดง 1 คอลัมน์ขนาดใหญ่"
                  title="แสดงแบบ 1 คอลัมน์อ่านเต็มตา"
                  className={`hidden cursor-pointer rounded-md p-1.5 lg:inline-flex ${
                    layoutCols === 'single'
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Rows3 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {(selectedCategory !== 'all' || query.trim().length > 0) && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--border-subtle)] pt-2.5 text-xs">
              <p className="font-semibold text-[var(--ink-secondary)]">
                แสดง <strong className="text-[var(--ink-primary)]">{filteredPosts.length}</strong> จาก{' '}
                {socialFeed.data.length} แผ่นการ์ตูน
              </p>
              <button
                type="button"
                onClick={() => {
                  handleSelectCategory('all');
                  setQuery('');
                }}
                className="cursor-pointer font-bold text-[var(--accent-amber-ink)] underline underline-offset-2"
              >
                แสดงทุกหมวดหมู่
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. MANGA × COMIC FEED STREAM */}
      <section aria-label="รายการการ์ตูนข่าวรายวัน" className="mx-auto max-w-7xl px-4 pt-7 sm:px-6">
        {filteredPosts.length === 0 ? (
          <div className="manga-panel px-6 py-14 text-center">
            <img
              src="/brand/avatar-ahgong.webp"
              alt="อากงชัย"
              width={68}
              height={68}
              className="comic-badge-ink mx-auto mb-3 h-17 w-17 rounded-xl object-cover"
            />
            <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
              ไม่พบการ์ตูนในหมวดหรือคำค้นหานี้ครับหลานเอ๊ย
            </p>
            <button
              type="button"
              onClick={() => {
                handleSelectCategory('all');
                setQuery('');
              }}
              className="comic-badge-ink mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-amber-400 px-4 py-2 text-xs font-black text-stone-950 hover:bg-amber-300"
            >
              ดูการ์ตูนทั้งหมด ({socialFeed.data.length} แผ่น)
            </button>
          </div>
        ) : layoutCols === 'carousel' ? (
          <SocialFeedCarousel
            posts={filteredPosts}
            title={
              selectedCategory === 'all'
                ? 'เลื่อนชมการ์ตูนข่าวรายวันทั้งหมด'
                : `หมวด: ${selectedCategory}`
            }
            headingId="social-feed-page-carousel-heading"
            embedded
            onSelectCategory={handleSelectCategory}
          />
        ) : (
          <div
            className={
              layoutCols === 'single'
                ? 'mx-auto grid max-w-3xl grid-cols-1 gap-8'
                : 'grid grid-cols-1 gap-8 lg:grid-cols-2'
            }
          >
            {filteredPosts.map((post, idx) => (
              <MangaComicFeedCard
                key={post.id}
                post={post}
                priority={idx === 0}
                highlighted={highlightedId === post.id}
                onSelectCategory={handleSelectCategory}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. PODCAST & BLOG CROSS-NAVIGATION BANNER */}
      <section aria-label="ลิงก์เชื่อมต่อพอดแคสต์และคลังบทความ" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="manga-panel flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="font-mono-label text-xs font-bold text-[var(--accent-amber-ink)] uppercase">
              // CONTINUE LISTENING · ฟังเรื่องเล่าฉบับเต็ม
            </p>
            <h2 className="font-display mt-1 text-lg font-bold text-[var(--ink-primary)] sm:text-xl">
              ชอบอ่านการ์ตูน 3 ช่องแล้ว? เปิดฟังเสียงอากงชัยกับสองหลานต่อได้เลย!
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/podcast"
              className="comic-badge-ink inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-black text-stone-950 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300"
            >
              <Headphones className="h-4 w-4" aria-hidden="true" />
              <span>ไปหน้า Podcast ({podcasts?.count || 13} ตอน) ▸</span>
            </Link>
            <Link
              to="/"
              className="comic-badge-ink inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[var(--bg-surface-soft)] px-4 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
            >
              <span>อ่านคลังบทความทั้งหมด</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
