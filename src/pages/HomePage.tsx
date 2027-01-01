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

  // Keyboard shortcuts: "/" focuses search, "Escape" clears search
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
      {/* 1. EDITORIAL HERO SPLIT (mirrors blog.asoulo.com Hero + 3D Character Showcase) */}
      <section className="gongshare-hero-backdrop border-b border-[var(--border-subtle)]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
          {/* Left Copy & Quick Channel Filters */}
          <div className="lg:col-span-7">
            <p className="font-mono-label mb-3 text-xs font-medium tracking-wider text-[var(--ink-muted)] uppercase">
              // STORYTELLING KNOWLEDGE HUB · GOOGLE SHEETS · {dataset.totalPublished} STORIES
            </p>
            <h1 className="headline-hero text-[var(--ink-primary)]">
              อากงเล่าเรื่องโลกและอนาคตไทย
              <br />
              ให้หลาน 5 ขวบฟัง
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-[1.8] text-[var(--ink-secondary)] sm:text-[1.08rem]">
              รวมบทความเล่าเรื่องจากสารคดี YouTube เทรนด์โลก วิทยาศาสตร์ สุขภาพ และเทคโนโลยีอนาคต
              ถ่ายทอดผ่านบทสนทนาอบอุ่นระหว่าง <strong>อากงชัย (70 ปี)</strong> กับ{' '}
              <strong>น้องภีม &amp; น้องมิวนิค (5 ขวบ)</strong> — อ่านสบายตา เข้าใจเรื่องยากใน 5 นาที
            </p>

            {/* Quick Pillar Pills (exact blog.asoulo.com pattern) */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleChannelChange('all')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  selectedChannel === 'all' && !selectedCharacter
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-sm'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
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
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-all ${
                      active
                        ? `${accent.pillBg} shadow-xs`
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${accent.dot}`} aria-hidden="true" />
                    <span>{src.shortLabel}</span>
                    <span className="font-mono-label text-xs opacity-70">{src.postCount}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 3D Character Visual Card (Gongshare signature identity) */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface-warm)]">
                <img
                  src="/brand/gongshare-hero-bangkok.webp"
                  alt="อากงชัย น้องภีม และน้องมิวนิค ดูภาพโฮโลแกรมเมืองไทยแห่งอนาคต"
                  width={1344}
                  height={756}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-500" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
                  <span className="font-mono-label ml-1 text-xs font-medium text-[var(--ink-muted)] uppercase">
                    GONGSHARE HUB
                  </span>
                </div>
                <span className="font-mono-label text-xs font-semibold text-[var(--ink-primary)]">
                  {dataset.totalPublished} ARTICLES
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED SPOTLIGHT STRIP (mirrors blog.asoulo.com top horizontal card strip) */}
      {!isFiltering && featuredPosts.length > 0 && (
        <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-[var(--accent-amber-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-amber-ink)]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>FEATURED</span>
              </span>
              <h2 id="featured-heading" className="font-display text-lg font-bold text-[var(--ink-primary)] sm:text-xl">
                เรื่องเด่นอากงแนะนำ
              </h2>
              <span className="font-mono-label text-sm text-[var(--ink-muted)]">
                ({featuredPosts.length})
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollFeatured(-1)}
                aria-label="เลื่อนดูเรื่องเด่นก่อนหน้า"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-amber-500 hover:text-[var(--ink-primary)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollFeatured(1)}
                aria-label="เลื่อนดูเรื่องเด่นถัดไป"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-amber-500 hover:text-[var(--ink-primary)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={featuredRailRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          >
            {featuredPosts.map((post) => {
              const accent = getAccentClasses(post.Source_Accent);
              return (
                <article
                  key={post.Post_ID}
                  className="story-card group relative w-[300px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[360px]"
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
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                        <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                        {post.Source_Short}
                      </span>
                      <span className="font-mono-label rounded-full bg-black/65 px-2 py-0.5 text-[11px] text-white/90 backdrop-blur-xs">
                        {post.Read_Time}
                      </span>
                    </div>
                    <div className="absolute right-3 bottom-3 left-3">
                      <h3 className="font-display line-clamp-2 text-[0.98rem] leading-[1.42] font-bold text-white drop-shadow-xs">
                        <Link to={`/blog/${post.Source_ID}/${post.Slug}`} className="card-link">
                          {post.Title_TH}
                        </Link>
                      </h3>
                      <p className="mt-1 text-[11px] text-white/80">
                        {formatThaiDate(post.Published_Date)} · {post.Post_ID}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. MEET THE 3D CHARACTERS (Ah-Gong Chai + Pheem + Munich) */}
      <CharacterSpotlight
        characters={dataset.characters}
        sources={dataset.sources}
        activeCharacterId={selectedCharacter}
        onSelectCharacter={handleCharacterSelect}
      />

      {/* 4. LATEST EDITION 3-COLUMN GRID (exact blog.asoulo.com LATEST EDITION) */}
      {!isFiltering && (
        <section aria-labelledby="latest-heading" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono-label mb-1 text-xs font-semibold tracking-wider text-[var(--accent-amber-ink)] uppercase">
                LATEST EDITION · อัปเดต {formatThaiDate(latestDate)}
              </p>
              <h2 id="latest-heading" className="headline-section text-[var(--ink-primary)]">
                เรื่องเล่าอัปเดตล่าสุดจากบ้านอากง ({latestPosts.length} เรื่อง)
              </h2>
            </div>

            <a
              href="#archive"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-amber-500"
            >
              ดูคลังทั้งหมด {dataset.totalPublished} เรื่อง ↓
            </a>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post, idx) => (
              <StoryCard key={post.Post_ID} post={post} priority={idx < 3} />
            ))}
          </div>
        </section>
      )}

      {/* 5. FULL INTERACTIVE ARCHIVE (mirrors blog.asoulo.com Search + Sort + Numbered Archive) */}
      <section
        id="archive"
        ref={archiveSectionRef}
        aria-labelledby="archive-heading"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6"
      >
        {/* Filter & Search Toolbar */}
        <div className="mb-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search input with / shortcut */}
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
                placeholder="ค้นหาเรื่องเล่า เช่น SpaceX, สุขภาพ, เศรษฐกิจไทย, ปิงปอง... (กด /)"
                aria-label="ค้นหาบทความในอากงแชร์"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pr-10 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-amber-500 focus:outline-none"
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

            {/* Sort, View Mode & Sync */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="เรียงลำดับบทความ"
                className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1 text-xs font-medium"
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
                    className={`cursor-pointer rounded-lg px-3 py-1.5 transition-colors ${
                      sortMode === mode
                        ? 'bg-[var(--bg-surface)] font-semibold text-[var(--ink-primary)] shadow-xs'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label="รูปแบบการแสดงผล"
                className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1"
              >
                <button
                  type="button"
                  onClick={() => setArchiveView('list')}
                  aria-label="แสดงแบบรายการอ่านง่าย"
                  title="แบบรายการ (สไตล์คลังบทความ)"
                  className={`cursor-pointer rounded-lg p-1.5 ${
                    archiveView === 'list'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveView('grid')}
                  aria-label="แสดงแบบการ์ด"
                  title="แบบการ์ด 3 คอลัมน์"
                  className={`cursor-pointer rounded-lg p-1.5 ${
                    archiveView === 'grid'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={onSync}
                disabled={syncing}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-amber-500 hover:text-[var(--ink-primary)] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>Sync</span>
              </button>
            </div>
          </div>

          {/* Active filter indicator */}
          {isFiltering && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
              <p className="text-[var(--ink-secondary)]">
                พบ <strong className="text-[var(--ink-primary)]">{filteredPosts.length}</strong> บทความที่ตรงเงื่อนไข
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
                className="cursor-pointer font-semibold text-[var(--accent-amber-ink)] hover:underline"
              >
                ล้างตัวกรองทั้งหมด
              </button>
            </div>
          )}
        </div>

        {/* Archive Header */}
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono-label text-xs text-[var(--ink-muted)] uppercase">
              // ARTICLE ARCHIVE
            </p>
            <h2 id="archive-heading" className="headline-section text-[var(--ink-primary)]">
              คลังบทความทั้งหมด
            </h2>
          </div>
          <p className="font-mono-label text-xs text-[var(--ink-muted)]">
            แสดง {Math.min(visibleCount, filteredPosts.length)} / {filteredPosts.length} บทความ
          </p>
        </div>

        {/* Empty State */}
        {filteredPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-14 text-center">
            <img
              src="/brand/avatar-ahgong.webp"
              alt="อากงชัย"
              width={64}
              height={64}
              className="mx-auto mb-3 h-16 w-16 rounded-full border-2 border-amber-500/40 object-cover"
            />
            <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
              ไม่พบบทความที่ตรงกับคำค้นหานี้ครับหลานเอ๊ย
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
          /* Numbered Editorial List (mirrors blog.asoulo.com 01 / 02 / 03 clean scannable archive!) */
          <div className="space-y-3.5">
            {filteredPosts.slice(0, visibleCount).map((post, idx) => (
              <ArchiveRow key={post.Post_ID} post={post} index={idx + 1} />
            ))}
          </div>
        )}

        {/* Load more button */}
        {visibleCount < filteredPosts.length && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + 18)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-3 text-sm font-semibold text-[var(--ink-primary)] shadow-xs transition-all hover:border-amber-500 hover:bg-[var(--accent-amber-soft)] hover:text-[var(--accent-amber-ink)]"
            >
              <span>
                โหลดเรื่องเล่าเพิ่มอีก ({Math.min(18, filteredPosts.length - visibleCount)} จาก{' '}
                {filteredPosts.length - visibleCount} เรื่องที่เหลือ)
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
      className="story-card group flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:p-5"
      style={{ viewTransitionName: `row-${post.Post_ID.toLowerCase()}` }}
    >
      {/* Index number */}
      <div className="hidden w-9 shrink-0 text-center sm:block">
        <span className="font-mono-label text-lg font-semibold text-[var(--ink-muted)]/70">
          {num}
        </span>
      </div>

      {/* Compact 16:9 Thumbnail */}
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-[var(--bg-surface-soft)] sm:w-44">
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

      {/* Text Content */}
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono-label font-semibold text-[var(--ink-muted)]">
            {post.Post_ID}
          </span>
          <Link
            to={`/channel/${post.Source_ID}`}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium ${accent.pillBg}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
            {post.Source_Short}
          </Link>
          {post.Featured && (
            <span className="rounded-full bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-amber-ink)]">
              ★ แนะนำ
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
            <Clock className="h-3 w-3" />
            {post.Read_Time}
          </span>
          <span className="text-[var(--ink-muted)]">{formatThaiDate(post.Published_Date)}</span>
          {post.YouTube_Source_URL && (
            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
              <Youtube className="h-3.5 w-3.5" />
              <span>YouTube</span>
            </span>
          )}
        </div>

        <h3 className="font-display text-base leading-[1.45] font-bold text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-amber-ink)] sm:text-lg">
          <Link to={href} className="card-link">
            {post.Title_TH}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-[1.7] text-[var(--ink-secondary)]">
          {post.Excerpt}
        </p>

        {/* Independent clickable tags */}
        {post.Tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {post.Tags.slice(0, 5).map((tag) => (
              <Link
                key={tag}
                to={`/tag/${encodeURIComponent(tag)}`}
                className="rounded-md bg-[var(--bg-surface-soft)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)] transition-colors hover:bg-amber-500/15 hover:text-[var(--accent-amber-ink)]"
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
