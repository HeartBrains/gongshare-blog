import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Info,
  ListTree,
  Share2,
  Type,
  Youtube,
} from 'lucide-react';
import type { BlogsDataset, ParsedArticle } from '../types';
import { fetchArticleContent } from '../lib/data';
import { htmlToSimpleMarkdown, parseGongshareMarkdown } from '../lib/articleParser';
import { formatThaiDate, getAccentClasses, getCoverImageUrl } from '../lib/format';
import { InlineRichText } from '../components/InlineRichText';
import { StoryCard } from '../components/StoryCard';

interface ArticlePageProps {
  dataset: BlogsDataset;
}

const SPEAKER_META = {
  ahgong: {
    name: 'อากงชัย (70 ปี)',
    role: 'คุณปู่นักเล่าเรื่อง',
    avatar: '/brand/avatar-ahgong.webp',
    className: 'dialogue-callout--ahgong',
    nameColor: 'text-[var(--accent-amber-ink)]',
  },
  pheem: {
    name: 'น้องภีม (5 ขวบ)',
    role: 'หลานชายสายลุย ช่างสงสัย',
    avatar: '/brand/avatar-pheem.webp',
    className: 'dialogue-callout--pheem',
    nameColor: 'text-[var(--accent-sky-ink)]',
  },
  munich: {
    name: 'น้องมิวนิค (5 ขวบ)',
    role: 'หลานชายช่างสังเกต',
    avatar: '/brand/avatar-munich.webp',
    className: 'dialogue-callout--munich',
    nameColor: 'text-[var(--accent-coral-ink)]',
  },
} as const;

const FONT_SCALES = [
  { key: 'sm', label: 'ก-', size: '1rem' },
  { key: 'md', label: 'ก', size: '1.125rem' },
  { key: 'lg', label: 'ก+', size: '1.26rem' },
] as const;

export function ArticlePage({ dataset }: ArticlePageProps) {
  const { slug } = useParams();
  const decodedSlug = decodeURIComponent(slug || '');

  const post = useMemo(
    () =>
      dataset.data.find((p) => p.Slug === decodedSlug) ||
      dataset.data.find((p) => p.Post_ID.toLowerCase() === decodedSlug.toLowerCase()),
    [dataset.data, decodedSlug]
  );

  const [parsed, setParsed] = useState<ParsedArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');
  const [readProgress, setReadProgress] = useState(0);
  const [fontScaleIdx, setFontScaleIdx] = useState(1);
  const [copied, setCopied] = useState(false);

  // Scroll to top & update document title on article change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (post) {
      document.title = `${post.Title_TH} — อากงแชร์ (Gongshare)`;
    }
    return () => {
      document.title = 'อากงแชร์ (Gongshare) — คลังเรื่องเล่าโลกและอนาคตไทย โดยอากงชัยกับสองหลาน';
    };
  }, [post]);

  // Load article content (live Edge API or verified static fallback)
  useEffect(() => {
    if (!post?.Doc_ID) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchArticleContent(post.Doc_ID)
      .then((res) => {
        if (cancelled) return;
        const md = res.format === 'html' ? htmlToSimpleMarkdown(res.content) : res.content;
        const nextParsed = parseGongshareMarkdown(md, post.Title_TH);
        setParsed(nextParsed);
        setActiveHeadingId(nextParsed.headings[0]?.id || '');
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดเนื้อหาได้');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [post]);

  // Reading progress bar
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h <= 0) return setReadProgress(0);
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / h) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ScrollSpy for ON THIS PAGE sidebar TOC
  useEffect(() => {
    if (!parsed?.headings.length) return;
    const elements = parsed.headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!elements.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveHeadingId(visible.target.id);
        }
      },
      { rootMargin: '-18% 0px -70% 0px', threshold: 0.1 }
    );
    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [parsed]);

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    const sameChannel = dataset.data.filter(
      (p) => p.Post_ID !== post.Post_ID && p.Source_ID === post.Source_ID
    );
    const others = dataset.data.filter(
      (p) => p.Post_ID !== post.Post_ID && p.Source_ID !== post.Source_ID
    );
    return [...sameChannel, ...others].slice(0, 3);
  }, [dataset.data, post]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!post) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-20 text-center">
        <img
          src="/brand/avatar-ahgong.webp"
          alt="อากงชัย"
          width={72}
          height={72}
          className="mx-auto mb-4 h-18 w-18 rounded-full border-2 border-amber-500/40 object-cover"
        />
        <h1 className="headline-section text-[var(--ink-primary)]">ไม่พบบทความนี้ในคลังอากงแชร์</h1>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับหน้าหลักอากงแชร์
        </Link>
      </main>
    );
  }

  const accent = getAccentClasses(post.Source_Accent);
  const shareUrl = encodeURIComponent(
    `https://gongshare.asoulo.com/blog/${post.Source_ID}/${post.Slug}`
  );
  const shareTitle = encodeURIComponent(post.Title_TH);

  return (
    <div style={{ ['--reader-font-size' as string]: FONT_SCALES[fontScaleIdx].size }}>
      {/* Warm Amber Reading Progress Indicator */}
      <div
        className="pointer-events-none fixed top-0 left-0 z-50 h-[3px] bg-amber-500 transition-[width] duration-150"
        style={{ width: `${readProgress}%` }}
        aria-hidden="true"
      />

      <main className="pb-12">
        {/* Editorial Article Header (mirrors blog.asoulo.com Article Reader header) */}
        <section className="gongshare-hero-backdrop border-b border-[var(--border-subtle)]">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
            {/* Top row: Breadcrumb + Share Bar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                <Link
                  to={`/channel/${post.Source_ID}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-amber-ink)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>กลับไปที่ {post.Source_Short}</span>
                </Link>
                <span aria-hidden="true">/</span>
                <Link to="/" className="hover:text-[var(--ink-primary)]">
                  ทุกบทความ
                </Link>
              </nav>

              {/* Share & Reader Font Size Control */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Reader font size (ก- / ก / ก+) */}
                <div
                  role="group"
                  aria-label="ปรับขนาดตัวอักษรสำหรับอ่าน"
                  className="inline-flex items-center gap-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs"
                >
                  <Type className="mx-1 h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
                  {FONT_SCALES.map((sc, idx) => (
                    <button
                      key={sc.key}
                      type="button"
                      onClick={() => setFontScaleIdx(idx)}
                      aria-pressed={fontScaleIdx === idx}
                      className={`cursor-pointer rounded-full px-2 py-0.5 font-semibold transition-colors ${
                        fontScaleIdx === idx
                          ? 'bg-amber-600 text-white'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>

                {/* Social Share Buttons */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="แชร์ไปยัง Facebook"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--ink-secondary)] hover:border-amber-500 hover:text-[var(--ink-primary)]"
                >
                  f
                </a>
                <a
                  href={`https://social-plugins.line.me/lineit/share?url=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="แชร์ไปยัง LINE"
                  className="inline-flex h-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-bold text-[var(--ink-secondary)] hover:border-emerald-500 hover:text-emerald-600"
                >
                  LINE
                </a>
                <a
                  href={`https://x.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="แชร์ไปยัง X"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--ink-secondary)] hover:border-amber-500 hover:text-[var(--ink-primary)]"
                >
                  𝕏
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-amber-500 hover:text-[var(--ink-primary)]"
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

            {/* Metadata pills */}
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${accent.pillBg}`}>
                <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
                <span className="font-mono-label">{post.Post_ID}</span>
                <span>{post.Source_Label_TH}</span>
              </span>

              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[var(--ink-secondary)]">
                <Clock className="h-3.5 w-3.5 text-amber-600" />
                <span>อ่าน {post.Read_Time}</span>
              </span>

              <span className="font-mono-label text-[var(--ink-muted)]">
                {formatThaiDate(post.Published_Date)}
              </span>
            </div>

            {/* Article H1 & Excerpt */}
            <h1 className="headline-article max-w-4xl text-[var(--ink-primary)]">
              {post.Title_TH}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-[1.82] text-[var(--ink-secondary)] sm:text-lg">
              {post.Excerpt}
            </p>

            {/* Author + 3D Character Cast Row */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1.5 pr-4 pl-2 shadow-2xs">
                <div className="flex -space-x-2">
                  <img
                    src="/brand/avatar-ahgong.webp"
                    alt="อากงชัย"
                    width={30}
                    height={30}
                    className="h-7.5 w-7.5 rounded-full border-2 border-[var(--bg-surface)] object-cover"
                  />
                  <img
                    src="/brand/avatar-pheem.webp"
                    alt="น้องภีม"
                    width={30}
                    height={30}
                    className="h-7.5 w-7.5 rounded-full border-2 border-[var(--bg-surface)] object-cover"
                  />
                  <img
                    src="/brand/avatar-munich.webp"
                    alt="น้องมิวนิค"
                    width={30}
                    height={30}
                    className="h-7.5 w-7.5 rounded-full border-2 border-[var(--bg-surface)] object-cover"
                  />
                </div>
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  เล่าเรื่องโดย <strong className="text-[var(--ink-primary)]">{post.Author}</strong>{' '}
                  · {post.Character_Cast.join(' · ')}
                </span>
              </div>
            </div>

            {/* Tags */}
            {post.Tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {post.Tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/tag/${encodeURIComponent(tag)}`}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--ink-muted)] transition-colors hover:border-amber-500/60 hover:text-[var(--accent-amber-ink)]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Main 2-Column Editorial Reader (mirrors blog.asoulo.com: Content + Sticky ON THIS PAGE TOC) */}
        <div className="mx-auto mt-8 grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* Left Reading Column */}
          <article className="lg:col-span-8">
            {/* 16:9 Featured Cover */}
            <figure className="mb-6 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
              <img
                src={getCoverImageUrl(post.Cover_Image_Url, 1280)}
                alt={post.Title_TH}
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

            {/* YouTube Source Attribution Banner (from DESIGN.md & Transformative Storytelling Rule) */}
            {post.YouTube_Source_URL && (
              <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
                    <Youtube className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
                      แรงบันดาลใจจากคลิปต้นฉบับ (Source Attribution)
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-[var(--ink-primary)]">
                      อากงสรุปและเล่าใหม่ในมุมมองเข้าใจง่าย — ดูคลิปต้นฉบับเต็มๆ ได้บน YouTube
                    </p>
                  </div>
                </div>
                <a
                  href={post.YouTube_Source_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
                >
                  <span>เปิดดูคลิปต้นฉบับ</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            {/* Article Prose Body */}
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-7 shadow-2xs sm:px-9 sm:py-10">
              {loading ? (
                <div className="space-y-4 py-8">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--bg-surface-soft)]" />
                  <div className="h-4 w-full animate-pulse rounded bg-[var(--bg-surface-soft)]" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--bg-surface-soft)]" />
                  <div className="h-24 w-full animate-pulse rounded-2xl bg-[var(--bg-surface-soft)]" />
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-rose-500/30 bg-[var(--accent-coral-soft)] p-6 text-sm text-[var(--accent-coral-ink)]">
                  {error}
                </div>
              ) : parsed ? (
                <div className="gongshare-prose">
                  {parsed.blocks.map((block, idx) => {
                    if (block.type === 'heading') {
                      if (block.level === 3) {
                        return (
                          <h3 key={idx} id={block.id}>
                            <InlineRichText text={block.text || ''} />
                          </h3>
                        );
                      }
                      return (
                        <h2 key={idx} id={block.id}>
                          <InlineRichText text={block.text || ''} />
                        </h2>
                      );
                    }

                    if (block.type === 'dialogue' && block.speaker) {
                      const sp = SPEAKER_META[block.speaker];
                      return (
                        <aside
                          key={idx}
                          aria-label={`บทสนทนาของ ${sp.name}`}
                          className={`dialogue-callout ${sp.className}`}
                        >
                          <img
                            src={sp.avatar}
                            alt={sp.name}
                            width={48}
                            height={48}
                            loading="lazy"
                            className="h-12 w-12 shrink-0 rounded-full border-2 border-[var(--bg-surface)] object-cover shadow-xs"
                          />
                          <div className="min-w-0 flex-1">
                            <p className={`mb-1 flex flex-wrap items-center gap-2 text-xs font-bold ${sp.nameColor}`}>
                              <span>{sp.name}</span>
                              <span className="font-normal text-[var(--ink-muted)]">· {sp.role}</span>
                            </p>
                            <p className="!mb-0 text-[0.98em] leading-[1.82] text-[var(--ink-primary)]">
                              <InlineRichText text={block.text || ''} />
                            </p>
                          </div>
                        </aside>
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
                          className="my-6 flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-4 text-sm leading-[1.75] text-[var(--ink-secondary)]"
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

                  {/* References Section */}
                  {(parsed.references.length > 0 || post.YouTube_Source_URL) && (
                    <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-5">
                      <h2 className="!mt-0 !mb-3 !border-none !pb-0 !text-base font-bold text-[var(--ink-primary)]">
                        แหล่งข้อมูลอ้างอิง &amp; คลิปต้นทาง
                      </h2>
                      <ul className="!mb-0 space-y-2 text-sm">
                        {parsed.references.map((ref, idx) => (
                          <li key={idx} className="!mb-0">
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5"
                            >
                              <span>{ref.label}</span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            </a>
                          </li>
                        ))}
                        {parsed.references.length === 0 && post.YouTube_Source_URL && (
                          <li className="!mb-0">
                            <a
                              href={post.YouTube_Source_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5"
                            >
                              <span>รับชมวิดีโอต้นฉบับบน YouTube</span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            </a>
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </article>

          {/* Right Sticky Sidebar: ON THIS PAGE TOC + Cast Card (exact blog.asoulo.com pattern) */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              {/* ON THIS PAGE */}
              {parsed && parsed.headings.length > 0 && (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xs">
                  <p className="font-mono-label mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                    <ListTree className="h-3.5 w-3.5 text-amber-600" />
                    <span>ON THIS PAGE</span>
                  </p>
                  <nav aria-label="สารบัญหัวข้อในบทความ">
                    <ul className="space-y-1.5 border-l-2 border-[var(--border-subtle)] text-sm">
                      {parsed.headings.map((h) => {
                        const isActive = activeHeadingId === h.id;
                        return (
                          <li key={h.id}>
                            <a
                              href={`#${h.id}`}
                              className={`-ml-[2px] block border-l-2 py-1 pr-2 transition-colors ${
                                h.level === 3 ? 'pl-5 text-xs' : 'pl-3.5'
                              } ${
                                isActive
                                  ? 'border-amber-500 font-semibold text-[var(--accent-amber-ink)]'
                                  : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              {h.text}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </div>
              )}

              {/* Warm Character Cast Card */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xs">
                <p className="font-mono-label mb-3 text-xs font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                  ตัวละครที่ร่วมเล่าเรื่องนี้
                </p>
                <div className="space-y-3">
                  {(['ahgong', 'pheem', 'munich'] as const).map((key) => {
                    const sp = SPEAKER_META[key];
                    return (
                      <div key={key} className="flex items-center gap-3">
                        <img
                          src={sp.avatar}
                          alt={sp.name}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-full border border-[var(--border-subtle)] object-cover"
                        />
                        <div className="min-w-0 leading-tight">
                          <p className={`text-sm font-bold ${sp.nameColor}`}>{sp.name}</p>
                          <p className="text-xs text-[var(--ink-muted)]">{sp.role}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-amber-500 hover:bg-[var(--accent-amber-soft)] hover:text-[var(--accent-amber-ink)]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>{copied ? 'คัดลอกลิงก์เรียบร้อย!' : 'แชร์เรื่องนี้ให้คนในบ้านอ่าน'}</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Stories */}
        {relatedPosts.length > 0 && (
          <section className="mx-auto mt-16 max-w-6xl border-t border-[var(--border-subtle)] px-4 pt-10 sm:px-6">
            <div className="mb-6 flex items-baseline justify-between gap-3">
              <div>
                <p className="font-mono-label text-xs font-semibold text-[var(--accent-amber-ink)] uppercase">
                  KEEP READING · อ่านต่อเรื่องถัดไป
                </p>
                <h2 className="headline-section text-[var(--ink-primary)]">
                  เรื่องเล่าที่อากงอยากชวนอ่านต่อ
                </h2>
              </div>
              <Link
                to={`/channel/${post.Source_ID}`}
                className="text-xs font-semibold text-[var(--accent-amber-ink)] hover:underline"
              >
                ดูทั้งหมดในหมวดนี้ →
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {relatedPosts.map((rp) => (
                <StoryCard key={rp.Post_ID} post={rp} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
