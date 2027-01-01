import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Hash } from 'lucide-react';
import type { BlogsDataset } from '../types';
import { StoryCard } from '../components/StoryCard';

interface TagPageProps {
  dataset: BlogsDataset;
}

export function TagPage({ dataset }: TagPageProps) {
  const { tag } = useParams();
  const decodedTag = decodeURIComponent(tag || '');

  const posts = dataset.data.filter((p) =>
    p.Tags.some((t) => t.toLowerCase() === decodedTag.toLowerCase())
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        กลับหน้าหลักอากงแชร์
      </Link>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]">
          <Hash className="h-5 w-5" />
        </span>
        <div>
          <h1 className="headline-section text-[var(--ink-primary)]">#{decodedTag}</h1>
          <p className="text-sm text-[var(--ink-muted)]">
            พบทั้งหมด {posts.length} บทความที่ติดแท็กนี้
          </p>
        </div>
      </div>

      {posts.length === 0 ? (
        <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--ink-muted)]">
          ไม่พบบทความที่ติดแท็ก #{decodedTag}
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <StoryCard key={post.Post_ID} post={post} />
          ))}
        </div>
      )}
    </main>
  );
}
