import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import type { GongshareCharacter, GongshareSource } from '../types';

interface CharacterSpotlightProps {
  characters: GongshareCharacter[];
  sources: GongshareSource[];
  activeCharacterId?: string | null;
  onSelectCharacter?: (characterId: string | null) => void;
}

const CHAR_STYLES: Record<
  GongshareCharacter['id'],
  {
    headerBg: string;
    badge: string;
    ring: string;
    sfx: string;
    panelNum: string;
  }
> = {
  ahgong: {
    headerBg: 'bg-amber-300/85',
    badge: 'bg-amber-400 text-stone-950 border-stone-950',
    ring: 'shadow-[7px_7px_0_#d97706]',
    sfx: '💡 เล่าเก่ง!',
    panelNum: 'KOMA 01',
  },
  pheem: {
    headerBg: 'bg-sky-300/85',
    badge: 'bg-sky-400 text-stone-950 border-stone-950',
    ring: 'shadow-[7px_7px_0_#0284c7]',
    sfx: '⚡ ช่างถาม!?',
    panelNum: 'KOMA 02',
  },
  munich: {
    headerBg: 'bg-rose-300/85',
    badge: 'bg-rose-500 text-white border-stone-950',
    ring: 'shadow-[7px_7px_0_#e11d48]',
    sfx: '✨ ช่างฝัน!',
    panelNum: 'KOMA 03',
  },
};

export function CharacterSpotlight({
  characters,
  sources,
  activeCharacterId,
  onSelectCharacter,
}: CharacterSpotlightProps) {
  const sourceMap = new Map(sources.map((s) => [s.id, s]));

  return (
    <section aria-labelledby="cast-heading" className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="comic-caption mb-2 px-3 py-1 font-mono-label text-[11px] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CHARACTER KOMA · 3 ตัวละครประจำเล่ม</span>
          </span>
          <h2 id="cast-heading" className="headline-section text-[var(--ink-primary)]">
            เปิดวงคุยบ้านอากง — เรื่องยากแค่ไหน ก็เล่าให้หลาน 5 ขวบฟังจนร้อง “ว้าว!”
          </h2>
        </div>

        {activeCharacterId && onSelectCharacter && (
          <button
            type="button"
            onClick={() => onSelectCharacter(null)}
            className="comic-badge-ink cursor-pointer rounded-[4px] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]"
          >
            แสดงทุกตัวละคร ✕
          </button>
        )}
      </div>

      {/* 3-Koma Manga Character Intro Strip */}
      <div className="grid gap-6 md:grid-cols-3">
        {characters.map((ch) => {
          const style = CHAR_STYLES[ch.id];
          const isSelected = activeCharacterId === ch.id;
          return (
            <div
              key={ch.id}
              className={`manga-panel relative flex flex-col overflow-hidden transition-all duration-200 ${
                isSelected ? `-translate-x-1 -translate-y-1 ${style.ring}` : ''
              }`}
            >
              {/* Slanted Manga Speedline Intro Header */}
              <div
                className={`manga-speedlines relative border-b-[2.5px] border-[var(--panel-border)] px-5 pt-4 pb-3 ${style.headerBg}`}
              >
                <span className="font-mono-label absolute top-2 right-2.5 border border-stone-950 bg-white/95 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-stone-950">
                  {style.panelNum}
                </span>

                <div className="flex items-center gap-3.5">
                  {/* Character Cut-In Portrait with Manga Frame */}
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[4px] border-[2.5px] border-stone-950 bg-white shadow-[3px_3px_0_#15120f]">
                    <img
                      src={ch.avatar}
                      alt={ch.nameTh}
                      width={80}
                      height={80}
                      loading="lazy"
                      className="h-full w-full scale-105 object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block -rotate-1 border-2 px-2 py-0.5 text-[10px] font-black shadow-[2px_2px_0_#15120f] ${style.badge}`}
                    >
                      {ch.age} · {style.sfx}
                    </span>
                    <h3 className="font-display mt-1.5 text-xl leading-tight font-bold text-stone-950">
                      {ch.nameTh}
                    </h3>
                    <p className="mt-0.5 text-xs font-bold text-stone-800">{ch.role}</p>
                  </div>
                </div>
              </div>

              {/* Manga Koma Body with Signature Creative Speech Bubble */}
              <div className="manga-screentone relative flex flex-1 flex-col p-5">
                {/* Signature Creative Bubble per Character */}
                <div className="relative mt-1">
                  {/* Upward SVG Tail */}
                  {ch.id === 'ahgong' && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 28 20"
                      className="pointer-events-none absolute -top-[15px] left-7 z-10 h-4 w-6 overflow-visible"
                    >
                      <path
                        d="M 4 18 C 6 10, 9 5, 13 1 C 15 8, 18 14, 23 18 Z"
                        fill="var(--accent-amber-soft)"
                        stroke="var(--panel-border)"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                      <path d="M 5 18 L 22 18" stroke="var(--accent-amber-soft)" strokeWidth="3.5" />
                    </svg>
                  )}

                  {ch.id === 'pheem' && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 26 18"
                      className="pointer-events-none absolute -top-[14px] left-7 z-10 h-4 w-6 overflow-visible"
                    >
                      <path
                        d="M 4 16 L 13 2 L 22 16 Z"
                        fill="var(--accent-sky-soft)"
                        stroke="var(--panel-border)"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                      <path d="M 5.5 16 L 20.5 16" stroke="var(--accent-sky-soft)" strokeWidth="3.6" />
                    </svg>
                  )}

                  {ch.id === 'munich' && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 28 22"
                      className="pointer-events-none absolute -top-[18px] left-7 z-10 h-5 w-6 overflow-visible"
                    >
                      <circle
                        cx="10"
                        cy="4"
                        r="2.4"
                        fill="var(--accent-coral-soft)"
                        stroke="var(--panel-border)"
                        strokeWidth="2"
                      />
                      <circle
                        cx="14"
                        cy="12"
                        r="4.2"
                        fill="var(--accent-coral-soft)"
                        stroke="var(--panel-border)"
                        strokeWidth="2.2"
                      />
                    </svg>
                  )}

                  <p
                    className={`px-4 py-3 text-sm leading-relaxed font-bold text-[var(--ink-primary)] ${
                      ch.id === 'ahgong'
                        ? 'fukidashi-oval'
                        : ch.id === 'pheem'
                          ? 'fukidashi-burst'
                          : 'fukidashi-cloud'
                    }`}
                  >
                    {ch.catchphrase}
                  </p>
                </div>

                <p className="mt-3.5 flex-1 rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-2.5 text-xs leading-[1.7] text-[var(--ink-secondary)]">
                  {ch.personality}
                </p>

                {/* Pillar chips + interactive filter */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[var(--border-subtle)] pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {ch.pillars.slice(0, 2).map((pid) => {
                      const src = sourceMap.get(pid);
                      if (!src) return null;
                      return (
                        <Link
                          key={pid}
                          to={`/channel/${pid}`}
                          className="rounded-[3px] border border-[var(--panel-border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
                        >
                          {src.shortLabel}
                        </Link>
                      );
                    })}
                  </div>

                  {onSelectCharacter && (
                    <button
                      type="button"
                      onClick={() => onSelectCharacter(isSelected ? null : ch.id)}
                      className={`comic-badge-ink cursor-pointer rounded-[3px] px-3 py-1 text-xs font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 ${
                        isSelected
                          ? style.badge
                          : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]'
                      }`}
                    >
                      {isSelected ? 'กำลังกรองหมวดนี้ ✓' : 'อ่านสไตล์นี้ ▸'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
