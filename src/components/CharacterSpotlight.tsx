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
  { border: string; bg: string; badge: string; ring: string }
> = {
  ahgong: {
    border: 'border-amber-500/35 hover:border-amber-500/70',
    bg: 'bg-[var(--accent-amber-soft)]',
    badge: 'bg-amber-600 text-white',
    ring: 'ring-2 ring-amber-500',
  },
  pheem: {
    border: 'border-sky-500/35 hover:border-sky-500/70',
    bg: 'bg-[var(--accent-sky-soft)]',
    badge: 'bg-sky-600 text-white',
    ring: 'ring-2 ring-sky-500',
  },
  munich: {
    border: 'border-rose-500/35 hover:border-rose-500/70',
    bg: 'bg-[var(--accent-coral-soft)]',
    badge: 'bg-rose-600 text-white',
    ring: 'ring-2 ring-rose-500',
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
    <section aria-labelledby="cast-heading" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono-label mb-1 flex items-center gap-1.5 text-xs font-medium tracking-wider text-[var(--accent-amber-ink)] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>MEET THE GONGSHARE CAST · 3 ตัวละครหลัก</span>
          </p>
          <h2 id="cast-heading" className="headline-section text-[var(--ink-primary)]">
            เรื่องยากแค่ไหน อากงชัยเล่าให้หลาน 5 ขวบฟังจนร้อง “ว้าว!”
          </h2>
        </div>

        {activeCharacterId && onSelectCharacter && (
          <button
            type="button"
            onClick={() => onSelectCharacter(null)}
            className="cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-amber-500"
          >
            แสดงทุกตัวละคร ✕
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {characters.map((ch) => {
          const style = CHAR_STYLES[ch.id];
          const isSelected = activeCharacterId === ch.id;
          return (
            <div
              key={ch.id}
              className={`flex flex-col rounded-2xl border p-5 transition-all duration-200 ${style.border} ${
                isSelected ? `${style.ring} bg-[var(--bg-surface)] shadow-md` : 'bg-[var(--bg-surface)] shadow-xs'
              }`}
            >
              <div className="flex items-start gap-4">
                <img
                  src={ch.avatar}
                  alt={ch.nameTh}
                  width={76}
                  height={76}
                  loading="lazy"
                  className="h-[72px] w-[72px] shrink-0 rounded-2xl border-2 border-[var(--border-subtle)] object-cover shadow-xs"
                />
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                      {ch.nameTh}
                    </h3>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}>
                      {ch.age}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[var(--ink-muted)]">{ch.role}</p>
                </div>
              </div>

              {/* Signature speech bubble */}
              <p className={`mt-3.5 rounded-xl px-3.5 py-2.5 text-sm leading-relaxed text-[var(--ink-primary)] ${style.bg}`}>
                {ch.catchphrase}
              </p>

              <p className="mt-3 flex-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {ch.personality}
              </p>

              {/* Pillar chips + quick filter */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {ch.pillars.slice(0, 2).map((pid) => {
                    const src = sourceMap.get(pid);
                    if (!src) return null;
                    return (
                      <Link
                        key={pid}
                        to={`/channel/${pid}`}
                        className="rounded-full bg-[var(--bg-surface-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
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
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      isSelected
                        ? style.badge
                        : 'bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] hover:bg-amber-500/15 hover:text-[var(--accent-amber-ink)]'
                    }`}
                  >
                    {isSelected ? 'กำลังกรองหมวดนี้' : 'อ่านเรื่องสไตล์นี้ →'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
