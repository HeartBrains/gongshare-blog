import type { ChannelAccent } from '../types';

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

const THAI_MONTHS_FULL = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

export function formatThaiDate(isoDate?: string, shortYear = false): string {
  if (!isoDate) return '';
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return isoDate;
  const yearBE = parseInt(m[1], 10) + 543;
  const monthIdx = parseInt(m[2], 10) - 1;
  const day = parseInt(m[3], 10);
  const month = THAI_MONTHS_SHORT[monthIdx] || m[2];
  const yr = shortYear ? String(yearBE).slice(-2) : String(yearBE);
  return `${day} ${month} ${yr}`;
}

export function formatThaiMonth(monthKey?: string): string {
  if (!monthKey) return '';
  const m = monthKey.match(/^(\d{4})-(\d{2})/);
  if (!m) return monthKey;
  const yearBE = parseInt(m[1], 10) + 543;
  const monthIdx = parseInt(m[2], 10) - 1;
  const month = THAI_MONTHS_FULL[monthIdx] || m[2];
  return `${month} ${yearBE}`;
}

export function getAccentClasses(accent: ChannelAccent) {
  switch (accent) {
    case 'amber':
      return {
        dot: 'bg-amber-500',
        pillBg: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)] border-amber-500/25',
        border: 'border-amber-500/35',
        ring: 'ring-amber-500/30',
        solid: 'bg-amber-600 text-white',
      };
    case 'cobalt':
      return {
        dot: 'bg-blue-600',
        pillBg: 'bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt-ink)] border-blue-500/25',
        border: 'border-blue-500/35',
        ring: 'ring-blue-500/30',
        solid: 'bg-blue-600 text-white',
      };
    case 'sky':
      return {
        dot: 'bg-sky-500',
        pillBg: 'bg-[var(--accent-sky-soft)] text-[var(--accent-sky-ink)] border-sky-500/25',
        border: 'border-sky-500/35',
        ring: 'ring-sky-500/30',
        solid: 'bg-sky-600 text-white',
      };
    case 'rose':
      return {
        dot: 'bg-pink-600',
        pillBg: 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)] border-pink-500/25',
        border: 'border-pink-500/35',
        ring: 'ring-pink-500/30',
        solid: 'bg-pink-600 text-white',
      };
    case 'emerald':
      return {
        dot: 'bg-emerald-600',
        pillBg: 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)] border-emerald-500/25',
        border: 'border-emerald-500/35',
        ring: 'ring-emerald-500/30',
        solid: 'bg-emerald-600 text-white',
      };
    case 'coral':
    default:
      return {
        dot: 'bg-rose-600',
        pillBg: 'bg-[var(--accent-coral-soft)] text-[var(--accent-coral-ink)] border-rose-500/25',
        border: 'border-rose-500/35',
        ring: 'ring-rose-500/30',
        solid: 'bg-rose-600 text-white',
      };
  }
}

export function runViewTransition(update: () => void) {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(update);
  } else {
    update();
  }
}

export function getCoverImageUrl(url?: string, width = 960): string {
  if (!url) return '/brand/gongshare-hero-bangkok.webp';
  if (url.includes('lh3.googleusercontent.com/d/') && !url.includes('=w')) {
    return `${url}=w${width}`;
  }
  return url;
}

