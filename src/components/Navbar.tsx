import { Link, useLocation } from 'react-router-dom';
import { Database, Rss } from 'lucide-react';
import type { GongshareSource } from '../types';
import { getAccentClasses } from '../lib/format';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  sources: GongshareSource[];
  totalPublished: number;
}

export function Navbar({ sources, totalPublished }: NavbarProps) {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand lockup — Ah-Gong 3D emblem + Gongshare Thai/EN title */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
        >
          <img
            src="/brand/avatar-ahgong.webp"
            alt="อากงชัย — Gongshare"
            width={38}
            height={38}
            className="h-9 w-9 rounded-full border-2 border-amber-500/60 object-cover shadow-sm transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-base font-bold tracking-tight text-[var(--ink-primary)] sm:text-lg">
              อากงแชร์
            </span>
            <span className="font-ui text-[10px] font-semibold tracking-wider text-[var(--accent-amber-ink)] uppercase">
              gongshare.asoulo
            </span>
          </div>
        </Link>

        {/* Center Channel Pill Navigation (mirrors blog.asoulo.com header pills) */}
        <nav
          aria-label="หมวดหมู่บทความหลัก"
          className="no-scrollbar hidden min-w-0 flex-1 items-center justify-center gap-1.5 overflow-x-auto px-2 lg:flex"
        >
          <Link
            to="/"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              isHome
                ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-xs'
                : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <span>ทั้งหมด</span>
            <span className="font-mono-label text-xs opacity-75">({totalPublished})</span>
          </Link>

          {sources.slice(0, 5).map((src) => {
            const active =
              location.pathname === `/channel/${src.id}` ||
              location.pathname === `/category/${src.id}`;
            const accent = getAccentClasses(src.accent);
            return (
              <Link
                key={src.id}
                to={`/channel/${src.id}`}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] ring-1 ring-[var(--border-strong)] shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${accent.dot}`} aria-hidden="true" />
                <span>{src.shortLabel}</span>
                <span className="font-mono-label text-xs text-[var(--ink-muted)]">
                  {src.postCount}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right Utility Controls (mirrors blog.asoulo.com: Sheets ●, RSS, Theme Toggle, Sister Hub) */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/sources"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              location.pathname === '/sources'
                ? 'border-amber-500/60 bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
            }`}
            title="ดูฐานข้อมูล Google Sheets และทะเบียนตัวละคร"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber-ink)]"
          >
            <Rss className="h-4 w-4" aria-hidden="true" />
          </a>

          <ThemeToggle />

          <a
            href="https://blog.asoulo.com/"
            target="_blank"
            rel="noopener noreferrer"
            title="ไปยัง Asoulo Knowledge Hub"
            className="hidden items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] sm:inline-flex"
          >
            <span>Asoulo</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      {/* Mobile horizontal scrollable channel bar */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)]/70 px-4 py-2 lg:hidden">
        <Link
          to="/"
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
            isHome
              ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
          }`}
        >
          ทั้งหมด ({totalPublished})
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
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                active
                  ? 'border-amber-500/60 bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]'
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
