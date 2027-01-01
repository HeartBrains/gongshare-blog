import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import type { BlogsDataset } from '../types';
import { getAccentClasses } from '../lib/format';
import { StoryCard } from '../components/StoryCard';

interface ChannelPageProps {
  dataset: BlogsDataset;
}

const CHANNEL_SCENES: Record<string, string> = {
  'world-trends': '/brand/gongshare-hero-sofa.webp',
  'thailand-future': '/brand/gongshare-hero-bangkok.webp',
  'everyday-science': '/brand/gongshare-scene-kitchen.webp',
  'wisdom-life': '/brand/gongshare-scene-stargazing.webp',
  'clean-energy': '/brand/gongshare-scene-train.webp',
  'family-stories': '/brand/gongshare-cast-lineup.webp',
};

export function ChannelPage({ dataset }: ChannelPageProps) {
  const { sourceId, slug } = useParams();
  const id = sourceId || slug || '';
  const [query, setQuery] = useState('');

  const source = dataset.sources.find((s) => s.id === id);
  const leadChar = dataset.characters.find((c) => c.id === (source?.leadCharacter || 'ahgong'));

  const posts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.data.filter((p) => {
      if (p.Source_ID !== id) return false;
      if (!q) return true;
      return `${p.Title_TH} ${p.Excerpt} ${p.Tags.join(' ')}`.toLowerCase().includes(q);
    });
  }, [dataset.data, id, query]);

  if (!source) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="headline-section text-[var(--ink-primary)]">ไม่พบหมวดหมู่เรื่องเล่านี้</h1>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับหน้าหลักอากงแชร์
        </Link>
      </main>
    );
  }

  const accent = getAccentClasses(source.accent);

  return (
    <main>
      <section className="gongshare-hero-backdrop border-b border-[var(--border-subtle)]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Link
              to="/"
              className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              กลับไปที่หน้าหลักอากงแชร์
            </Link>

            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${accent.pillBg}`}>
                <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
                <span>{source.badge} · {source.name}</span>
              </span>
              <span className="font-mono-label rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--ink-muted)]">
                {source.postCount} บทความ
              </span>
            </div>

            <h1 className="headline-hero text-[var(--ink-primary)]">{source.labelTh}</h1>
            <p className="mt-3 max-w-2xl text-base leading-[1.8] text-[var(--ink-secondary)]">
              {source.description}
            </p>

            {leadChar && (
              <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 shadow-xs">
                <img
                  src={leadChar.avatar}
                  alt={leadChar.nameTh}
                  width={42}
                  height={42}
                  className="h-10 w-10 rounded-full border border-amber-500/40 object-cover"
                />
                <div className="text-xs leading-snug">
                  <p className="font-semibold text-[var(--ink-primary)]">
                    ตัวละครนำหมวดนี้: {leadChar.nameTh} ({leadChar.age})
                  </p>
                  <p className="text-[var(--ink-muted)]">{leadChar.catchphrase}</p>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
              <img
                src={CHANNEL_SCENES[source.id] || '/brand/gongshare-hero-bangkok.webp'}
                alt={source.labelTh}
                className="aspect-video w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
            บทความในหมวด {source.shortLabel} ({posts.length})
          </h2>
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`ค้นหาในหมวด ${source.shortLabel}...`}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-4 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <StoryCard key={post.Post_ID} post={post} priority={i < 3} />
          ))}
        </div>
      </section>
    </main>
  );
}
