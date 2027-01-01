import { Link } from 'react-router-dom';
import type { GongshareSource } from '../types';

interface FooterProps {
  sources: GongshareSource[];
  totalPublished: number;
  totalPodcasts?: number;
  totalFeeds?: number;
  totalGallery?: number;
  onOpenProfile?: () => void;
}

export function Footer({
  sources,
  totalPublished,
  totalPodcasts = 0,
  totalFeeds = 0,
  totalGallery = 0,
  onOpenProfile,
}: FooterProps) {
  return (
    <footer className="manga-screentone mt-16 border-t-2 border-[var(--panel-border)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="manga-panel grid gap-10 rounded-2xl p-6 sm:p-8 md:grid-cols-12">
          {/* Brand Colophon */}
          <div className="md:col-span-5">
            <div className="mb-3 flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="ดูข้อมูลอากงชัยและหลานๆ"
                title="คลิกดูข้อมูลอากงชัย น้องภีม และน้องมิวนิค"
                className="shrink-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
              >
                <img
                  src="/brand/avatar-ahgong.webp"
                  alt="อากงชัย"
                  width={48}
                  height={48}
                  className="comic-badge-ink h-12 w-12 rounded-xl object-cover transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                />
              </button>
              <div>
                <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  อากงแชร์ (Gongshare)
                </p>
                <p className="font-mono-label text-[11px] font-semibold text-[var(--accent-amber-ink)]">
                  gongshare.asoulo.com · VOL. 01
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-[1.8] text-[var(--ink-secondary)]">
              คลังเรื่องเล่าโลก วิทยาศาสตร์ สุขภาพ และเทคโนโลยีไทยแห่งอนาคต สไตล์มังงะ-คอมิกอบอุ่น
              ถ่ายทอดผ่านบทสนทนาระหว่างอากงชัย กับสองหลานชาย น้องภีม และ น้องมิวนิค
              บนโครงสร้าง Cloudflare Workers เดียวกับเครือ Asoulo
            </p>
          </div>

          {/* Channels */}
          <div className="md:col-span-4">
            <h3 className="font-mono-label mb-3 inline-block rounded border border-[var(--panel-border)] bg-[var(--accent-amber-soft)] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[var(--accent-amber-ink)] uppercase">
              หมวดเรื่องเล่า ({totalPublished} ตอน)
            </h3>
            <ul className="space-y-2 text-sm">
              {sources.map((src) => (
                <li key={src.id}>
                  <Link
                    to={`/channel/${src.id}`}
                    className="inline-flex items-center gap-2 font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-amber-ink)]"
                  >
                    <span>{src.labelTh}</span>
                    <span className="font-mono-label text-xs text-[var(--ink-muted)]">
                      ({src.postCount})
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ecosystem & API */}
          <div className="md:col-span-3">
            <h3 className="font-mono-label mb-3 inline-block rounded border border-[var(--panel-border)] bg-[var(--bg-surface-soft)] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[var(--ink-primary)] uppercase">
              Asoulo Network &amp; API
            </h3>
            <ul className="space-y-2 text-sm font-medium text-[var(--ink-secondary)]">
              <li>
                <Link to="/podcast" className="font-bold text-[var(--accent-amber-ink)] hover:underline">
                  Blog เสียง Gongshare Podcast ({totalPodcasts || 13} ตอน)
                </Link>
              </li>
              <li>
                <Link to="/feed" className="font-bold text-[var(--accent-coral-ink)] hover:underline">
                  Social Feed การ์ตูนรายวัน ({totalFeeds || 6} แผ่น)
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="font-bold text-[var(--accent-sky-ink)] hover:underline">
                  แกลเลอรีเหตุการณ์สำคัญ ({totalGallery || 10} ภาพ)
                </Link>
              </li>
              <li>
                <Link to="/sources" className="hover:text-[var(--accent-amber-ink)]">
                  สถานะ Google Sheets &amp; ระบบซิงก์
                </Link>
              </li>
              <li>
                <a href="/api/blogs" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-amber-ink)]">
                  JSON Feed API (/api/blogs)
                </a>
              </li>
              <li>
                <a href="/api/podcasts" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-amber-ink)]">
                  Podcast JSON API (/api/podcasts)
                </a>
              </li>
              <li>
                <a href="/api/social-feed" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-amber-ink)]">
                  Social Feed API (/api/social-feed)
                </a>
              </li>
              <li>
                <a href="/api/gallery" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-amber-ink)]">
                  Gallery Events API (/api/gallery)
                </a>
              </li>
              <li>
                <a href="/api/rss.xml" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-amber-ink)]">
                  RSS 2.0 Feed (/api/rss.xml)
                </a>
              </li>
              <li>
                <a
                  href="https://blog.asoulo.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--accent-amber-ink)]"
                >
                  Asoulo Daily Knowledge Hub ↗
                </a>
              </li>
              <li>
                <a
                  href="https://play.appronin.com/demo/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--accent-amber-ink)]"
                >
                  PlayRonin Demo Hub ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1 text-xs font-medium text-[var(--ink-muted)]">
          <p>© {new Date().getFullYear()} Gongshare (อากงแชร์) · Asoulo Ecosystem</p>
          <p>Transformative Storytelling · ให้เครดิตคลิป YouTube ต้นทางทุกบทความ</p>
        </div>
      </div>
    </footer>
  );
}
