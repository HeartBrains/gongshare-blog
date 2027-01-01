import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Images } from 'lucide-react';
import type { GalleryDataset, GalleryImage } from '../types';
import { formatThaiDate, formatThaiMonth, getCoverImageUrl } from '../lib/format';

interface HeroGalleryCarouselProps {
  gallery: GalleryDataset | null;
  totalPublished: number;
}

const FALLBACK_GALLERY: GalleryImage[] = [
  {
    id: '1LXcNqRLDBPZffqi48ncZHZ167D0WHm9I',
    name: '01_H_WatArun_Drone_LightShow_2027.jpg',
    caption: 'โดรนแปรอักษรและแสงสีวัดอรุณ ต้อนรับปีใหม่ 2027',
    summary: 'การแสดงโดรนแปรอักษรและแสงสีเสียงริมแม่น้ำเจ้าพระยา ณ วัดอรุณราชวราราม ต้อนรับศักราชใหม่ 2570',
    dateFolder: '2027-01-01',
    eventDate: '2027-01-01',
    monthKey: '2027-01',
    orientation: 'landscape',
    url: 'https://lh3.googleusercontent.com/d/1LXcNqRLDBPZffqi48ncZHZ167D0WHm9I',
    driveUrl: 'https://drive.google.com/file/d/1LXcNqRLDBPZffqi48ncZHZ167D0WHm9I/view',
  },
  {
    id: '1Q028nMeiWWwgXQ3Mk4G1IZuLZorvOaPn',
    name: '02_H_EGAT_FloatingSolar_CleanEnergy_2027.jpg',
    caption: 'โซลาร์ลอยน้ำ กฟผ. พลังงานสะอาด 2027',
    summary: 'โครงการโซลาร์เซลล์ลอยน้ำไฮบริด กฟผ. ขยายกำลังผลิตพลังงานสะอาดเสริมความมั่นคงไฟฟ้าไทย',
    dateFolder: '2027-01-01',
    eventDate: '2027-01-01',
    monthKey: '2027-01',
    orientation: 'landscape',
    url: 'https://lh3.googleusercontent.com/d/1Q028nMeiWWwgXQ3Mk4G1IZuLZorvOaPn',
    driveUrl: 'https://drive.google.com/file/d/1Q028nMeiWWwgXQ3Mk4G1IZuLZorvOaPn/view',
  },
  {
    id: '1juSqoOT53aRwm17Qj7ctuWmyLTYC943h',
    name: '03_H_Thailand_EV_MadeInThailand_2027.jpg',
    caption: 'รถยนต์ไฟฟ้า Made in Thailand 2027',
    summary: 'สายการผลิตรถยนต์ไฟฟ้าและแบตเตอรี่ในประเทศไทยเดินเครื่องเต็มกำลัง สู่ฐานการผลิต EV แห่งอาเซียน',
    dateFolder: '2027-01-01',
    eventDate: '2027-01-01',
    monthKey: '2027-01',
    orientation: 'landscape',
    url: 'https://lh3.googleusercontent.com/d/1juSqoOT53aRwm17Qj7ctuWmyLTYC943h',
    driveUrl: 'https://drive.google.com/file/d/1juSqoOT53aRwm17Qj7ctuWmyLTYC943h/view',
  },
  {
    id: '1v9Gjx3ulQANeovMElgzoLBTHiKMErJLx',
    name: '04_H_Quadrantids_MeteorShower_2027.jpg',
    caption: 'ฝนดาวตกควอดแรนติดส์ 2027',
    summary: 'ปรากฏการณ์ฝนดาวตกควอดแรนติดส์ชุดแรกของปี 2570 สว่างไสวบนท้องฟ้าฤดูหนาวของประเทศไทย',
    dateFolder: '2027-01-01',
    eventDate: '2027-01-01',
    monthKey: '2027-01',
    orientation: 'landscape',
    url: 'https://lh3.googleusercontent.com/d/1v9Gjx3ulQANeovMElgzoLBTHiKMErJLx',
    driveUrl: 'https://drive.google.com/file/d/1v9Gjx3ulQANeovMElgzoLBTHiKMErJLx/view',
  },
  {
    id: '1_2H1kEgM_NqCqPfuCHg7Ec_HBYG8KPAj',
    name: '05_H_AI_DataCenter_GreenGrid_2027.jpg',
    caption: 'AI Data Center & โครงข่ายไฟฟ้าสีเขียว 2027',
    summary: 'ศูนย์ข้อมูล AI ยุคใหม่เชื่อมต่อโครงข่ายไฟฟ้าสีเขียว รองรับการเติบโตของเศรษฐกิจดิจิทัลไทย',
    dateFolder: '2027-01-01',
    eventDate: '2027-01-01',
    monthKey: '2027-01',
    orientation: 'landscape',
    url: 'https://lh3.googleusercontent.com/d/1_2H1kEgM_NqCqPfuCHg7Ec_HBYG8KPAj',
    driveUrl: 'https://drive.google.com/file/d/1_2H1kEgM_NqCqPfuCHg7Ec_HBYG8KPAj/view',
  },
];

export function HeroGalleryCarousel({ gallery, totalPublished }: HeroGalleryCarouselProps) {
  const items = useMemo(() => {
    const raw = gallery?.data?.length ? gallery.data : FALLBACK_GALLERY;
    const landscape = raw.filter((item) => item.orientation !== 'portrait');
    return (landscape.length >= 3 ? landscape : raw).slice(0, 5);
  }, [gallery]);

  const totalEvents = gallery?.total ?? gallery?.data?.length ?? items.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const goToSlide = useCallback(
    (index: number, announce = true) => {
      const el = trackRef.current;
      if (!el || items.length === 0) return;
      const clamped = ((index % items.length) + items.length) % items.length;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
      setActiveIdx(clamped);
      if (announce) {
        const item = items[clamped];
        const dateLabel = formatThaiDate(item?.eventDate || item?.dateFolder);
        setStatusMessage(
          `ภาพเหตุการณ์ที่ ${clamped + 1} จาก ${items.length}${dateLabel ? ` วันที่ ${dateLabel}` : ''}: ${item?.caption || ''}`
        );
      }
    },
    [items]
  );

  // Sync activeIdx on manual swipe / scroll
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!el.clientWidth) return;
        const idx = Math.min(
          items.length - 1,
          Math.max(0, Math.round(el.scrollLeft / el.clientWidth))
        );
        setActiveIdx(idx);
      });
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [items.length]);

  // Gentle auto-advance (respects reduced motion, pauses on hover/focus)
  useEffect(() => {
    if (items.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = setInterval(() => {
      if (!pausedRef.current) {
        setActiveIdx((prev) => {
          const next = (prev + 1) % items.length;
          const el = trackRef.current;
          if (el) {
            el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
          }
          return next;
        });
      }
    }, 5500);

    return () => clearInterval(timer);
  }, [items.length]);

  const activeItem = items[activeIdx] || items[0];
  const activeDate = activeItem?.eventDate || activeItem?.dateFolder || gallery?.dateFolder || '';
  const activeMonthKey = activeItem?.monthKey || (activeDate ? activeDate.slice(0, 7) : '');

  return (
    <div
      className="manga-page-sheet relative p-3 sm:p-4"
      aria-roledescription="carousel"
      aria-label="ภาพเหตุการณ์สำคัญประจำเดือนจากแกลเลอรีอากงแชร์"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      onFocusCapture={() => {
        pausedRef.current = true;
      }}
      onBlurCapture={() => {
        pausedRef.current = false;
      }}
    >
      {/* Top Margin Header — Monthly Major Events (100% Thai) */}
      <div className="mb-2 flex items-center justify-between gap-2 border-b-2 border-[var(--panel-border)] pb-1.5 text-[11px] font-bold text-[var(--ink-muted)]">
        <Link
          to="/gallery"
          className="inline-flex min-w-0 items-center gap-1.5 text-[var(--ink-primary)] transition-colors hover:text-[var(--accent-amber-ink)]"
        >
          <Images className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
          <span className="truncate">
            ภาพเหตุการณ์สำคัญ{activeMonthKey ? ` · ${formatThaiMonth(activeMonthKey)}` : 'ประจำเดือน'}
          </span>
        </Link>
        <span className="font-mono-label shrink-0 rounded border border-[var(--panel-border)] bg-amber-300 px-1.5 py-0.5 text-[10px] font-black text-stone-950">
          ภาพ {activeIdx + 1} / {items.length}
        </span>
      </div>

      {/* Main 16:9 Scroll-Snap 5-Slide Carousel */}
      <div className="relative">
        <div
          ref={trackRef}
          tabIndex={0}
          role="group"
          aria-label="สไลด์ภาพเหตุการณ์สำคัญประจำเดือนล่าสุด 5 ภาพ"
          style={{ overscrollBehaviorX: 'contain', touchAction: 'manipulation' }}
          className="no-scrollbar relative flex snap-x snap-mandatory overflow-x-auto border-[2.5px] border-stone-950 bg-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
        >
          {items.map((item, idx) => {
            const eventDateLabel = formatThaiDate(item.eventDate || item.dateFolder);
            return (
              <div
                key={item.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`ภาพเหตุการณ์ที่ ${idx + 1} จาก ${items.length}${eventDateLabel ? ` วันที่ ${eventDateLabel}` : ''}: ${item.caption}`}
                className="relative aspect-video w-full shrink-0 snap-center overflow-hidden bg-stone-900"
              >
                <Link
                  to={`/gallery#${item.id}`}
                  className="group block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
                  title={`เปิดดูภาพเหตุการณ์: ${item.caption}`}
                >
                  <img
                    src={getCoverImageUrl(item.url, 1080)}
                    alt={item.caption}
                    width={1080}
                    height={608}
                    fetchPriority={idx === 0 ? 'high' : undefined}
                    loading={idx === 0 ? undefined : 'lazy'}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallback) {
                        img.dataset.fallback = '1';
                        img.src = '/brand/gongshare-hero-bangkok.webp';
                      }
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />

                  {/* Subtle bottom gradient for caption readability */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-stone-950/90 via-stone-950/45 to-transparent"
                  />

                  {/* Top-left Prominent Thai Event Date Badge */}
                  <div className="absolute top-2 left-2 inline-flex items-center gap-1.5 border-2 border-stone-950 bg-amber-300 px-2.5 py-0.5 text-[10px] font-black text-stone-950 shadow-[2px_2px_0_#15120f] sm:text-[11px]">
                    <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{eventDateLabel || 'เหตุการณ์สำคัญ'}</span>
                    <span className="font-mono-label opacity-75">
                      · #{String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Bottom Event Caption Bar */}
                  <div className="absolute right-12 bottom-2.5 left-2.5">
                    <p className="line-clamp-1 text-xs font-bold text-white drop-shadow-xs sm:text-sm">
                      {item.caption}
                    </p>
                    {item.summary && (
                      <p className="mt-0.5 hidden line-clamp-1 text-[11px] font-medium text-amber-100/90 sm:block">
                        {item.summary}
                      </p>
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Prev / Next Overlay Controls */}
        <div className="pointer-events-none absolute inset-y-0 right-2 left-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => goToSlide(activeIdx - 1)}
            aria-label="ภาพเหตุการณ์ก่อนหน้า"
            style={{ touchAction: 'manipulation' }}
            className="pointer-events-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-stone-950 bg-white/95 text-stone-950 shadow-[2px_2px_0_#15120f] transition-transform hover:scale-105 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goToSlide(activeIdx + 1)}
            aria-label="ภาพเหตุการณ์ถัดไป"
            style={{ touchAction: 'manipulation' }}
            className="pointer-events-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-stone-950 bg-white/95 text-stone-950 shadow-[2px_2px_0_#15120f] transition-transform hover:scale-105 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 5-Thumbnail Selector Strip */}
      <div
        role="group"
        aria-label="เลือกดูภาพเหตุการณ์สำคัญล่าสุด 5 ภาพ"
        className="mt-2.5 grid grid-cols-5 gap-1.5"
      >
        {items.map((item, idx) => {
          const isActive = idx === activeIdx;
          const shortDate = formatThaiDate(item.eventDate || item.dateFolder, true);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-current={isActive ? 'true' : undefined}
              aria-label={`ดูภาพที่ ${idx + 1}${shortDate ? ` วันที่ ${shortDate}` : ''}: ${item.caption}`}
              style={{ touchAction: 'manipulation' }}
              className={`group relative aspect-video cursor-pointer overflow-hidden border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] ${
                isActive
                  ? '-translate-y-0.5 border-stone-950 ring-2 ring-amber-400 shadow-[2px_2px_0_#15120f]'
                  : 'border-[var(--border-subtle)] opacity-75 hover:border-[var(--panel-border)] hover:opacity-100'
              }`}
            >
              <img
                src={getCoverImageUrl(item.url, 320)}
                alt=""
                width={160}
                height={90}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <span
                className={`absolute top-0.5 left-0.5 px-1 font-mono-label text-[9px] font-black ${
                  isActive
                    ? 'bg-amber-400 text-stone-950'
                    : 'bg-stone-950/70 text-white'
                }`}
              >
                {idx + 1}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Colophon Strip with Direct Link to Dedicated /gallery Page */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--panel-border)] px-0.5 pt-2">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 border border-stone-950 bg-amber-400" />
          <span className="h-2.5 w-2.5 shrink-0 border border-stone-950 bg-sky-400" />
          <span className="h-2.5 w-2.5 shrink-0 border border-stone-950 bg-rose-500" />
          <span className="ml-1 truncate text-[11px] font-bold text-[var(--ink-muted)]">
            {activeDate ? `${formatThaiDate(activeDate)} · ` : ''}
            {activeItem ? activeItem.caption : `รวม ${totalPublished} ตอน`}
          </span>
        </div>
        <Link
          to="/gallery"
          className="inline-flex shrink-0 items-center gap-1 rounded border border-[var(--panel-border)] bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[11px] font-black text-[var(--accent-amber-ink)] transition-colors hover:bg-amber-300 hover:text-stone-950"
        >
          <span>รวม {totalEvents} ภาพ · ดูทั้งหมด</span>
          <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>
    </div>
  );
}
