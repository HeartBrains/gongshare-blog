import { Link, useLocation } from 'react-router-dom';
import { Database, Headphones, HeartPulse, Images, Newspaper, Rss } from 'lucide-react';
import type { GongshareSource } from '../types';
import { getAccentClasses } from '../lib/format';
import { ThemeToggle } from './ThemeToggle';

const HEALTH_TAG_HREF = `/tag/${encodeURIComponent('สุขภาพดี')}`;

interface NavbarProps {
  sources: GongshareSource[];
  totalPublished: number;
  totalPodcasts?: number;
  totalFeeds?: number;
  totalGallery?: number;
  totalHealthPosts?: number;
  onOpenProfile?: () => void;
}

export function Navbar({
  sources,
  totalPublished,
  totalPodcasts = 0,
  totalFeeds = 0,
  totalGallery = 0,
  totalHealthPosts = 0,
  onOpenProfile,
}: NavbarProps) {
  const location = useLocation();
  const decodedPath = (() => {
    try {
      return decodeURIComponent(location.pathname);
    } catch {
      return location.pathname;
    }
  })();
  const isHome = location.pathname === '/';
  const isPodcast = location.pathname === '/podcast' || location.pathname.startsWith('/podcast/');
  const isFeed = location.pathname === '/feed' || location.pathname.startsWith('/feed/');
  const isGallery = location.pathname === '/gallery' || location.pathname.startsWith('/gallery/');
  const isHealthTag = decodedPath === '/tag/สุขภาพดี';

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[var(--panel-border)] bg-[var(--bg-header)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Manga Magazine Masthead Brand + Clickable Profile Picture */}
        <div className="flex shrink-0 items-center gap-2.5 pr-1">
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="ดูข้อมูลอากงชัยและหลานๆ"
            title="คลิกดูข้อมูลอากงชัย น้องภีม และน้องมิวนิค"
            className="group relative shrink-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
          >
            <img
              src="/brand/avatar-ahgong.webp"
              alt="อากงชัย — คลิกดูข้อมูลครอบครัวอากงแชร์"
              width={40}
              height={40}
              className="comic-badge-ink h-10 w-10 rounded-xl object-cover transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:ring-2 group-hover:ring-amber-400"
            />
          </button>

          <Link
            to="/"
            className="flex flex-col leading-none rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
          >
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg font-bold tracking-tight text-[var(--ink-primary)] sm:text-[1.22rem]">
                อากงแชร์
              </span>
              <span className="hidden rounded border border-[var(--panel-border)] bg-amber-400 px-1.5 py-0.5 font-mono-label text-[9px] font-bold text-stone-950 uppercase sm:inline-block">
                MANGA HUB
              </span>
            </div>
            <span className="font-mono-label mt-1 text-[10px] font-semibold tracking-wider text-[var(--accent-amber-ink)] uppercase">
              gongshare.asoulo.com
            </span>
          </Link>
        </div>

        {/* Center Channel Navigation Tabs (Manga Magazine Section Tabs) */}
        <nav
          aria-label="หมวดหมู่บทความหลัก"
          className="no-scrollbar hidden min-w-0 flex-1 items-center justify-center gap-1.5 overflow-x-auto px-1 lg:flex"
        >
          <Link
            to="/"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-[13px] font-bold transition-all ${
              isHome
                ? 'border-[var(--panel-border)] bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-[2px_2px_0_var(--accent-amber)]'
                : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--panel-border)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <span>ทั้งหมด</span>
            <span className="font-mono-label text-xs opacity-80">({totalPublished})</span>
          </Link>

          <Link
            to="/podcast"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-[13px] font-bold transition-all ${
              isPodcast
                ? 'border-[var(--panel-border)] bg-amber-400 text-stone-950 shadow-[2px_2px_0_var(--ink-shadow-color)]'
                : 'border-[var(--panel-border)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)] hover:bg-amber-300 hover:text-stone-950'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Podcast</span>
            {totalPodcasts > 0 && (
              <span className="font-mono-label text-xs opacity-85">({totalPodcasts})</span>
            )}
          </Link>

          <Link
            to="/feed"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-[13px] font-bold transition-all ${
              isFeed
                ? 'border-[var(--panel-border)] bg-rose-500 text-white shadow-[2px_2px_0_var(--ink-shadow-color)]'
                : 'border-[var(--panel-border)] bg-[var(--accent-coral-soft)] text-[var(--accent-coral-ink)] hover:bg-rose-500 hover:text-white'
            }`}
          >
            <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Social Feed</span>
            {totalFeeds > 0 && (
              <span className="font-mono-label text-xs opacity-85">({totalFeeds})</span>
            )}
          </Link>

          <Link
            to="/gallery"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-[13px] font-bold transition-all ${
              isGallery
                ? 'border-[var(--panel-border)] bg-sky-400 text-stone-950 shadow-[2px_2px_0_var(--ink-shadow-color)]'
                : 'border-[var(--panel-border)] bg-[var(--accent-sky-soft)] text-[var(--accent-sky-ink)] hover:bg-sky-300 hover:text-stone-950'
            }`}
          >
            <Images className="h-3.5 w-3.5" aria-hidden="true" />
            <span>แกลเลอรี</span>
            {totalGallery > 0 && (
              <span className="font-mono-label text-xs opacity-85">({totalGallery})</span>
            )}
          </Link>

          <Link
            to={HEALTH_TAG_HREF}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-[13px] font-bold transition-all ${
              isHealthTag
                ? 'border-[var(--panel-border)] bg-emerald-500 text-white shadow-[2px_2px_0_var(--ink-shadow-color)]'
                : 'border-[var(--panel-border)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)] hover:bg-emerald-400 hover:text-stone-950'
            }`}
          >
            <HeartPulse className="h-3.5 w-3.5" aria-hidden="true" />
            <span>สุขภาพดี</span>
            {totalHealthPosts > 0 && (
              <span className="font-mono-label text-xs opacity-85">({totalHealthPosts})</span>
            )}
          </Link>
        </nav>

        {/* Right Comic Stamp Utilities */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/sources"
            className={`comic-badge-ink inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 ${
              location.pathname === '/sources'
                ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]'
                : 'bg-[var(--bg-surface)] text-[var(--ink-primary)]'
            }`}
            title="ดูฐานข้อมูล Google Sheets และสถานะระบบ"
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Sheets</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
          </Link>

          <a
            href="/api/rss.xml"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="RSS Feed ของอากงแชร์"
            title="RSS Feed"
            className="comic-badge-ink inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)]"
          >
            <Rss className="h-4 w-4" aria-hidden="true" />
          </a>

          <ThemeToggle />

          <a
            href="https://blog.asoulo.com/"
            target="_blank"
            rel="noopener noreferrer"
            title="ไปยัง Asoulo Knowledge Hub"
            className="comic-badge-ink hidden items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent-amber-soft)] sm:inline-flex"
          >
            <span>Asoulo</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      {/* Mobile horizontal scrollable manga section strip */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] px-4 py-2 lg:hidden">
        <Link
          to="/"
          className={`inline-flex shrink-0 items-center gap-1 rounded-lg border-2 px-3 py-1 text-xs font-bold ${
            isHome
              ? 'border-[var(--panel-border)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
              : 'border-[var(--panel-border)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
          }`}
        >
          ทั้งหมด ({totalPublished})
        </Link>
        <Link
          to="/podcast"
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-xs font-bold ${
            isPodcast
              ? 'border-[var(--panel-border)] bg-amber-400 text-stone-950'
              : 'border-[var(--panel-border)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]'
          }`}
        >
          <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Podcast{totalPodcasts > 0 ? ` (${totalPodcasts})` : ''}</span>
        </Link>
        <Link
          to="/feed"
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-xs font-bold ${
            isFeed
              ? 'border-[var(--panel-border)] bg-rose-500 text-white'
              : 'border-[var(--panel-border)] bg-[var(--accent-coral-soft)] text-[var(--accent-coral-ink)]'
          }`}
        >
          <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Social Feed{totalFeeds > 0 ? ` (${totalFeeds})` : ''}</span>
        </Link>
        <Link
          to="/gallery"
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-xs font-bold ${
            isGallery
              ? 'border-[var(--panel-border)] bg-sky-400 text-stone-950'
              : 'border-[var(--panel-border)] bg-[var(--accent-sky-soft)] text-[var(--accent-sky-ink)]'
          }`}
        >
          <Images className="h-3.5 w-3.5" aria-hidden="true" />
          <span>แกลเลอรี{totalGallery > 0 ? ` (${totalGallery})` : ''}</span>
        </Link>
        <Link
          to={HEALTH_TAG_HREF}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-xs font-bold ${
            isHealthTag
              ? 'border-[var(--panel-border)] bg-emerald-500 text-white'
              : 'border-[var(--panel-border)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]'
          }`}
        >
          <HeartPulse className="h-3.5 w-3.5" aria-hidden="true" />
          <span>สุขภาพดี{totalHealthPosts > 0 ? ` (${totalHealthPosts})` : ''}</span>
        </Link>
        {sources.map((src) => {
          const active =
            location.pathname === `/channel/${src.id}` ||
            location.pathname === `/category/${src.id}`;
          const accent = getAccentClasses(src.accent);
          return (
            <Link
              key={src.id}
              to={`/channel/${src.id}`}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-2.5 py-1 text-xs font-semibold ${
                active
                  ? 'border-[var(--panel-border)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
              <span>{src.shortLabel}</span>
              <span className="font-mono-label opacity-70">{src.postCount}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
