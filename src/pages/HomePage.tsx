import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  Sparkles,
  X,
  Youtube,
  Clock,
  BookOpen,
} from 'lucide-react';
import type { BlogsDataset, GongsharePost } from '../types';
import { formatThaiDate, getAccentClasses, getCoverImageUrl, runViewTransition } from '../lib/format';
import { StoryCard } from '../components/StoryCard';
import { CharacterSpotlight } from '../components/CharacterSpotlight';

interface HomePageProps {
  dataset: BlogsDataset;
  onSync: () => Promise<void>;
  syncing: boolean;
}

type SortMode = 'latest' | 'oldest' | 'featured';
type ArchiveView = 'grid' | 'list';

const INITIAL_ARCHIVE_COUNT = 18;

export function HomePage({ dataset, onSync, syncing }: HomePageProps) {
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [selectedCharacter, setSelectedCharacter] = useState<string | null>(null);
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
    const activeChar = selectedCharacter
      ? dataset.characters.find((c) => c.id === selectedCharacter)
      : null;

    let list = dataset.data.filter((p) => {
      if (selectedChannel !== 'all' && p.Source_ID !== selectedChannel) return false;
      if (activeChar && !activeChar.pillars.includes(p.Source_ID)) return false;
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
  }, [dataset.data, dataset.characters, selectedChannel, selectedCharacter, query, sortMode]);

  const handleChannelChange = (id: string) => {
    runViewTransition(() => {
      setSelectedChannel(id);
      setSelectedCharacter(null);
      setVisibleCount(INITIAL_ARCHIVE_COUNT);
    });
  };

  const handleCharacterSelect = (charId: string | null) => {
    runViewTransition(() => {
      setSelectedCharacter(charId);
      setSelectedChannel('all');
      setVisibleCount(INITIAL_ARCHIVE_COUNT);
    });
    if (charId) {
      archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollFeatured = (dir: -1 | 1) => {
    const el = featuredRailRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 380, behavior: 'smooth' });
  };

  const isFiltering =
    selectedChannel !== 'all' || selectedCharacter !== null || query.trim().length > 0;

  return (
    <main>
      {/* 1. MANGA × COMIC HERO SPREAD (70% Manga Editorial Layout × 30% Comic Panel Pop) */}
      <section className="gongshare-hero-backdrop border-b-2 border-[var(--panel-border)]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
          {/* Left Editorial Masthead & Comic Filter Pills */}
          <div className="lg:col-span-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="comic-caption rounded-md px-3 py-1 font-mono-label text-[11px] uppercase">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>VOL.01 · GONGSHARE STORY STREAM</span>
              </span>
              <span className="font-mono-label rounded-md border-2 border-[var(--panel-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)]">
                {dataset.totalPublished} ตอน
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
              ถ่ายทอดผ่านบทสนทนาอบอุ่นสไตล์การ์ตูนระหว่าง <strong>อากงชัย (70 ปี)</strong> กับ{' '}
              <strong>น้องภีม &amp; น้องมิวนิค (5 ขวบ)</strong> — อ่านง่าย สนุก จบใน 5 นาที
            </p>

            {/* Comic Channel Filter Rail */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleChannelChange('all')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border-2 border-[var(--panel-border)] px-4 py-2 text-sm font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 ${
                  selectedChannel === 'all' && !selectedCharacter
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
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[var(--panel-border)] px-3 py-1.5 text-sm font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 ${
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

          {/* Right Multi-Panel Manga/Comic Page Spread (3 authentic inked panels!) */}
          <div className="lg:col-span-6">
            <div className="manga-panel rounded-2xl bg-[var(--bg-surface)] p-3">
              {/* Main Top Manga Panel with dedicated Comic Narrator Header Strip */}
              <div className="overflow-hidden rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-surface-warm)]">
                <div className="border-b-2 border-[var(--panel-border)] bg-amber-300 px-3 py-1.5 text-[11px] font-bold text-stone-950 sm:text-xs">
                  ฉากที่ 01 · “ดูสิหลานเอ๊ย เมืองไทยในอนาคตกำลังจะล้ำแค่ไหน!”
                </div>
                <img
                  src="/brand/gongshare-hero-bangkok.webp"
                  alt="อากงชัย น้องภีม และน้องมิวนิค ดูโฮโลแกรมเมืองไทยแห่งอนาคต"
                  width={1344}
                  height={756}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              {/* Bottom Two Side-by-Side Manga Sub-Panels */}
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <div className="relative overflow-hidden rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-surface-soft)]">
                  <img
                    src="/brand/gongshare-hero-sofa.webp"
                    alt="มุมโซฟาเล่าเรื่องบ้านอากง"
                    width={672}
                    height={378}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <span className="absolute bottom-1.5 left-1.5 rounded border border-stone-950 bg-white/95 px-2 py-0.5 text-[10px] font-bold text-stone-950">
                    มุมโซฟาเล่าเรื่อง
                  </span>
                </div>

                <div className="relative overflow-hidden rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-surface-soft)]">
                  <img
                    src="/brand/gongshare-cast-lineup.webp"
                    alt="ตัวละครหลัก อากงชัย น้องภีม น้องมิวนิค"
                    width={672}
                    height={378}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <span className="absolute bottom-1.5 left-1.5 rounded border border-stone-950 bg-sky-300/95 px-2 py-0.5 text-[10px] font-bold text-stone-950">
                    3 ตัวละครหลัก!
                  </span>
                </div>
              </div>

              {/* Bottom Manga Issue Footer Strip */}
              <div className="mt-2.5 flex items-center justify-between gap-2 border-t-2 border-[var(--panel-border)] pt-2.5 px-1">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-stone-950 bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full border border-stone-950 bg-sky-400" />
                  <span className="h-2.5 w-2.5 rounded-full border border-stone-950 bg-rose-500" />
                  <span className="font-mono-label ml-1 text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                    MANGA × COMIC EDITION
                  </span>
                </div>
                <span className="font-mono-label text-xs font-bold text-[var(--ink-primary)]">
                  {dataset.totalPublished} CHAPTERS
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED TANKOBON SPOTLIGHT STRIP */}
      {!isFiltering && featuredPosts.length > 0 && (
        <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="comic-caption rounded-md px-3 py-1 font-mono-label text-[11px] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>FEATURED PICKS</span>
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
                className="comic-badge-ink inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollFeatured(1)}
                aria-label="เลื่อนดูเรื่องเด่นถัดไป"
                className="comic-badge-ink inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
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
              const chCode = post.Post_ID.replace(/^GNG-/, 'CH.');
              return (
                <article
                  key={post.Post_ID}
                  className="story-card group relative w-[300px] shrink-0 snap-start overflow-hidden rounded-xl sm:w-[360px]"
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
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="font-mono-label rounded border-2 border-stone-950 bg-amber-300 px-2 py-0.5 text-[10px] font-bold text-stone-950 shadow-[2px_2px_0_#181411]">
                        {chCode}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border-2 border-stone-950 bg-white/95 px-2 py-0.5 text-[10px] font-bold text-stone-950 shadow-[2px_2px_0_#181411]">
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

      {/* 3. MEET THE 3D CAST (Manga 3-Panel Profile Strip with Speech Bubbles) */}
      <CharacterSpotlight
        characters={dataset.characters}
        sources={dataset.sources}
        activeCharacterId={selectedCharacter}
        onSelectCharacter={handleCharacterSelect}
      />

      {/* 4. LATEST EDITION 3-COLUMN COMIC PANEL GRID */}
      {!isFiltering && (
        <section aria-labelledby="latest-heading" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="comic-caption mb-2 rounded-md px-3 py-1 font-mono-label text-[11px] uppercase">
                LATEST ISSUE · อัปเดต {formatThaiDate(latestDate)}
              </span>
              <h2 id="latest-heading" className="headline-section text-[var(--ink-primary)]">
                ตอนใหม่ล่าสุดจากบ้านอากง ({latestPosts.length} เรื่อง)
              </h2>
            </div>

            <a
              href="#archive"
              className="comic-badge-ink inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]"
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

      {/* 5. FULL MANGA CHAPTER INDEX & SEARCH ARCHIVE */}
      <section
        id="archive"
        ref={archiveSectionRef}
        aria-labelledby="archive-heading"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6"
      >
        {/* Ink-Framed Search & Filter Bar */}
        <div className="manga-panel mb-6 rounded-xl p-4">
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
                className="w-full rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] py-2.5 pr-10 pl-10 text-sm font-medium text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-amber-500 focus:outline-none"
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
                className="inline-flex rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] p-1 text-xs font-bold"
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
                    className={`cursor-pointer rounded-md px-3 py-1.5 transition-colors ${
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
                className="inline-flex rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] p-1"
              >
                <button
                  type="button"
                  onClick={() => setArchiveView('list')}
                  aria-label="แสดงแบบสารบัญตอน"
                  title="แบบสารบัญตอน (Manga Chapter List)"
                  className={`cursor-pointer rounded-md p-1.5 ${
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
                  aria-label="แสดงแบบการ์ดคอมิก"
                  title="แบบการ์ด 3 คอลัมน์"
                  className={`cursor-pointer rounded-md p-1.5 ${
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
                className="comic-badge-ink inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)] disabled:opacity-60"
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
                    setSelectedCharacter(null);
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
              // CHAPTER INDEX · สารบัญเรื่องเล่าทั้งหมด
            </p>
            <h2 id="archive-heading" className="headline-section text-[var(--ink-primary)]">
              คลังบทความอากงแชร์ครบทุกตอน
            </h2>
          </div>
          <p className="font-mono-label rounded border border-[var(--panel-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)]">
            แสดง {Math.min(visibleCount, filteredPosts.length)} / {filteredPosts.length} ตอน
          </p>
        </div>

        {/* Empty State */}
        {filteredPosts.length === 0 ? (
          <div className="manga-panel rounded-2xl px-6 py-14 text-center">
            <img
              src="/brand/avatar-ahgong.webp"
              alt="อากงชัย"
              width={68}
              height={68}
              className="comic-badge-ink mx-auto mb-3 h-17 w-17 rounded-xl object-cover"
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
              className="manga-panel-sm inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--bg-surface)] px-6 py-3 text-sm font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]"
            >
              <span>
                เปิดหน้าถัดไป (+{Math.min(18, filteredPosts.length - visibleCount)} จาก{' '}
                {filteredPosts.length - visibleCount} ตอนที่เหลือ)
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
      className="story-card group flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:p-5"
      style={{ viewTransitionName: `row-${post.Post_ID.toLowerCase()}` }}
    >
      {/* Manga Chapter Number Stamp */}
      <div className="hidden w-12 shrink-0 flex-col items-center justify-center rounded-lg border-2 border-[var(--panel-border)] bg-[var(--accent-amber-soft)] py-2 text-center sm:flex">
        <span className="font-mono-label text-[9px] font-bold tracking-wider text-[var(--accent-amber-ink)] uppercase">
          EP
        </span>
        <span className="font-mono-label text-lg leading-none font-bold text-[var(--ink-primary)]">
          {num}
        </span>
      </div>

      {/* Crisp Ink-Bordered 16:9 Thumbnail Panel */}
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-surface-soft)] sm:w-44">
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
          <span className="font-mono-label rounded border border-[var(--panel-border)] bg-[var(--bg-surface-soft)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]">
            {post.Post_ID}
          </span>
          <Link
            to={`/channel/${post.Source_ID}`}
            className={`inline-flex items-center gap-1.5 rounded-md border border-[var(--panel-border)] px-2 py-0.5 font-bold ${accent.pillBg}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
            {post.Source_Short}
          </Link>
          {post.Featured && (
            <span className="rounded border border-stone-950 bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
              ★ PICK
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
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)] transition-colors hover:border-[var(--panel-border)] hover:bg-[var(--accent-amber-soft)] hover:text-[var(--accent-amber-ink)]"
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
