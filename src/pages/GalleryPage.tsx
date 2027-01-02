import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Images,
  Maximize2,
  Search,
  Share2,
  X,
} from 'lucide-react';
import type { GalleryDataset, GalleryImage, GalleryMonthSummary } from '../types';
import { formatThaiDate, formatThaiMonth, getCoverImageUrl } from '../lib/format';

interface GalleryPageProps {
  gallery: GalleryDataset;
}

type OrientationFilter = 'all' | 'landscape' | 'portrait';

function useMasonryColumns(orientation: OrientationFilter): number {
  const getCount = useCallback(() => {
    if (typeof window === 'undefined') return 3;
    if (orientation === 'portrait' && window.matchMedia('(min-width: 1280px)').matches) return 4;
    if (window.matchMedia('(min-width: 1024px)').matches) return 3;
    if (window.matchMedia('(min-width: 640px)').matches) return 2;
    return 1;
  }, [orientation]);

  const [cols, setCols] = useState<number>(getCount);

  useEffect(() => {
    setCols(getCount());
    const queries = [
      window.matchMedia('(min-width: 640px)'),
      window.matchMedia('(min-width: 1024px)'),
      window.matchMedia('(min-width: 1280px)'),
    ];
    const onChange = () => setCols(getCount());
    for (const mq of queries) mq.addEventListener('change', onChange);
    return () => {
      for (const mq of queries) mq.removeEventListener('change', onChange);
    };
  }, [getCount]);

  return cols;
}

function distributeMasonryColumns(
  items: GalleryImage[],
  columnCount: number
): Array<Array<{ item: GalleryImage; originalIdx: number }>> {
  const safeCols = Math.max(1, columnCount);
  const columns: Array<Array<{ item: GalleryImage; originalIdx: number }>> = Array.from(
    { length: safeCols },
    () => []
  );
  const heights = new Array<number>(safeCols).fill(0);

  items.forEach((item, originalIdx) => {
    // Shortest-column placement keeps top items left-to-right and balances mixed portrait/landscape cards
    let targetCol = 0;
    for (let c = 1; c < safeCols; c += 1) {
      if (heights[c] < heights[targetCol]) targetCol = c;
    }
    columns[targetCol].push({ item, originalIdx });
    // Estimated relative card height (image ratio + text footer)
    heights[targetCol] += item.orientation === 'portrait' ? 2.1 : 1.15;
  });

  return columns;
}

function deriveMonths(items: GalleryImage[], provided?: GalleryMonthSummary[]): GalleryMonthSummary[] {
  if (provided && provided.length > 0) return provided;
  const map = new Map<string, { monthKey: string; count: number; latestDate: string; dates: Set<string> }>();
  for (const item of items) {
    const date = item.eventDate || item.dateFolder || '';
    const monthKey = item.monthKey || (date.length >= 7 ? date.slice(0, 7) : 'อื่นๆ');
    if (!map.has(monthKey)) {
      map.set(monthKey, { monthKey, count: 0, latestDate: date, dates: new Set() });
    }
    const entry = map.get(monthKey)!;
    entry.count += 1;
    if (date) {
      entry.dates.add(date);
      if (!entry.latestDate || date > entry.latestDate) entry.latestDate = date;
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.monthKey.localeCompare(a.monthKey))
    .map((m) => ({
      monthKey: m.monthKey,
      count: m.count,
      latestDate: m.latestDate,
      dates: Array.from(m.dates).sort((a, b) => b.localeCompare(a)),
    }));
}

export function GalleryPage({ gallery }: GalleryPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const selectedMonth = searchParams.get('month') || 'all';
  const [orientation, setOrientation] = useState<OrientationFilter>('all');
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const masonryCols = useMasonryColumns(orientation);
  const allItems = useMemo(() => gallery.data || [], [gallery.data]);
  const months = useMemo(() => deriveMonths(allItems, gallery.months), [allItems, gallery.months]);

  useEffect(() => {
    const monthLabel = selectedMonth !== 'all' ? ` · ${formatThaiMonth(selectedMonth)}` : '';
    document.title = `แกลเลอรีภาพเหตุการณ์สำคัญ${monthLabel} | อากงแชร์ (Gongshare)`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [selectedMonth]);

  // Open lightbox directly if navigated via /gallery#<imageId>
  useEffect(() => {
    const hashId = location.hash ? decodeURIComponent(location.hash.slice(1)) : '';
    if (hashId && allItems.some((item) => item.id === hashId)) {
      setActiveId(hashId);
    }
  }, [location.hash, allItems]);

  const monthFiltered = useMemo(() => {
    if (selectedMonth === 'all') return allItems;
    return allItems.filter((item) => {
      const mKey = item.monthKey || (item.eventDate || item.dateFolder || '').slice(0, 7);
      return mKey === selectedMonth;
    });
  }, [allItems, selectedMonth]);

  const landscapeCount = useMemo(
    () => monthFiltered.filter((i) => i.orientation !== 'portrait').length,
    [monthFiltered]
  );
  const portraitCount = useMemo(
    () => monthFiltered.filter((i) => i.orientation === 'portrait').length,
    [monthFiltered]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return monthFiltered.filter((item) => {
      const itemOrientation = item.orientation === 'portrait' ? 'portrait' : 'landscape';
      if (orientation !== 'all' && itemOrientation !== orientation) return false;
      if (!q) return true;
      const dateStr = item.eventDate || item.dateFolder || '';
      const thaiDate = formatThaiDate(dateStr).toLowerCase();
      const thaiMonth = formatThaiMonth(item.monthKey || dateStr.slice(0, 7)).toLowerCase();
      return (
        item.caption.toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        dateStr.toLowerCase().includes(q) ||
        thaiDate.includes(q) ||
        thaiMonth.includes(q)
      );
    });
  }, [monthFiltered, orientation, query]);

  const groupedByMonth = useMemo(() => {
    const map = new Map<string, GalleryImage[]>();
    for (const item of filteredItems) {
      const date = item.eventDate || item.dateFolder || '';
      const mKey = item.monthKey || (date.length >= 7 ? date.slice(0, 7) : 'อื่นๆ');
      if (!map.has(mKey)) map.set(mKey, []);
      map.get(mKey)!.push(item);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([monthKey, items]) => ({
        monthKey,
        label: formatThaiMonth(monthKey),
        items,
      }));
  }, [filteredItems]);

  // Lightbox active item (look in filteredItems first, fallback to allItems for deep-links)
  const lightboxPool = useMemo(() => {
    if (!activeId) return filteredItems;
    if (filteredItems.some((i) => i.id === activeId)) return filteredItems;
    return allItems;
  }, [activeId, filteredItems, allItems]);

  const activeIndex = useMemo(
    () => (activeId ? lightboxPool.findIndex((i) => i.id === activeId) : -1),
    [activeId, lightboxPool]
  );
  const activeItem = activeIndex >= 0 ? lightboxPool[activeIndex] : null;

  const closeLightbox = useCallback(() => {
    setActiveId(null);
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      if (lightboxPool.length === 0 || activeIndex < 0) return;
      const nextIdx = (activeIndex + delta + lightboxPool.length) % lightboxPool.length;
      setActiveId(lightboxPool[nextIdx].id);
    },
    [lightboxPool, activeIndex]
  );

  // Sync native <dialog> open/close state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeItem) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeItem]);

  // Native close event + Safari light-dismiss fallback + Arrow keys
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      closeLightbox();
    };
    dialog.addEventListener('close', handleClose);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!dialog.open) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      }
    };
    dialog.addEventListener('keydown', handleKeyDown);

    let removeFallback: (() => void) | null = null;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      removeFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('keydown', handleKeyDown);
      if (removeFallback) removeFallback();
    };
  }, [closeLightbox, stepLightbox]);

  const handleSelectMonth = (monthKey: string) => {
    if (monthKey === 'all') {
      searchParams.delete('month');
    } else {
      searchParams.set('month', monthKey);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleCopyLink = async (id?: string) => {
    const url = id
      ? `${window.location.origin}/gallery#${encodeURIComponent(id)}`
      : window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id || 'page');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const latestDate = gallery.dateFolder || allItems[0]?.eventDate || allItems[0]?.dateFolder || '';

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Top Breadcrumb & Back Link */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--panel-border)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:bg-[var(--accent-amber-soft)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>กลับหน้าแรกอากงแชร์</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopyLink()}
            className="comic-badge-ink inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
          >
            {copiedId === 'page' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>คัดลอกลิงก์แล้ว</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>แชร์หน้าแกลเลอรี</span>
              </>
            )}
          </button>

          {gallery.folderUrl && (
            <a
              href={gallery.folderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="comic-badge-ink inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-amber-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent-amber-ink)] hover:bg-amber-300 hover:text-stone-950"
            >
              <span>โฟลเดอร์ Google Drive</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Hero Masthead Banner */}
      <section className="manga-panel manga-screentone mb-8 overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="comic-caption mb-3 px-3 py-1 text-xs">
              <Images className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>แกลเลอรีเหตุการณ์สำคัญประจำเดือน · ซิงก์สดจาก Google Drive</span>
            </span>
            <h1 className="font-display text-2xl leading-tight font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
              รวมภาพเหตุการณ์สำคัญประจำเดือน
            </h1>
            <p className="mt-2.5 text-sm leading-[1.8] text-[var(--ink-secondary)] sm:text-base">
              บันทึกภาพความเคลื่อนไหวสำคัญของไทยและโลก ทั้งเทคโนโลยี พลังงานสะอาด อวกาศ
              และสังคมเศรษฐกิจ เรียงลำดับตามเดือนพร้อมระบุวันที่เกิดเหตุการณ์ชัดเจน คลิกที่ภาพเพื่อขยายดูรายละเอียดเต็มจอได้ทันที
            </p>
          </div>

          {/* Summary Stat Chips */}
          <div className="flex flex-wrap gap-2.5">
            <div className="comic-badge-ink rounded-xl bg-amber-300 px-3.5 py-2 text-stone-950">
              <p className="font-mono-label text-[10px] font-bold uppercase opacity-80">ภาพทั้งหมด</p>
              <p className="font-display text-lg leading-tight font-bold">
                {allItems.length} เหตุการณ์
              </p>
            </div>
            <div className="comic-badge-ink rounded-xl bg-[var(--bg-surface)] px-3.5 py-2 text-[var(--ink-primary)]">
              <p className="font-mono-label text-[10px] font-bold text-[var(--ink-muted)] uppercase">
                รวมบันทึก
              </p>
              <p className="font-display text-lg leading-tight font-bold">{months.length} เดือน</p>
            </div>
            {latestDate && (
              <div className="comic-badge-ink rounded-xl bg-[var(--bg-surface)] px-3.5 py-2 text-[var(--ink-primary)]">
                <p className="font-mono-label text-[10px] font-bold text-[var(--ink-muted)] uppercase">
                  อัปเดตล่าสุด
                </p>
                <p className="font-display text-lg leading-tight font-bold">
                  {formatThaiDate(latestDate)}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Filter & Search Bar */}
      <section
        aria-label="ตัวกรองแกลเลอรีเหตุการณ์ประจำเดือน"
        className="manga-panel-sm mb-8 space-y-4 rounded-2xl bg-[var(--bg-surface)] p-4 sm:p-5"
      >
        {/* Row 1: Month Selector Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-bold text-[var(--ink-muted)]">
            <Calendar className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            <span>เลือกเดือน:</span>
          </span>

          <button
            type="button"
            onClick={() => handleSelectMonth('all')}
            aria-pressed={selectedMonth === 'all'}
            className={`cursor-pointer rounded-lg border-2 px-3 py-1 text-xs font-bold transition-all ${
              selectedMonth === 'all'
                ? 'border-[var(--panel-border)] bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-[2px_2px_0_var(--accent-amber)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:border-[var(--panel-border)] hover:text-[var(--ink-primary)]'
            }`}
          >
            ทุกเดือน ({allItems.length})
          </button>

          {months.map((m) => {
            const active = selectedMonth === m.monthKey;
            return (
              <button
                key={m.monthKey}
                type="button"
                onClick={() => handleSelectMonth(m.monthKey)}
                aria-pressed={active}
                className={`cursor-pointer rounded-lg border-2 px-3 py-1 text-xs font-bold transition-all ${
                  active
                    ? 'border-[var(--panel-border)] bg-amber-400 text-stone-950 shadow-[2px_2px_0_var(--ink-shadow-color)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:border-[var(--panel-border)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {formatThaiMonth(m.monthKey)} ({m.count})
              </button>
            );
          })}
        </div>

        {/* Row 2: Orientation Filter + Search Input */}
        <div className="flex flex-col gap-3 border-t border-dashed border-[var(--border-subtle)] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="กรองตามสัดส่วนภาพ">
            <button
              type="button"
              onClick={() => setOrientation('all')}
              aria-pressed={orientation === 'all'}
              className={`cursor-pointer rounded-lg border-2 px-3 py-1.5 text-xs font-bold transition-all ${
                orientation === 'all'
                  ? 'border-[var(--panel-border)] bg-amber-300 text-stone-950'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--panel-border)]'
              }`}
            >
              ทั้งหมด ({monthFiltered.length})
            </button>
            <button
              type="button"
              onClick={() => setOrientation('landscape')}
              aria-pressed={orientation === 'landscape'}
              className={`cursor-pointer rounded-lg border-2 px-3 py-1.5 text-xs font-bold transition-all ${
                orientation === 'landscape'
                  ? 'border-[var(--panel-border)] bg-sky-300 text-stone-950'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--panel-border)]'
              }`}
            >
              แนวนอน 16:9 ({landscapeCount})
            </button>
            <button
              type="button"
              onClick={() => setOrientation('portrait')}
              aria-pressed={orientation === 'portrait'}
              className={`cursor-pointer rounded-lg border-2 px-3 py-1.5 text-xs font-bold transition-all ${
                orientation === 'portrait'
                  ? 'border-[var(--panel-border)] bg-rose-300 text-stone-950'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--panel-border)]'
              }`}
            >
              แนวตั้ง ({portraitCount})
            </button>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาเหตุการณ์ หรือวันที่..."
              aria-label="ค้นหาภาพเหตุการณ์สำคัญ"
              className="w-full rounded-xl border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] py-1.5 pr-8 pl-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="ล้างคำค้นหา"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Monthly Event Sections */}
      {groupedByMonth.length === 0 ? (
        <div className="manga-panel-sm rounded-2xl bg-[var(--bg-surface)] px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
            ไม่พบภาพเหตุการณ์ที่ตรงกับตัวกรองนี้
          </p>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
            ลองล้างคำค้นหาหรือเลือกดูเหตุการณ์ทั้งหมด
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOrientation('all');
              handleSelectMonth('all');
            }}
            className="comic-badge-ink mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-black text-stone-950 hover:bg-amber-300"
          >
            แสดงภาพเหตุการณ์ทั้งหมด
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {groupedByMonth.map((group) => (
            <section key={group.monthKey} aria-labelledby={`month-heading-${group.monthKey}`}>
              {/* Month Timeline Header */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--panel-border)] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="comic-badge-ink inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-300 text-stone-950">
                    <Calendar className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2
                      id={`month-heading-${group.monthKey}`}
                      className="font-display text-xl font-bold text-[var(--ink-primary)] sm:text-2xl"
                    >
                      {group.label}
                    </h2>
                    <p className="text-xs font-semibold text-[var(--ink-muted)]">
                      บันทึกเหตุการณ์สำคัญประจำเดือน
                    </p>
                  </div>
                </div>
                <span className="font-mono-label rounded-lg border-2 border-[var(--panel-border)] bg-[var(--accent-amber-soft)] px-3 py-1 text-xs font-black text-[var(--accent-amber-ink)]">
                  {group.items.length} เหตุการณ์สำคัญ
                </span>
              </div>

              {/* Balanced Masonry Layout — displays both portrait & landscape photos uncropped */}
              <div
                className="grid items-start gap-5"
                style={{ gridTemplateColumns: `repeat(${masonryCols}, minmax(0, 1fr))` }}
              >
                {distributeMasonryColumns(group.items, masonryCols).map((colItems, colIdx) => (
                  <div key={`${group.monthKey}-col-${colIdx}`} className="flex min-w-0 flex-col gap-5">
                    {colItems.map(({ item, originalIdx }) => {
                      const isPortrait = item.orientation === 'portrait';
                      const dateLabel = formatThaiDate(item.eventDate || item.dateFolder);

                      return (
                        <article
                          key={item.id}
                          id={`event-${item.id}`}
                          className="manga-panel-sm group flex flex-col overflow-hidden rounded-2xl bg-[var(--bg-surface)] transition-transform duration-200 hover:-translate-y-1"
                        >
                          <button
                            type="button"
                            onClick={() => setActiveId(item.id)}
                            aria-label={`เปิดดูภาพเต็ม: ${item.caption}${dateLabel ? ` วันที่ ${dateLabel}` : ''}`}
                            className="relative block w-full cursor-pointer overflow-hidden border-b-2 border-[var(--panel-border)] bg-stone-950 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
                          >
                            <div className="relative w-full overflow-hidden">
                              <img
                                src={getCoverImageUrl(item.url, 1080)}
                                alt={item.caption}
                                width={isPortrait ? 720 : 1080}
                                height={isPortrait ? 1280 : 608}
                                loading={originalIdx < 3 ? undefined : 'lazy'}
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  const img = e.currentTarget;
                                  if (!img.dataset.fallback) {
                                    img.dataset.fallback = '1';
                                    img.src = '/brand/gongshare-hero-bangkok.webp';
                                  }
                                }}
                                className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
                              />

                              {/* Subtle bottom readability gradient */}
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-stone-950/65 to-transparent"
                              />

                              {/* Top-Left Prominent Thai Event Date Badge */}
                              <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 border-2 border-stone-950 bg-amber-300 px-2.5 py-0.5 text-[11px] font-black text-stone-950 shadow-[2px_2px_0_#15120f]">
                                <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>{dateLabel || 'ไม่ระบุวันที่'}</span>
                              </span>

                              {/* Top-Right Orientation Pill */}
                              <span
                                className={`absolute top-2.5 right-2.5 rounded border border-stone-950/80 px-2 py-0.5 font-mono-label text-[10px] font-black shadow-xs ${
                                  isPortrait
                                    ? 'bg-rose-400 text-stone-950'
                                    : 'bg-sky-300 text-stone-950'
                                }`}
                              >
                                {isPortrait ? 'แนวตั้ง' : '16:9'}
                              </span>

                              {/* Bottom-Right Expand Cue */}
                              <span className="absolute right-2.5 bottom-2 inline-flex items-center gap-1 rounded bg-stone-950/80 px-2 py-0.5 text-[10px] font-bold text-white opacity-90 transition-opacity group-hover:opacity-100">
                                <Maximize2 className="h-3 w-3" aria-hidden="true" />
                                <span>ดูเต็มจอ</span>
                              </span>
                            </div>
                          </button>

                          {/* Card Text Content */}
                          <div className="flex flex-1 flex-col p-4">
                            <h3 className="font-display text-base leading-snug font-bold text-[var(--ink-primary)]">
                              <button
                                type="button"
                                onClick={() => setActiveId(item.id)}
                                className="cursor-pointer text-left transition-colors hover:text-[var(--accent-amber-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
                              >
                                {item.caption}
                              </button>
                            </h3>

                            {item.summary && (
                              <p className="mt-2 line-clamp-2 flex-1 text-xs leading-[1.7] text-[var(--ink-secondary)]">
                                {item.summary}
                              </p>
                            )}

                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[var(--border-subtle)] pt-2.5 text-[11px] font-bold">
                              <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                                <Calendar className="h-3 w-3 text-amber-600" aria-hidden="true" />
                                <span>{dateLabel}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveId(item.id)}
                                className="inline-flex cursor-pointer items-center gap-0.5 text-[var(--accent-amber-ink)] hover:underline"
                              >
                                <span>เปิดภาพ</span>
                                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Native <dialog> Lightbox Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="gallery-lightbox-title"
        className="gongshare-modal"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        {activeItem && (
          <div className="manga-page-sheet max-h-[92dvh] overflow-y-auto overscroll-contain p-4 sm:p-5">
            {/* Modal Header */}
            <div className="mb-3.5 flex items-start justify-between gap-3 border-b-2 border-[var(--panel-border)] pb-3">
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 border-2 border-stone-950 bg-amber-300 px-2.5 py-0.5 text-[11px] font-black text-stone-950 shadow-[2px_2px_0_#15120f]">
                    <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{formatThaiDate(activeItem.eventDate || activeItem.dateFolder)}</span>
                  </span>
                  <span className="font-mono-label rounded border border-[var(--panel-border)] bg-[var(--bg-surface-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-secondary)]">
                    ภาพ {activeIndex + 1} / {lightboxPool.length}
                  </span>
                  <span className="rounded border border-[var(--panel-border)] bg-[var(--bg-surface-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-muted)]">
                    {activeItem.orientation === 'portrait' ? 'แนวตั้ง' : 'แนวนอน 16:9'}
                  </span>
                </div>
                <h2
                  id="gallery-lightbox-title"
                  className="font-display text-lg leading-snug font-bold text-[var(--ink-primary)] sm:text-xl"
                >
                  {activeItem.caption}
                </h2>
              </div>

              <form method="dialog" className="shrink-0">
                <button
                  type="submit"
                  autoFocus
                  aria-label="ปิดหน้าต่างดูภาพเต็ม"
                  className="comic-badge-ink inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:bg-amber-300 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
                >
                  <X className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
              </form>
            </div>

            {/* Full-Resolution Uncropped Image Stage */}
            <div className="relative overflow-hidden border-[2.5px] border-stone-950 bg-stone-950">
              <div className="flex max-h-[62dvh] min-h-[240px] items-center justify-center">
                <img
                  src={getCoverImageUrl(activeItem.url, 1080)}
                  alt={activeItem.caption}
                  referrerPolicy="no-referrer"
                  className="max-h-[62dvh] w-auto max-w-full object-contain"
                />
              </div>

              {lightboxPool.length > 1 && (
                <div className="pointer-events-none absolute inset-y-0 right-2 left-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="ภาพเหตุการณ์ก่อนหน้า"
                    className="pointer-events-auto inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-stone-950 bg-white/95 text-stone-950 shadow-[2px_2px_0_#15120f] transition-transform hover:scale-105 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="ภาพเหตุการณ์ถัดไป"
                    className="pointer-events-auto inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-stone-950 bg-white/95 text-stone-950 shadow-[2px_2px_0_#15120f] transition-transform hover:scale-105 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {/* Event Summary & Actions Footer */}
            <div className="mt-4 space-y-3">
              {activeItem.summary && (
                <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm leading-[1.75] text-[var(--ink-secondary)]">
                  {activeItem.summary}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-[var(--panel-border)] pt-3">
                <p className="text-xs font-semibold text-[var(--ink-muted)]">
                  เดือน{formatThaiMonth(activeItem.monthKey || (activeItem.eventDate || activeItem.dateFolder || '').slice(0, 7))}
                  {' · '}กดลูกศรซ้าย/ขวาเพื่อเปลี่ยนภาพ
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(activeItem.id)}
                    className="comic-badge-ink inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
                  >
                    {copiedId === activeItem.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>คัดลอกลิงก์แล้ว</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>คัดลอกลิงก์ภาพนี้</span>
                      </>
                    )}
                  </button>

                  <a
                    href={activeItem.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="comic-badge-ink inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-black text-stone-950 hover:bg-amber-300"
                  >
                    <span>เปิดต้นฉบับใน Drive</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
