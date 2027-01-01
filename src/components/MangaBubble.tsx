import type { DialogueMood } from '../types';
import { InlineRichText } from './InlineRichText';

interface MangaBubbleProps {
  speaker: 'ahgong' | 'pheem' | 'munich';
  mood?: DialogueMood;
  text: string;
  compact?: boolean;
}

const SPEAKER_CONFIG = {
  ahgong: {
    name: 'อากงชัย · 70 ปี',
    role: 'คุณปู่นักเล่าเรื่อง',
    avatar: '/brand/avatar-ahgong.webp',
    side: 'left' as const,
    nameTagBg: 'bg-amber-400 text-stone-950',
    panelTint: 'bg-amber-200/70',
    sfxDefault: '💡 เล่าเห็นภาพ!',
  },
  pheem: {
    name: 'น้องภีม · 5 ขวบ',
    role: 'หลานชายสายลุย!',
    avatar: '/brand/avatar-pheem.webp',
    side: 'right' as const,
    nameTagBg: 'bg-sky-400 text-stone-950',
    panelTint: 'bg-sky-200/70',
    sfxDefault: '⚡ เอ๊ะ!? ทำไมล่ะ!',
  },
  munich: {
    name: 'น้องมิวนิค · 5 ขวบ',
    role: 'หลานชายช่างฝัน ✦',
    avatar: '/brand/avatar-munich.webp',
    side: 'right' as const,
    nameTagBg: 'bg-rose-500 text-white',
    panelTint: 'bg-rose-200/70',
    sfxDefault: '✨ ชวนฝันอนาคต!',
  },
};

function getSfxLabel(speaker: 'ahgong' | 'pheem' | 'munich', mood?: DialogueMood, text = '') {
  if (speaker === 'ahgong') {
    if (/หลานรัก|ข้อคิด|จำไว้นะ/.test(text)) return '🌟 ข้อคิดอากง';
    if (/หัวเราะ|ยิ้ม/.test(text)) return '🍵 อากงยิ้มเล่า';
    return '💡 อากงเฉลย!';
  }
  if (speaker === 'pheem') {
    if (mood === 'shout' || /โอ้โห|ว้าว|!/.test(text)) return '💥 โอ้โห!!';
    return '⚡ สงสัยจัง!?';
  }
  if (/อนาคต|เมืองไทย/.test(text)) return '✨ อนาคตไทย!';
  if (/\?/.test(text)) return '💭 ช่างถาม ✦';
  return '💭 ช่างสังเกต ✦';
}

/**
 * Creative Manga & Comic Speech Bubble (フキダシ):
 * - Ah-Gong (Left): Double-rim oval manga storyteller fukidashi + curved S-hook SVG tail
 * - Pheem (Right): Action polygon comic shout balloon + spiky yellow starburst SFX + zig-zag lightning SVG tail
 * - Munich (Right): Puffy cloud wonder balloon + twinkling manga sparkles + trailing thought circles (O o ·) SVG tail
 */
export function MangaBubble({ speaker, mood = 'warm', text, compact = false }: MangaBubbleProps) {
  const cfg = SPEAKER_CONFIG[speaker];
  const isRight = cfg.side === 'right' && !compact;
  const sfx = getSfxLabel(speaker, mood, text);

  return (
    <aside
      aria-label={`บทสนทนาของ ${cfg.name}`}
      className={`dialogue-callout my-7 flex items-start gap-3 sm:gap-4 ${
        isRight ? 'flex-row-reverse sm:pl-8' : 'flex-row sm:pr-6'
      }`}
    >
      {/* Manga Koma Character Portrait Cut-In (with speedlines & corner SFX dot) */}
      <div className="relative shrink-0 pt-1">
        <div
          className={`manga-speedlines relative h-15 w-15 overflow-hidden border-[2.5px] border-[var(--panel-border)] shadow-[3px_3px_0_var(--ink-shadow-color)] sm:h-17 sm:w-17 ${cfg.panelTint} ${
            speaker === 'ahgong'
              ? 'rounded-[6px]'
              : speaker === 'pheem'
                ? '-rotate-2 rounded-[3px]'
                : 'rotate-2 rounded-2xl'
          }`}
        >
          <img
            src={cfg.avatar}
            alt={cfg.name}
            width={68}
            height={68}
            loading="lazy"
            className="h-full w-full scale-105 object-cover"
          />
        </div>
      </div>

      {/* Distinct Creative Fukidashi Balloon per Character */}
      <div className="relative min-w-0 flex-1 pt-2">
        {/* Floating Tilted Comic Nameplate Overlapping Top Border */}
        <div
          className={`absolute -top-1.5 z-10 flex items-center gap-1.5 ${
            isRight ? 'right-4 flex-row-reverse' : 'left-4'
          }`}
        >
          <span
            className={`inline-block border-2 border-stone-950 px-2.5 py-0.5 text-[11px] font-extrabold tracking-tight shadow-[2px_2px_0_#15120f] ${
              isRight ? 'rotate-1' : '-rotate-1'
            } ${cfg.nameTagBg}`}
          >
            {cfg.name}
          </span>

          {/* Expressive Manga/Comic SFX Reaction Sticker! */}
          {speaker === 'pheem' ? (
            /* Spiky Comic Burst Tag for Pheem */
            <span className="relative inline-flex -rotate-2 items-center rounded-[2px] border-2 border-stone-950 bg-amber-300 px-2 py-0.5 font-mono-label text-[10px] font-black text-stone-950 shadow-[2px_2px_0_#15120f]">
              {sfx}
            </span>
          ) : (
            <span className="hidden rounded-full border-2 border-[var(--panel-border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-primary)] shadow-[1.5px_1.5px_0_var(--ink-shadow-color)] sm:inline-block">
              {sfx}
            </span>
          )}
        </div>

        {/* SVG Manga Tail connecting balloon directly to character portrait */}
        {speaker === 'ahgong' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 28 28"
            className="pointer-events-none absolute top-6 -left-[19px] z-10 h-6 w-6 overflow-visible"
          >
            {/* Curved classic manga S-tail pointing left */}
            <path
              d="M 24 4 C 14 6, 8 11, 1 18 C 11 19, 18 17, 24 19 Z"
              fill="var(--accent-amber-soft)"
              stroke="var(--panel-border)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Cover seam line */}
            <path d="M 23.5 5.5 L 23.5 17.8" stroke="var(--accent-amber-soft)" strokeWidth="3.5" />
          </svg>
        )}

        {speaker === 'pheem' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 32 28"
            className={`pointer-events-none absolute top-6 z-10 h-6 w-7 overflow-visible ${
              isRight ? '-right-[22px]' : '-left-[22px] -scale-x-100'
            }`}
          >
            {/* Dynamic comic zig-zag lightning shout tail pointing right */}
            <path
              d="M 2 4 L 16 7 L 13 12 L 30 16 L 11 18 L 14 13 L 2 19 Z"
              fill="var(--accent-sky-soft)"
              stroke="var(--panel-border)"
              strokeWidth="2.4"
              strokeLinejoin="miter"
            />
            <path d="M 2.5 5.5 L 2.5 17.5" stroke="var(--accent-sky-soft)" strokeWidth="3.5" />
          </svg>
        )}

        {speaker === 'munich' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 34 28"
            className={`pointer-events-none absolute top-6 z-10 h-6 w-8 overflow-visible ${
              isRight ? '-right-[26px]' : '-left-[26px] -scale-x-100'
            }`}
          >
            {/* Dreamy manga wonder bubble trail (O o ·) */}
            <circle
              cx="8"
              cy="12"
              r="5.5"
              fill="var(--accent-coral-soft)"
              stroke="var(--panel-border)"
              strokeWidth="2.3"
            />
            <circle
              cx="20"
              cy="15"
              r="3.6"
              fill="var(--accent-coral-soft)"
              stroke="var(--panel-border)"
              strokeWidth="2.1"
            />
            <circle
              cx="29"
              cy="18"
              r="2.1"
              fill="var(--accent-coral-soft)"
              stroke="var(--panel-border)"
              strokeWidth="1.9"
            />
          </svg>
        )}

        {/* Balloon Content Box */}
        <div
          className={`relative overflow-hidden px-5 pt-5 pb-4 ${
            speaker === 'ahgong'
              ? 'fukidashi-oval'
              : speaker === 'pheem'
                ? 'fukidashi-burst'
                : 'fukidashi-cloud'
          }`}
        >
          {/* Decorative Manga Screentone & Comic Accents inside bubble corners */}
          <div
            aria-hidden="true"
            className="manga-halftone-fade pointer-events-none absolute top-0 left-0 h-14 w-24 opacity-55"
          />

          {speaker === 'ahgong' && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-4 bottom-1 font-display text-3xl leading-none font-black text-amber-500/25 select-none"
            >
              ❞
            </span>
          )}

          {speaker === 'pheem' && (
            /* Comic Spiky Impact Lines in corner */
            <svg
              aria-hidden="true"
              viewBox="0 0 40 40"
              className="pointer-events-none absolute right-1.5 bottom-1.5 h-7 w-7 text-sky-500/30"
            >
              <path
                d="M38 20 L26 22 L35 32 L23 26 L24 38 L18 27 L8 35 L14 23 L2 22 L14 17 L6 7 L18 14 L21 2 L24 14 L36 8 L27 18 Z"
                fill="currentColor"
              />
            </svg>
          )}

          {speaker === 'munich' && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-4 bottom-2 text-base leading-none text-rose-500/40 select-none"
            >
              ✦ ✧
            </span>
          )}

          <p className="relative z-1 !mb-0 text-[0.98em] leading-[1.82] font-medium text-[var(--ink-primary)]">
            <InlineRichText text={text} />
          </p>
        </div>
      </div>
    </aside>
  );
}
