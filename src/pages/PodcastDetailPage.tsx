import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Headphones,
  ListChecks,
  Radio,
  Share2,
} from 'lucide-react';
import type { BlogsDataset, GongsharePost, PodcastsDataset } from '../types';
import { formatThaiDate, getAccentClasses, getCoverImageUrl } from '../lib/format';
import { getHostAvatars } from '../components/PodcastCard';
import { SourceArticleModal } from '../components/SourceArticleModal';

interface PodcastDetailPageProps {
  podcasts: PodcastsDataset;
  blogs: BlogsDataset;
}

function isSafeDriveEmbedUrl(url: string): boolean {
  return /^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+\/preview(?:\?.*)?$/.test(url);
}

export function PodcastDetailPage({ podcasts, blogs }: PodcastDetailPageProps) {
  const { slug } = useParams();
  const decodedSlug = decodeURIComponent(slug || '');
  const [copied, setCopied] = useState(false);
  const [activeArticleIndex, setActiveArticleIndex] = useState<number | null>(null);

  const sortedEpisodes = useMemo(
    () =>
      [...podcasts.data].sort((a, b) =>
        a.Episode_ID.localeCompare(b.Episode_ID, undefined, { numeric: true })
      ),
    [podcasts.data]
  );

  const currentIndex = useMemo(
    () =>
      sortedEpisodes.findIndex(
        (ep) =>
          ep.Slug === decodedSlug ||
          ep.Episode_ID.toLowerCase() === decodedSlug.toLowerCase()
      ),
    [sortedEpisodes, decodedSlug]
  );

  const episode = currentIndex >= 0 ? sortedEpisodes[currentIndex] : null;
  const prevEpisode = currentIndex > 0 ? sortedEpisodes[currentIndex - 1] : null;
  const nextEpisode =
    currentIndex >= 0 && currentIndex < sortedEpisodes.length - 1
      ? sortedEpisodes[currentIndex + 1]
      : null;

  const sourcePosts = useMemo(() => {
    if (!episode) return [];
    const postById = new Map<string, GongsharePost>(
      blogs.data.map((p) => [p.Post_ID.toUpperCase(), p])
    );
    return episode.Source_Post_IDs.map((id) => ({
      id,
      post: postById.get(id.toUpperCase()) || null,
    }));
  }, [episode, blogs.data]);

  const resolvedSourcePosts = useMemo(
    () =>
      sourcePosts
        .map((item) => item.post)
        .filter((p): p is GongsharePost => Boolean(p)),
    [sourcePosts]
  );

  const sameCategoryEpisodes = useMemo(() => {
    if (!episode) return [];
    return sortedEpisodes.filter(
      (ep) => ep.Category === episode.Category && ep.Episode_ID !== episode.Episode_ID
    );
  }, [episode, sortedEpisodes]);

  useEffect(() => {
    setActiveArticleIndex(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (episode) {
      document.title = episode.SEO_Title || `${episode.Title_TH} — อากงแชร์ (Gongshare)`;
    }
    return () => {
      document.title = 'อากงแชร์ (Gongshare) — คลังเรื่องเล่าโลกและอนาคตไทย โดยอากงชัยกับสองหลาน';
    };
  }, [episode]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!episode) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-20 text-center">
        <img
          src="/brand/avatar-ahgong.webp"
          alt="อากงชัย"
          width={72}
          height={72}
          className="comic-badge-ink mx-auto mb-4 h-18 w-18 rounded-xl object-cover"
        />
        <h1 className="headline-section text-[var(--ink-primary)]">
          ไม่พบตอนพอดแคสต์นี้ในคลังอากงแชร์
        </h1>
        <Link
          to="/podcast"
          className="manga-panel-sm mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-stone-950"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับหน้า Podcast Hub (13 ตอน)
        </Link>
      </main>
    );
  }

  const accent = getAccentClasses(episode.Source_Accent);
  const hostAvatars = getHostAvatars(episode.Hosts);
  const epNum = `EP.${episode.Episode_ID.replace(/^POD-GNG-/, '').slice(-2)}`;
  const shareUrl = encodeURIComponent(`https://gongshare.asoulo.com/podcast/${episode.Slug}`);
  const shareTitle = encodeURIComponent(episode.SEO_Title || episode.Title_TH);
  const canEmbed = isSafeDriveEmbedUrl(episode.Audio_Embed_URL);

  return (
    <main className="pb-14">
      {/* 1. EPISODE HERO HEADER */}
      <section className="gongshare-hero-backdrop border-b-2 border-[var(--panel-border)]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          {/* Breadcrumb & Share Row */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
              <Link
                to="/podcast"
                className="comic-badge-ink inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>กลับหน้า Podcast Hub</span>
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                to={`/podcast?category=${encodeURIComponent(episode.Category)}`}
                className="font-semibold hover:text-[var(--ink-primary)]"
              >
                {episode.Category}
              </Link>
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="แชร์ไปยัง Facebook"
                className="comic-badge-ink inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                f
              </a>
              <a
                href={`https://social-plugins.line.me/lineit/share?url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="แชร์ไปยัง LINE"
                className="comic-badge-ink inline-flex h-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] px-2.5 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-emerald-500/20"
              >
                LINE
              </a>
              <a
                href={`https://x.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="แชร์ไปยัง X"
                className="comic-badge-ink inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                𝕏
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="comic-badge-ink inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-amber-soft)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>คัดลอกลิงก์</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Badges */}
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono-label rounded-md border-2 border-stone-950 bg-amber-300 px-2.5 py-1 font-bold text-stone-950 shadow-[2px_2px_0_#181411]">
              {epNum} · {episode.Episode_ID}
            </span>
            <Link
              to={`/podcast?category=${encodeURIComponent(episode.Category)}`}
              className={`inline-flex items-center gap-1.5 rounded-md border-2 border-[var(--panel-border)] px-3 py-1 font-bold shadow-[2px_2px_0_var(--ink-shadow-color)] ${accent.pillBg}`}
            >
              <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
              <span>{episode.Category}</span>
            </Link>
            <span className="inline-flex items-center gap-1 rounded-md border-2 border-[var(--panel-border)] bg-[var(--bg-surface)] px-2.5 py-1 font-semibold text-[var(--ink-primary)]">
              <Clock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span>ความยาว {episode.Duration_Est} นาที</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-[var(--panel-border)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-label text-[11px] font-semibold text-[var(--ink-secondary)]">
              <BookOpen className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              <span>สรุป {episode.Source_Post_IDs.length} บทความ</span>
            </span>
          </div>

          {/* Headline & Excerpt */}
          <h1 className="headline-article max-w-4xl text-[var(--ink-primary)]">
            {episode.Title_TH}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-[1.82] text-[var(--ink-secondary)] sm:text-lg">
            {episode.Excerpt}
          </p>

          {/* Hosts Pill */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="comic-badge-ink inline-flex items-center gap-2.5 rounded-xl bg-[var(--bg-surface)] py-1.5 pr-4 pl-2">
              <div className="flex -space-x-2">
                {hostAvatars.map((av) => (
                  <img
                    key={av.name}
                    src={av.src}
                    alt={av.name}
                    width={30}
                    height={30}
                    className="h-7.5 w-7.5 rounded-full border-2 border-[var(--panel-border)] object-cover"
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                ดำเนินรายการโดย <strong className="text-[var(--ink-primary)]">{episode.Hosts}</strong>
                {episode.Period_Start && episode.Period_End ? (
                  <>
                    {' '}· ช่วงบทความ {formatThaiDate(episode.Period_Start, true)} –{' '}
                    {formatThaiDate(episode.Period_End, true)}
                  </>
                ) : null}
              </span>
            </div>
          </div>

          {/* Tags */}
          {episode.Tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {episode.Tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-[var(--panel-border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. MAIN 2-COLUMN PODCAST STAGE */}
      <div className="mx-auto mt-8 grid max-w-6xl gap-9 px-4 sm:px-6 lg:grid-cols-12">
        <article className="space-y-8 lg:col-span-8">
          {/* 16:9 Cover Panel (LCP Image) */}
          <figure className="manga-panel relative overflow-hidden rounded-2xl">
            <img
              src={getCoverImageUrl(episode.Cover_Image_Url, 1280)}
              alt={episode.Title_TH}
              width={1280}
              height={720}
              fetchPriority="high"
              decoding="async"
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
            <span className="font-mono-label absolute top-3 left-3 rounded border-2 border-stone-950 bg-amber-300 px-2.5 py-0.5 text-xs font-bold text-stone-950 shadow-[2px_2px_0_#181411]">
              {epNum} · {episode.Duration_Est}
            </span>
          </figure>

          {/* Audio Embed Player + Fallback Controls */}
          <section
            aria-labelledby="audio-player-heading"
            className="manga-panel rounded-2xl p-5 sm:p-6"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border-2 border-stone-950 bg-amber-400 text-stone-950 shadow-[2px_2px_0_#15120f]">
                  <Headphones className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono-label text-[10px] font-bold tracking-wider text-[var(--accent-amber-ink)] uppercase">
                    AUDIO PLAYER · เครื่องเล่นพอดแคสต์
                  </p>
                  <h2 id="audio-player-heading" className="font-display text-base font-bold text-[var(--ink-primary)] sm:text-lg">
                    ฟัง {episode.Episode_ID} ({episode.Hosts})
                  </h2>
                </div>
              </div>
              <span className="font-mono-label rounded border border-[var(--panel-border)] bg-[var(--bg-surface-soft)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)]">
                MP3 · {episode.Duration_Est}
              </span>
            </div>

            {canEmbed ? (
              <div className="overflow-hidden rounded-xl border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)]">
                <iframe
                  src={episode.Audio_Embed_URL}
                  width="100%"
                  height="120"
                  style={{ border: 0, display: 'block' }}
                  allow="autoplay"
                  loading="lazy"
                  title={`${episode.Episode_ID} ${episode.Title_TH}`}
                />
              </div>
            ) : (
              <div className="rounded-xl border-2 border-dashed border-[var(--panel-border)] bg-[var(--bg-surface-soft)] p-4 text-sm text-[var(--ink-secondary)]">
                ไม่สามารถฝังเครื่องเล่นเสียงได้โดยตรง กรุณาเปิดฟังผ่านปุ่มด้านล่าง
              </div>
            )}

            {/* Fallback Links Row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[var(--border-subtle)] pt-3.5">
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                หากเครื่องเล่นไม่แสดงผล (เบราว์เซอร์บล็อก third-party iframe) สามารถเปิดฟังโดยตรงได้ที่นี่:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {episode.Audio_URL && (
                  <a
                    href={episode.Audio_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="comic-badge-ink inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-stone-950 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>เปิดฟังบน Google Drive</span>
                  </a>
                )}
                {episode.Audio_Direct_URL && (
                  <a
                    href={episode.Audio_Direct_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="comic-badge-ink inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>ดาวน์โหลด MP3</span>
                  </a>
                )}
              </div>
            </div>
          </section>

          {/* Key Themes Highlights */}
          {episode.Key_Themes_List.length > 0 && (
            <section
              aria-labelledby="key-themes-heading"
              className="manga-panel rounded-2xl p-5 sm:p-7"
            >
              <div className="mb-4 flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-amber-600" aria-hidden="true" />
                <h2 id="key-themes-heading" className="font-display text-lg font-bold text-[var(--ink-primary)] sm:text-xl">
                  ประเด็นเด่นที่คุยในตอนนี้ (Key Themes)
                </h2>
              </div>

              <ol className="space-y-3">
                {episode.Key_Themes_List.map((theme, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] p-3.5 shadow-[2px_2px_0_var(--ink-shadow-color)]"
                  >
                    <span className="font-mono-label mt-0.5 inline-flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded border-2 border-stone-950 bg-amber-300 text-xs font-black text-stone-950">
                      {idx + 1}
                    </span>
                    <p className="text-sm leading-[1.72] font-medium text-[var(--ink-primary)] sm:text-[0.96rem]">
                      {theme}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Cross-Linked Source Articles (Opens in inline popup so podcast audio keeps playing!) */}
          <section
            aria-labelledby="source-articles-heading"
            className="manga-panel rounded-2xl p-5 sm:p-7"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="font-mono-label text-[11px] font-bold tracking-wider text-[var(--accent-amber-ink)] uppercase">
                  SOURCE ARTICLES · อ่านเจาะลึกบทความต้นทาง
                </p>
                <h2 id="source-articles-heading" className="font-display text-lg font-bold text-[var(--ink-primary)] sm:text-xl">
                  บทความต้นทางทั้งหมดในตอนนี้ ({sourcePosts.length} เรื่อง)
                </h2>
                <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
                  คลิกอ่านบทความต้นทางแบบป๊อปอัปบนหน้านี้ได้เลย เสียงพอดแคสต์จะเล่นต่อเนื่องไม่สะดุด
                </p>
              </div>
              <Link
                to={`/channel/${episode.Source_ID}`}
                className="text-xs font-bold text-[var(--accent-amber-ink)] underline underline-offset-2"
              >
                ดูหมวด {episode.Source_Short} ทั้งหมด →
              </Link>
            </div>

            <div className="space-y-3">
              {sourcePosts.map(({ id, post }) => {
                const resolvedIdx = post
                  ? resolvedSourcePosts.findIndex((p) => p.Post_ID === post.Post_ID)
                  : -1;
                return post ? (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveArticleIndex(resolvedIdx >= 0 ? resolvedIdx : 0)}
                    aria-label={`เปิดอ่านบทความต้นทาง ${post.Title_TH} ในหน้าต่างป๊อปอัป`}
                    className="group flex w-full cursor-pointer flex-col gap-3 rounded-xl border-2 border-[var(--panel-border)] bg-[var(--bg-canvas)] p-3.5 text-left shadow-[2px_2px_0_var(--ink-shadow-color)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] sm:flex-row sm:items-center"
                  >
                    <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded border-2 border-[var(--panel-border)] bg-[var(--bg-surface-soft)] sm:w-32">
                      <img
                        src={getCoverImageUrl(post.Cover_Image_Url, 360)}
                        alt={post.Title_TH}
                        width={360}
                        height={202}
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
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-mono-label rounded border border-[var(--panel-border)] bg-amber-300 px-1.5 py-0.5 font-black text-stone-950">
                          {post.Post_ID}
                        </span>
                        <span className="font-medium text-[var(--ink-muted)]">
                          {formatThaiDate(post.Published_Date, true)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[var(--ink-muted)]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {post.Read_Time}
                        </span>
                      </div>
                      <h3 className="font-display line-clamp-2 text-sm leading-snug font-bold text-[var(--ink-primary)] group-hover:text-[var(--accent-amber-ink)] sm:text-[0.98rem]">
                        {post.Title_TH}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-xs text-[var(--ink-secondary)]">
                        {post.Excerpt}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono-label text-xs font-extrabold text-[var(--accent-amber-ink)]">
                      อ่านในหน้านี้ ▸
                    </span>
                  </button>
                ) : (
                  <div
                    key={id}
                    className="flex items-center justify-between rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] px-3.5 py-2.5 text-xs text-[var(--ink-muted)]"
                  >
                    <span className="font-mono-label font-bold">{id}</span>
                    <span>รออัปเดตลิงก์บทความ</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Next / Prev Episode Navigation */}
          <nav
            aria-label="นำทางตอนพอดแคสต์ก่อนหน้าและถัดไป"
            className="grid gap-4 sm:grid-cols-2"
          >
            {prevEpisode ? (
              <Link
                to={`/podcast/${prevEpisode.Slug}`}
                className="manga-panel-sm group flex flex-col justify-between rounded-xl p-4 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]/50"
              >
                <span className="font-mono-label mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-amber-ink)] uppercase">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ตอนก่อนหน้า · {prevEpisode.Episode_ID}</span>
                </span>
                <p className="font-display line-clamp-2 text-sm font-bold text-[var(--ink-primary)]">
                  {prevEpisode.Title_TH}
                </p>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextEpisode ? (
              <Link
                to={`/podcast/${nextEpisode.Slug}`}
                className="manga-panel-sm group flex flex-col justify-between rounded-xl p-4 text-right transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]/50"
              >
                <span className="font-mono-label mb-1.5 inline-flex items-center justify-end gap-1.5 text-[11px] font-bold text-[var(--accent-amber-ink)] uppercase">
                  <span>ตอนถัดไป · {nextEpisode.Episode_ID}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="font-display line-clamp-2 text-sm font-bold text-[var(--ink-primary)]">
                  {nextEpisode.Title_TH}
                </p>
              </Link>
            ) : (
              <Link
                to="/podcast"
                className="manga-panel-sm group flex flex-col justify-between rounded-xl p-4 text-right transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]/50"
              >
                <span className="font-mono-label mb-1.5 inline-flex items-center justify-end gap-1.5 text-[11px] font-bold text-[var(--accent-amber-ink)] uppercase">
                  <span>ครบทั้ง 13 ตอนแล้ว</span>
                  <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="font-display text-sm font-bold text-[var(--ink-primary)]">
                  กลับหน้ารวม Podcast Hub ทั้งหมด
                </p>
              </Link>
            )}
          </nav>
        </article>

        {/* RIGHT STICKY SIDEBAR */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-5">
            {/* Episode Info Sheet */}
            <div className="manga-panel-sm manga-screentone rounded-xl p-5">
              <p className="font-mono-label mb-3 inline-block rounded border border-[var(--panel-border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold tracking-wider text-[var(--ink-primary)] uppercase">
                EPISODE BRIEF · ข้อมูลตอน
              </p>

              <dl className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 py-2">
                  <dt className="font-semibold text-[var(--ink-muted)]">รหัสตอน</dt>
                  <dd className="font-mono-label font-bold text-[var(--ink-primary)]">{episode.Episode_ID}</dd>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 py-2">
                  <dt className="font-semibold text-[var(--ink-muted)]">คู่ผู้ดำเนินรายการ</dt>
                  <dd className="font-bold text-[var(--ink-primary)]">{episode.Hosts}</dd>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 py-2">
                  <dt className="font-semibold text-[var(--ink-muted)]">ความยาวเสียง</dt>
                  <dd className="font-mono-label font-bold text-[var(--ink-primary)]">{episode.Duration_Est} นาที</dd>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 py-2">
                  <dt className="font-semibold text-[var(--ink-muted)]">บทความต้นทาง</dt>
                  <dd className="font-mono-label font-bold text-[var(--ink-primary)]">{episode.Source_Post_IDs.length} เรื่อง</dd>
                </div>
                {episode.Published_Date && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 py-2">
                    <dt className="inline-flex items-center gap-1 font-semibold text-[var(--ink-muted)]">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      เผยแพร่
                    </dt>
                    <dd className="font-bold text-[var(--ink-primary)]">
                      {formatThaiDate(episode.Published_Date)}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="comic-badge-ink inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-bold text-stone-950 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copied ? 'คัดลอกลิงก์เรียบร้อย!' : 'แชร์ตอนนี้ให้คนในบ้านฟัง'}</span>
                </button>
              </div>
            </div>

            {/* Other Episodes in Same Category */}
            {sameCategoryEpisodes.length > 0 && (
              <div className="manga-panel-sm rounded-xl p-5">
                <p className="font-mono-label mb-3 text-[11px] font-bold tracking-wider text-[var(--accent-amber-ink)] uppercase">
                  MORE IN THIS CATEGORY
                </p>
                <ul className="space-y-2.5">
                  {sameCategoryEpisodes.map((ep) => (
                    <li key={ep.Episode_ID}>
                      <Link
                        to={`/podcast/${ep.Slug}`}
                        className="block rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 transition-colors hover:border-[var(--panel-border)] hover:bg-[var(--accent-amber-soft)]/60"
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 font-mono-label text-[10px] font-bold text-[var(--ink-muted)]">
                          <span>{ep.Episode_ID}</span>
                          <span>{ep.Duration_Est}</span>
                        </div>
                        <p className="font-display line-clamp-2 text-xs leading-snug font-bold text-[var(--ink-primary)]">
                          {ep.Title_TH}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quick Directory Link */}
            <Link
              to="/podcast"
              className="manga-panel-sm flex items-center justify-between rounded-xl bg-[var(--bg-surface)] p-4 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]"
            >
              <span className="inline-flex items-center gap-2">
                <Radio className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <span>ดูพอดแคสต์ครบทั้ง {sortedEpisodes.length} ตอน</span>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </aside>
      </div>
      {/* Inline Source Article Reader Popup (keeps podcast iframe mounted & playing!) */}
      <SourceArticleModal
        posts={resolvedSourcePosts}
        activeIndex={activeArticleIndex}
        episodeLabel={epNum}
        onSelectIndex={setActiveArticleIndex}
      />
    </main>
  );
}
