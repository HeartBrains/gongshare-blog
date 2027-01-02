import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Headphones,
  Info,
  X,
  Youtube,
} from 'lucide-react';
import type { GongsharePost, ParsedArticle } from '../types';
import { fetchArticleContent } from '../lib/data';
import { htmlToSimpleMarkdown, parseGongshareMarkdown } from '../lib/articleParser';
import { formatThaiDate, getAccentClasses, getCoverImageUrl } from '../lib/format';
import { InlineRichText } from './InlineRichText';
import { MangaBubble } from './MangaBubble';

interface SourceArticleModalProps {
  posts: GongsharePost[];
  activeIndex: number | null;
  episodeLabel?: string;
  onSelectIndex: (index: number | null) => void;
}

function extractYouTubeId(post: GongsharePost): string {
  const direct = (post.YouTube_Video_ID || '').trim();
  if (/^[a-zA-Z0-9_-]{6,15}$/.test(direct)) return direct;
  const raw = (post.YouTube_Source_URL || '').trim();
  const m = raw.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([a-zA-Z0-9_-]{6,15})/);
  return m ? m[1] : '';
}

export function SourceArticleModal({
  posts,
  activeIndex,
  episodeLabel,
  onSelectIndex,
}: SourceArticleModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  const post =
    activeIndex !== null && activeIndex >= 0 && activeIndex < posts.length
      ? posts[activeIndex]
      : null;

  const [parsed, setParsed] = useState<ParsedArticle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync native <dialog> open/close state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (post) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [post]);

  // Native close sync + Safari light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onSelectIndex(null);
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
  }, [onSelectIndex]);

  // Fetch & parse article markdown whenever selected post changes
  useEffect(() => {
    if (!post?.Doc_ID) {
      setParsed(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setParsed(null);
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'auto' });

    fetchArticleContent(post.Doc_ID)
      .then((res) => {
        if (cancelled) return;
        const md = res.format === 'html' ? htmlToSimpleMarkdown(res.content) : res.content;
        setParsed(parseGongshareMarkdown(md, post.Title_TH));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดเนื้อหาบทความได้');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [post]);

  const accent = post ? getAccentClasses(post.Source_Accent) : null;
  const hasPrev = activeIndex !== null && activeIndex > 0;
  const hasNext = activeIndex !== null && activeIndex < posts.length - 1;
  const youtubeId = post ? extractYouTubeId(post) : '';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="source-article-modal-title"
      className="gongshare-modal"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {post && (
        <div className="manga-page-sheet flex max-h-[90dvh] flex-col overflow-hidden">
          {/* Sticky Top Reader Toolbar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--panel-border)] bg-[var(--bg-surface)] px-4 py-3 sm:px-5">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded border-2 border-stone-950 bg-amber-300 px-2.5 py-0.5 text-[11px] font-black text-stone-950 shadow-[2px_2px_0_#15120f]">
                <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  ฟัง{episodeLabel ? ` ${episodeLabel} ` : 'พอดแคสต์'}ไปอ่านไปได้
                </span>
              </span>
              <span className="font-mono-label rounded border border-[var(--panel-border)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-secondary)]">
                เรื่องที่ {(activeIndex ?? 0) + 1} / {posts.length} · {post.Post_ID}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {posts.length > 1 && (
                <>
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={() => hasPrev && onSelectIndex((activeIndex ?? 0) - 1)}
                    aria-label="บทความต้นทางก่อนหน้า"
                    title="เรื่องก่อนหน้า"
                    className="comic-badge-ink inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => hasNext && onSelectIndex((activeIndex ?? 0) + 1)}
                    aria-label="บทความต้นทางถัดไป"
                    title="เรื่องถัดไป"
                    className="comic-badge-ink inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}

              <a
                href={`/blog/${post.Source_ID}/${post.Slug}`}
                target="_blank"
                rel="noopener noreferrer"
                title="เปิดบทความเต็มในแท็บใหม่ (เสียงพอดแคสต์ยังเล่นต่อ)"
                className="comic-badge-ink inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--bg-canvas)] px-2.5 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                <span className="hidden sm:inline">แท็บใหม่</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <form method="dialog" className="shrink-0">
                <button
                  type="submit"
                  autoFocus
                  aria-label="ปิดหน้าต่างอ่านบทความ"
                  className="comic-badge-ink inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors hover:bg-amber-300 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>

          {/* Scrollable Article Content */}
          <div
            ref={scrollBodyRef}
            className="flex-1 overflow-y-auto overscroll-contain bg-[var(--bg-canvas)] px-4 py-5 sm:px-7 sm:py-6"
          >
            {/* Meta Badges */}
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono-label rounded border-2 border-stone-950 bg-amber-300 px-2 py-0.5 font-black text-stone-950">
                {post.Post_ID}
              </span>
              {accent && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded border border-[var(--panel-border)] px-2.5 py-0.5 font-bold ${accent.pillBg}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
                  <span>{post.Source_Short}</span>
                </span>
              )}
              <span className="font-medium text-[var(--ink-muted)]">
                {formatThaiDate(post.Published_Date)}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-[var(--ink-muted)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{post.Read_Time}</span>
              </span>
            </div>

            {/* Article Headline & Excerpt */}
            <h2
              id="source-article-modal-title"
              className="font-display text-xl leading-snug font-bold text-[var(--ink-primary)] sm:text-2xl"
            >
              {post.Title_TH}
            </h2>
            {post.Excerpt && (
              <p className="mt-2.5 text-sm leading-[1.78] text-[var(--ink-secondary)] sm:text-[0.98rem]">
                {post.Excerpt}
              </p>
            )}

            {/* Cover Image */}
            <figure className="mt-4 overflow-hidden rounded-xl border-2 border-[var(--panel-border)] bg-[var(--bg-surface-soft)]">
              <img
                src={getCoverImageUrl(post.Cover_Image_Url, 960)}
                alt={post.Title_TH}
                width={960}
                height={540}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallback) {
                    img.dataset.fallback = '1';
                    img.src = '/brand/gongshare-hero-bangkok.webp';
                  }
                }}
                className="aspect-video w-full object-cover"
              />
            </figure>

            {/* Optional YouTube Source Link Bar (keeps audio uninterrupted unless user clicks) */}
            {(post.YouTube_Source_URL || youtubeId) && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[var(--panel-border)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--ink-primary)]">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-stone-950 bg-rose-500 text-white">
                    <Youtube className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>คลิป YouTube ต้นฉบับของบทความนี้</span>
                </span>
                <a
                  href={
                    post.YouTube_Source_URL ||
                    `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--panel-border)] bg-[var(--bg-surface-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-secondary)] transition-colors hover:bg-rose-600 hover:text-white"
                >
                  <span>เปิดบน YouTube</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            )}

            {/* Full Parsed Article Body */}
            <div className="mt-5 rounded-2xl border-2 border-[var(--panel-border)] bg-[var(--bg-surface)] px-4 py-5 sm:px-6 sm:py-7">
              {loading ? (
                <div className="space-y-3.5 py-4" aria-label="กำลังโหลดเนื้อหาบทความ">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--bg-surface-soft)]" />
                  <div className="h-4 w-full animate-pulse rounded bg-[var(--bg-surface-soft)]" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--bg-surface-soft)]" />
                  <div className="h-20 w-full animate-pulse rounded-xl bg-[var(--bg-surface-soft)]" />
                </div>
              ) : error ? (
                <div className="rounded-xl border-2 border-rose-500 bg-[var(--accent-coral-soft)] p-4 text-sm font-medium text-[var(--accent-coral-ink)]">
                  {error}
                </div>
              ) : parsed ? (
                <div className="gongshare-prose">
                  {parsed.blocks.map((block, idx) => {
                    if (block.type === 'heading') {
                      if (block.level === 3) {
                        return (
                          <h3 key={idx}>
                            <InlineRichText text={block.text || ''} />
                          </h3>
                        );
                      }
                      return (
                        <h2 key={idx}>
                          <InlineRichText text={block.text || ''} />
                        </h2>
                      );
                    }

                    if (block.type === 'dialogue' && block.speaker) {
                      return (
                        <MangaBubble
                          key={idx}
                          speaker={block.speaker}
                          mood={block.mood}
                          text={block.text || ''}
                        />
                      );
                    }

                    if (block.type === 'list' && block.items) {
                      const Tag = block.ordered ? 'ol' : 'ul';
                      return (
                        <Tag key={idx}>
                          {block.items.map((item, j) => (
                            <li key={j}>
                              <InlineRichText text={item} />
                            </li>
                          ))}
                        </Tag>
                      );
                    }

                    if (block.type === 'note') {
                      return (
                        <div
                          key={idx}
                          className="my-5 flex items-start gap-3 rounded-xl border-2 border-dashed border-[var(--panel-border)] bg-[var(--bg-surface-soft)] p-3.5 text-sm leading-[1.75] text-[var(--ink-secondary)]"
                        >
                          <Info className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-sky-ink)]" />
                          <p className="!mb-0">
                            <InlineRichText text={block.text || ''} />
                          </p>
                        </div>
                      );
                    }

                    return (
                      <p key={idx}>
                        <InlineRichText text={block.text || ''} />
                      </p>
                    );
                  })}

                  {parsed.references.length > 0 && (
                    <div className="mt-6 border-t-2 border-dashed border-[var(--border-subtle)] pt-4">
                      <p className="font-mono-label mb-2 text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                        แหล่งข้อมูลอ้างอิง
                      </p>
                      <ul className="space-y-1.5 text-xs">
                        {parsed.references.map((ref, rIdx) => (
                          <li key={rIdx}>
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-amber-ink)] underline underline-offset-2"
                            >
                              <span>{ref.label}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Bottom Prev / Next Switcher */}
            {posts.length > 1 && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={() => hasPrev && onSelectIndex((activeIndex ?? 0) - 1)}
                  className="comic-badge-ink inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>เรื่องก่อนหน้า</span>
                </button>
                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={() => hasNext && onSelectIndex((activeIndex ?? 0) + 1)}
                  className="comic-badge-ink inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-black text-stone-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>เรื่องถัดไป</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
