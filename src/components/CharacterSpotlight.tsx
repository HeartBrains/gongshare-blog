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
    bubbleBgVar: string;
    bubbleClass: string;
    badge: string;
    ring: string;
    sfx: string;
    stripColor: string;
  }
> = {
  ahgong: {
    bubbleBgVar: 'var(--accent-amber-soft)',
    bubbleClass: 'bg-[var(--accent-amber-soft)]',
    badge: 'bg-amber-400 text-stone-950 border-stone-950',
    ring: 'shadow-[6px_6px_0_#d97706]',
    sfx: 'เล่าเก่ง!',
    stripColor: 'bg-amber-400',
  },
  pheem: {
    bubbleBgVar: 'var(--accent-sky-soft)',
    bubbleClass: 'bg-[var(--accent-sky-soft)]',
    badge: 'bg-sky-400 text-stone-950 border-stone-950',
    ring: 'shadow-[6px_6px_0_#0284c7]',
    sfx: 'ช่างถาม!',
    stripColor: 'bg-sky-400',
  },
  munich: {
    bubbleBgVar: 'var(--accent-coral-soft)',
    bubbleClass: 'bg-[var(--accent-coral-soft)]',
    badge: 'bg-rose-500 text-white border-stone-950',
    ring: 'shadow-[6px_6px_0_#e11d48]',
    sfx: 'ช่างฝัน!',
    stripColor: 'bg-rose-500',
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
          <span className="comic-caption mb-2 rounded-md px-3 py-1 font-mono-label text-[11px] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CAST PROFILES · 3 ตัวละครประจำเล่ม</span>
          </span>
          <h2 id="cast-heading" className="headline-section text-[var(--ink-primary)]">
            เปิดวงคุยบ้านอากง — เรื่องยากแค่ไหน ก็เล่าให้หลาน 5 ขวบฟังจนร้อง “ว้าว!”
          </h2>
        </div>

        {activeCharacterId && onSelectCharacter && (
          <button
            type="button"
            onClick={() => onSelectCharacter(null)}
            className="comic-badge-ink cursor-pointer rounded-lg bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]"
          >
            แสดงทุกตัวละคร ✕
          </button>
        )}
      </div>

      {/* 3-Panel Manga Cast Strip */}
      <div className="grid gap-5 md:grid-cols-3">
        {characters.map((ch) => {
          const style = CHAR_STYLES[ch.id];
          const isSelected = activeCharacterId === ch.id;
          return (
            <div
              key={ch.id}
              className={`manga-panel relative flex flex-col overflow-hidden rounded-xl transition-all duration-200 ${
                isSelected ? `-translate-x-0.5 -translate-y-0.5 ${style.ring}` : ''
              }`}
            >
              {/* Top Color Accent Strip (30% Comic pop) */}
              <div className={`h-2 w-full border-b-2 border-[var(--panel-border)] ${style.stripColor}`} />

              <div className="manga-screentone flex flex-1 flex-col p-5">
                <div className="flex items-start gap-3.5">
                  <div className="dialogue-avatar-frame h-[76px] w-[76px]">
                    <img
                      src={ch.avatar}
                      alt={ch.nameTh}
                      width={76}
                      height={76}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-label text-[10px] font-bold text-[var(--ink-muted)]">
                        {ch.characterId}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${style.badge}`}
                      >
                        {ch.age} · {style.sfx}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                      {ch.nameTh}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-[var(--ink-muted)]">
                      {ch.role}
                    </p>
                  </div>
                </div>

                {/* Authentic Manga Speech Bubble (pointing up to portrait!) */}
                <p
                  style={{ ['--cast-bubble-bg' as string]: style.bubbleBgVar }}
                  className={`cast-speech-bubble mt-4 px-3.5 py-2.5 text-sm leading-relaxed font-semibold text-[var(--ink-primary)] ${style.bubbleClass}`}
                >
                  {ch.catchphrase}
                </p>

                <p className="mt-3 flex-1 rounded-lg bg-[var(--bg-surface)]/85 p-2.5 text-xs leading-[1.7] text-[var(--ink-secondary)]">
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
                          className="rounded border border-[var(--panel-border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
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
                      className={`comic-badge-ink cursor-pointer rounded-lg px-3 py-1 text-xs font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 ${
                        isSelected
                          ? style.badge
                          : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]'
                      }`}
                    >
                      {isSelected ? 'กำลังกรองหมวดนี้ ✓' : 'อ่านสไตล์นี้ →'}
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
