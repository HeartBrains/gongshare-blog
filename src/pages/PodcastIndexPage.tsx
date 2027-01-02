import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Clock,
  Headphones,
  Newspaper,
  Radio,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { BlogsDataset, PodcastsDataset, SocialFeedDataset } from '../types';
import { getAccentClasses, getCoverImageUrl, runViewTransition } from '../lib/format';
import { PodcastCard, getHostAvatars } from '../components/PodcastCard';

interface PodcastIndexPageProps {
  podcasts: PodcastsDataset;
  blogs: BlogsDataset;
  socialFeed?: SocialFeedDataset | null;
}

const SIX_CATEGORIES = [
  'เทคโนโลยีไทยแห่งอนาคต',
  'เรื่องเล่าโลกและเมกะเทรนด์',
  'วิทยาศาสตร์และสิ่งประดิษฐ์ใกล้ตัว',
  'พลังงานสะอาดและเมืองอัจฉริยะ',
  'ภูมิปัญญาและบทเรียนชีวิตสู่อนาคต',
  'อื่นๆ / ทั่วไป',
] as const;

export function PodcastIndexPage({ podcasts, blogs, socialFeed }: PodcastIndexPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [query, setQuery] = useState('');
  const filterRailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.title = 'Blog เสียง (Podcast) — 13 ตอนสรุปครบ 122 เรื่องเล่า | อากงแชร์';
    return () => {
      document.title = 'อากงแชร์ (Gongshare) — คลังเรื่องเล่าโลกและอนาคตไทย โดยอากงชัยกับสองหลาน';
    };
  }, []);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    if (paramCat !== selectedCategory) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams, selectedCategory]);

  const sortedEpisodes = useMemo(
    () =>
      [...podcasts.data].sort((a, b) => {
        const dateDiff = (b.Published_Date || '').localeCompare(a.Published_Date || '');
        if (dateDiff !== 0) return dateDiff;
        return b.Episode_ID.localeCompare(a.Episode_ID, undefined, { numeric: true });
      }),
    [podcasts.data]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, { count: number; accent: PodcastsDataset['categories'][number]['accent'] }>();
    for (const cat of SIX_CATEGORIES) {
      const catMeta = podcasts.categories.find((c) => c.category === cat);
      const count = sortedEpisodes.filter((ep) => ep.Category === cat).length;
      map.set(cat, { count, accent: catMeta?.accent || 'amber' });
    }
    return map;
  }, [podcasts.categories, sortedEpisodes]);

  const filteredEpisodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortedEpisodes.filter((ep) => {
      if (selectedCategory !== 'all' && ep.Category !== selectedCategory) {
        return false;
      }
      if (q) {
        const hay = `${ep.Episode_ID} ${ep.Title_TH} ${ep.Hosts} ${ep.Category} ${ep.Excerpt} ${ep.Key_Themes} ${ep.Tags.join(' ')} ${ep.Source_Post_IDs.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sortedEpisodes, selectedCategory, query]);

  const spotlightEpisode = filteredEpisodes[0] || sortedEpisodes[0];

  const handleCategorySelect = (cat: string, buttonEl?: HTMLButtonElement | null) => {
    runViewTransition(() => {
      setSelectedCategory(cat);
      if (cat === 'all') {
        setSearchParams({}, { replace: true });
      } else {
        setSearchParams({ category: cat }, { replace: true });
      }
    });
    if (buttonEl && typeof buttonEl.scrollIntoView === 'function') {
      buttonEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  return (
    <main className="pb-14">
      {/* 1. MANGA RADIO / PODCAST HUB HERO */}
      <section className="gongshare-hero-backdrop border-b-[2.5px] border-[var(--panel-border)]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-9 sm:px-6 lg:grid-cols-12 lg:py-12">
          {/* Left Masthead */}
          <div className="lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Link
                to="/"
                className="comic-badge-ink inline-flex items-center gap-1.5 rounded-[3px] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>กลับหน้าบทความ</span>
              </Link>
              <span className="comic-caption px-3 py-1 font-mono-label text-[11px] uppercase">
                <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GONGSHARE AUDIO HUB · PODCAST SERIES 01</span>
              </span>
            </div>

            <h1 className="headline-hero text-[var(--ink-primary)]">
              Blog เสียงอากงแชร์{' '}
              <span className="comic-marker-highlight">ครบ {sortedEpisodes.length} ตอน</span>
            </h1>

            <p className="mt-3.5 max-w-2xl text-base leading-[1.8] text-[var(--ink-secondary)]">
              ชวนฟังบทสนทนาอบอุ่นจาก <strong>อากงชัย</strong> กับสองหลาน{' '}
              <strong>น้องภีม &amp; น้องมิวนิค</strong> สรุปครบทั้ง{' '}
              <strong>{podcasts.totalSourcePosts || blogs.totalPublished} บทความ</strong>{' '}
              ครอบคลุมทั้ง <strong>6 หมวดหมู่</strong> ฟังสบายๆ ตอนละ 2–4 นาที พร้อมลิงก์อ่านบทความต้นทางครบทุกตอน
            </p>

            {/* Quick Stats Strip */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs font-bold">
              <span className="manga-panel-sm inline-flex items-center gap-1.5 bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--ink-primary)]">
                <Headphones className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                <span>{sortedEpisodes.length} ตอนพร้อมฟัง</span>
              </span>
              <span className="manga-panel-sm inline-flex items-center gap-1.5 bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--ink-primary)]">
                <BookOpen className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                <span>เชื่อมครบ {podcasts.totalSourcePosts || 122} บทความ</span>
              </span>
              <span className="manga-panel-sm inline-flex items-center gap-1.5 bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--ink-primary)]">
                <Sparkles className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                <span>6 หมวดหมู่ครบชุด</span>
              </span>
            </div>
          </div>

          {/* Right Transparent Manga Cartoon Header Illustration */}
          <div className="flex items-center justify-center lg:col-span-5 lg:justify-end">
            <img
              src="/brand/headers/header-podcast.webp"
              alt="ภาพการ์ตูนลายเส้น Blog เสียงอากงชัยกับน้องภีมและน้องมิวนิค"
              width={916}
              height={643}
              fetchPriority="high"
              decoding="async"
              className="manga-header-art max-h-[250px] w-auto max-w-full object-contain sm:max-h-[290px]"
            />
          </div>
        </div>
      </section>

      {/* 2. SPOTLIGHT EPISODE + CATEGORY FILTER BAR (6 CATEGORIES + SEARCH) */}
      <section aria-labelledby="podcast-list-heading" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        {spotlightEpisode && (
          <div className="manga-page-sheet mb-7 p-3.5 sm:p-4">
            <div className="mb-2.5 flex items-center justify-between border-b-2 border-[var(--panel-border)] pb-1.5 font-mono-label text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
              <span>ON AIR // {spotlightEpisode.Episode_ID} · ตอนแนะนำพร้อมฟัง</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                READY TO LISTEN
              </span>
            </div>

            <Link
              to={`/podcast/${spotlightEpisode.Slug}`}
              className="group grid items-center gap-4 md:grid-cols-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
            >
              <div className="relative aspect-video overflow-hidden border-[2.5px] border-stone-950 bg-amber-50 md:col-span-4 lg:col-span-3">
                <img
                  src={getCoverImageUrl(spotlightEpisode.Cover_Image_Url, 960)}
                  alt={spotlightEpisode.Title_TH}
                  width={960}
                  height={540}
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
                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <span className="manga-slash-badge bg-amber-300 px-2 py-0.5 font-mono-label text-[10px] font-black text-stone-950">
                    <span>{spotlightEpisode.Episode_ID}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 border-2 border-stone-950 bg-white px-2 py-0.5 font-mono-label text-[10px] font-extrabold text-stone-950">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {spotlightEpisode.Duration_Est}
                  </span>
                </div>
              </div>

              <div className="md:col-span-8 lg:col-span-9">
                <p className="font-display text-base leading-snug font-bold text-[var(--ink-primary)] group-hover:text-[var(--accent-amber-ink)] sm:text-lg">
                  {spotlightEpisode.Title_TH}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="flex -space-x-1.5">
                      {getHostAvatars(spotlightEpisode.Hosts).map((av) => (
                        <img
                          key={av.name}
                          src={av.src}
                          alt={av.name}
                          width={22}
                          height={22}
                          className="h-5.5 w-5.5 rounded-full border border-[var(--panel-border)] object-cover"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                      {spotlightEpisode.Hosts}
                    </span>
                  </div>
                  <span className="rounded border-2 border-stone-950 bg-amber-400 px-3 py-1 text-xs font-black text-stone-950 shadow-[2px_2px_0_#15120f] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
                    เปิดฟังทันที ▸
                  </span>
                </div>
              </div>
            </Link>
          </div>
        )}

        <div className="manga-panel mb-7 p-4 sm:p-5">
          {/* Horizontally scrollable on mobile, wraps cleanly on desktop so all 6 categories are visible */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono-label text-[11px] font-bold tracking-wider text-[var(--accent-amber-ink)] uppercase">
              FILTER BY CATEGORY · กรองตาม 6 หมวดหมู่
            </p>
            <p className="font-mono-label text-xs font-bold text-[var(--ink-muted)]">
              แสดง {filteredEpisodes.length} / {sortedEpisodes.length} ตอน
            </p>
          </div>

          <div
            ref={filterRailRef}
            role="group"
            aria-label="กรองตอนพอดแคสต์ตามหมวดหมู่"
            className="no-scrollbar flex snap-x snap-proximity items-center gap-2 overflow-x-auto pb-2 lg:flex-wrap lg:overflow-visible"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === 'all'}
              onClick={(e) => handleCategorySelect('all', e.currentTarget)}
              className={`relative inline-flex shrink-0 snap-start cursor-pointer items-center gap-2 rounded-[3px] border-2 border-[var(--panel-border)] px-3.5 py-2 text-xs font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 sm:text-sm ${
                selectedCategory === 'all'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-[3px_3px_0_var(--accent-amber)] underline decoration-2 underline-offset-4'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[2px_2px_0_var(--ink-shadow-color)] hover:bg-[var(--accent-amber-soft)]'
              }`}
            >
              {selectedCategory === 'all' && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              <span>ทั้งหมด</span>
              <span className="font-mono-label text-xs opacity-80">({sortedEpisodes.length})</span>
            </button>

            {SIX_CATEGORIES.map((cat) => {
              const meta = categoryCounts.get(cat) || { count: 0, accent: 'amber' as const };
              const accent = getAccentClasses(meta.accent);
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={(e) => handleCategorySelect(cat, e.currentTarget)}
                  className={`relative inline-flex shrink-0 snap-start cursor-pointer items-center gap-1.5 rounded-[3px] border-2 border-[var(--panel-border)] px-3 py-2 text-xs font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 sm:text-sm ${
                    active
                      ? `${accent.pillBg} shadow-[3px_3px_0_var(--ink-shadow-color)] underline decoration-2 underline-offset-4`
                      : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] shadow-[2px_2px_0_var(--ink-shadow-color)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {active ? (
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className={`h-2 w-2 shrink-0 rounded-full border border-black/25 ${accent.dot}`} aria-hidden="true" />
                  )}
                  <span>{cat}</span>
                  <span className="font-mono-label text-xs opacity-80">({meta.count})</span>
                </button>
              );
            })}
          </div>

          {/* Search input */}
          <div className="relative mt-3">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาตอนพอดแคสต์ ชื่อเรื่อง ผู้ดำเนินรายการ แท็ก หรือรหัสบทความ (เช่น AI, SpaceX, GNG-001, EP.08)..."
              aria-label="ค้นหาตอนพอดแคสต์ Gongshare"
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
        </div>

        {/* Section Heading */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-xs font-bold text-[var(--accent-amber-ink)] uppercase">
              // PODCAST EPISODE INDEX · เรียงจากตอนล่าสุด
            </p>
            <h2 id="podcast-list-heading" className="headline-section text-[var(--ink-primary)]">
              {selectedCategory === 'all'
                ? `รวมทุกตอน Blog เสียง (${filteredEpisodes.length} ตอน)`
                : `หมวด: ${selectedCategory} (${filteredEpisodes.length} ตอน)`}
            </h2>
          </div>

          {(selectedCategory !== 'all' || query.trim()) && (
            <button
              type="button"
              onClick={() => {
                handleCategorySelect('all');
                setQuery('');
              }}
              className="cursor-pointer text-xs font-bold text-[var(--accent-amber-ink)] underline underline-offset-2"
            >
              แสดงครบทั้ง {sortedEpisodes.length} ตอน
            </button>
          )}
        </div>

        {/* Episode Grid */}
        {filteredEpisodes.length === 0 ? (
          <div className="manga-panel px-6 py-14 text-center">
            <img
              src="/brand/avatar-ahgong.webp"
              alt="อากงชัย"
              width={68}
              height={68}
              className="comic-badge-ink mx-auto mb-3 h-17 w-17 rounded-[4px] object-cover"
            />
            <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
              ไม่พบตอนพอดแคสต์ที่ตรงกับเงื่อนไขครับหลานเอ๊ย
            </p>
            <button
              type="button"
              onClick={() => {
                handleCategorySelect('all');
                setQuery('');
              }}
              className="comic-badge-ink mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-amber-400 px-4 py-2 text-xs font-bold text-stone-950"
            >
              แสดงครบทั้ง {sortedEpisodes.length} ตอน
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEpisodes.map((ep, idx) => (
              <PodcastCard key={ep.Episode_ID} episode={ep} priority={idx === 0 && !spotlightEpisode} />
            ))}
          </div>
        )}
      </section>

      {/* 3. MANGA × COMIC SOCIAL FEED COMPANION BANNER */}
      {socialFeed && socialFeed.data.length > 0 && (
        <section aria-label="การ์ตูนข่าว 3 ช่องประกอบพอดแคสต์" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
          <div className="social-feed-backdrop manga-panel flex flex-col justify-between gap-5 p-5 sm:p-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-[4px] border-2 border-[var(--panel-border)] bg-rose-500 px-2.5 py-0.5 font-mono-label text-[10.5px] font-black text-white shadow-[2px_2px_0_var(--ink-shadow-color)]">
                <Newspaper className="h-3 w-3" aria-hidden="true" />
                <span>70% MANGA × 30% COMIC · SOCIAL FEED</span>
              </span>
              <h2 className="font-display mt-2 text-lg font-bold text-[var(--ink-primary)] sm:text-xl">
                อ่านสรุปข่าวรายวันแบบการ์ตูน 3 ช่องจบ ประกอบการฟังพอดแคสต์อากงแชร์
              </h2>
              <p className="mt-1 text-xs leading-[1.75] text-[var(--ink-secondary)] sm:text-sm">
                อัปเดตการ์ตูนข่าว 3 ช่องสไตล์มังงะ × คอมิก อ่านสนุกใน 1 นาที เชื่อมครบทั้ง 6 หมวดหมู่ของ Blog เสียง
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                to={
                  selectedCategory !== 'all'
                    ? `/feed?category=${encodeURIComponent(selectedCategory)}`
                    : '/feed'
                }
                className="comic-badge-ink inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-black text-stone-950 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300"
              >
                <Newspaper className="h-4 w-4" aria-hidden="true" />
                <span>เปิดดู Social Feed ({socialFeed.count} แผ่น) ▸</span>
              </Link>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
