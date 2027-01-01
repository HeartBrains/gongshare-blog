import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Headphones, Sparkles, X } from 'lucide-react';
import type { GongshareCharacter, GongshareSource } from '../types';

interface FamilyProfileModalProps {
  open: boolean;
  onClose: () => void;
  characters: GongshareCharacter[];
  sources: GongshareSource[];
  totalPublished: number;
  totalPodcasts: number;
}

export function FamilyProfileModal({
  open,
  onClose,
  characters,
  sources,
  totalPublished,
  totalPodcasts,
}: FamilyProfileModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sourceMap = new Map(sources.map((s) => [s.id, s]));

  const ahgong = characters.find((c) => c.id === 'ahgong');
  const grandkids = characters.filter((c) => c.id !== 'ahgong');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Native close sync + Safari fallback for closedby="any" light dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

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
      if (removeFallback) removeFallback();
    };
  }, [onClose]);

  const handleNavigate = () => {
    dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="family-profile-title"
      className="gongshare-modal"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="manga-page-sheet max-h-[90dvh] overflow-y-auto overscroll-contain p-5 sm:p-6">
        {/* Modal Header */}
        <div className="mb-5 flex items-start justify-between gap-3 border-b-2 border-[var(--panel-border)] pb-3.5">
          <div>
            <span className="comic-caption mb-1.5 px-2.5 py-0.5 font-mono-label text-[10px] uppercase">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>GONGSHARE FAMILY DOSSIER · อากง &amp; หลานๆ</span>
            </span>
            <h1
              id="family-profile-title"
              className="font-display text-xl font-bold text-[var(--ink-primary)] sm:text-2xl"
            >
              รู้จักบ้านอากงแชร์ — อากงชัย &amp; สองหลานชาย
            </h1>
          </div>

          <form method="dialog">
            <button
              type="submit"
              autoFocus
              aria-label="ปิดหน้าต่างข้อมูลตัวละคร"
              className="comic-badge-ink inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:bg-amber-300 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* Ah-Gong Lead Card */}
        {ahgong && (
          <div className="manga-panel-sm mb-5 overflow-hidden">
            <div className="manga-speedlines flex flex-col gap-4 border-b-2 border-[var(--panel-border)] bg-amber-300/80 p-4 sm:flex-row sm:items-center">
              <img
                src={ahgong.avatar}
                alt={ahgong.nameTh}
                width={88}
                height={88}
                className="h-22 w-22 shrink-0 rounded-xl border-[2.5px] border-stone-950 bg-white object-cover shadow-[3px_3px_0_#15120f]"
              />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="border-2 border-stone-950 bg-amber-400 px-2 py-0.5 font-mono-label text-[10px] font-black text-stone-950 shadow-[2px_2px_0_#15120f]">
                    {ahgong.characterId} · {ahgong.age}
                  </span>
                  <span className="text-xs font-extrabold text-stone-900">
                    {ahgong.role}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-stone-950">
                  {ahgong.nameTh}{' '}
                  <span className="font-mono-label text-xs font-semibold text-stone-800">
                    ({ahgong.nameEn})
                  </span>
                </h2>
                <p className="mt-1 text-xs font-semibold text-stone-900 sm:text-sm">
                  {ahgong.tagline}
                </p>
              </div>
            </div>

            <div className="space-y-3 bg-[var(--bg-surface)] p-4">
              <p className="fukidashi-oval px-4 py-2.5 text-sm font-bold text-[var(--ink-primary)]">
                {ahgong.catchphrase}
              </p>
              <p className="text-xs leading-[1.75] text-[var(--ink-secondary)] sm:text-sm">
                {ahgong.personality}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="font-mono-label mr-1 text-[10px] font-bold text-[var(--ink-muted)] uppercase">
                  หมวดถนัด:
                </span>
                {ahgong.pillars.map((pid) => {
                  const src = sourceMap.get(pid);
                  if (!src) return null;
                  return (
                    <Link
                      key={pid}
                      to={`/channel/${pid}`}
                      onClick={handleNavigate}
                      className="rounded-[3px] border border-[var(--panel-border)] bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-amber-ink)] hover:bg-amber-300 hover:text-stone-950"
                    >
                      {src.shortLabel} →
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Grandchildren Section (หลานๆ) */}
        {grandkids.length > 0 && (
          <div className="mb-5">
            <div className="mb-3 flex items-center gap-2">
              <span className="font-mono-label rounded border border-[var(--panel-border)] bg-[var(--bg-surface-soft)] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[var(--ink-primary)] uppercase">
                GRANDCHILDREN · ข้อมูลหลานๆ ({grandkids.length} คน)
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {grandkids.map((kid) => {
                const isPheem = kid.id === 'pheem';
                return (
                  <div
                    key={kid.id}
                    className="manga-panel-sm flex flex-col overflow-hidden"
                  >
                    <div
                      className={`manga-speedlines flex items-center gap-3 border-b-2 border-[var(--panel-border)] p-3.5 ${
                        isPheem ? 'bg-sky-300/80' : 'bg-rose-300/80'
                      }`}
                    >
                      <img
                        src={kid.avatar}
                        alt={kid.nameTh}
                        width={64}
                        height={64}
                        className="h-16 w-16 shrink-0 rounded-xl border-2 border-stone-950 bg-white object-cover shadow-[2px_2px_0_#15120f]"
                      />
                      <div className="min-w-0">
                        <span
                          className={`inline-block border-2 border-stone-950 px-1.5 py-0.5 font-mono-label text-[10px] font-black shadow-[1.5px_1.5px_0_#15120f] ${
                            isPheem ? 'bg-sky-400 text-stone-950' : 'bg-rose-500 text-white'
                          }`}
                        >
                          {kid.characterId} · {kid.age}
                        </span>
                        <h3 className="font-display mt-1 text-base font-bold text-stone-950">
                          {kid.nameTh}{' '}
                          <span className="font-mono-label text-[11px] font-semibold text-stone-800">
                            ({kid.nameEn})
                          </span>
                        </h3>
                        <p className="text-[11px] font-bold text-stone-900">{kid.role}</p>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col gap-2.5 bg-[var(--bg-surface)] p-3.5">
                      <p
                        className={`px-3 py-2 text-xs leading-relaxed font-bold text-[var(--ink-primary)] ${
                          isPheem ? 'fukidashi-burst' : 'fukidashi-cloud'
                        }`}
                      >
                        {kid.catchphrase}
                      </p>
                      <p className="text-xs font-semibold text-[var(--ink-primary)]">
                        {kid.tagline}
                      </p>
                      <p className="flex-1 text-xs leading-[1.7] text-[var(--ink-secondary)]">
                        {kid.personality}
                      </p>
                      <div className="flex flex-wrap gap-1.5 border-t border-dashed border-[var(--border-subtle)] pt-2">
                        {kid.pillars.map((pid) => {
                          const src = sourceMap.get(pid);
                          if (!src) return null;
                          return (
                            <Link
                              key={pid}
                              to={`/channel/${pid}`}
                              onClick={handleNavigate}
                              className="rounded-[3px] border border-[var(--panel-border)] bg-[var(--bg-surface-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
                            >
                              {src.shortLabel} →
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Modal Footer Quick Stats & Podcast CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--panel-border)] pt-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span>{totalPublished} บทความ</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Headphones className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span>{totalPodcasts || 13} ตอน Podcast</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/podcast"
              onClick={handleNavigate}
              className="comic-badge-ink inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-black text-stone-950 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300"
            >
              <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ฟัง Podcast อากง &amp; หลานๆ ▸</span>
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
