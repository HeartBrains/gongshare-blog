import { Link } from 'react-router-dom';
import type { GongshareSource } from '../types';

interface FooterProps {
  sources: GongshareSource[];
  totalPublished: number;
}

export function Footer({ sources, totalPublished }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand summary with 3D cast lineup */}
          <div className="md:col-span-5">
            <div className="mb-3 flex items-center gap-3">
              <img
                src="/brand/avatar-ahgong.webp"
                alt="อากงชัย"
                width={44}
                height={44}
                className="h-11 w-11 rounded-full border-2 border-amber-500/60 object-cover"
              />
              <div>
                <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  อากงแชร์ (Gongshare)
                </p>
                <p className="font-ui text-xs text-[var(--ink-muted)]">
                  gongshare.asoulo.com · Better World Here
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-[1.75] text-[var(--ink-secondary)]">
              คลังเรื่องเล่าโลก วิทยาศาสตร์ สุขภาพ และเทคโนโลยีไทยแห่งอนาคต — ถ่ายทอดอย่างอบอุ่น
              ผ่านบทสนทนาระหว่างอากงชัย (70 ปี) กับสองหลานชาย น้องภีม และ น้องมิวนิค (5 ขวบ)
              บนสถาปัตยกรรม Serverless เดียวกับเครือ Asoulo
            </p>
          </div>

          {/* Channels */}
          <div className="md:col-span-4">
            <h3 className="font-ui mb-3 text-xs font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
              หมวดเรื่องเล่า ({totalPublished} บทความ)
            </h3>
            <ul className="space-y-2 text-sm">
              {sources.map((src) => (
                <li key={src.id}>
                  <Link
                    to={`/channel/${src.id}`}
                    className="inline-flex items-center gap-2 text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-amber-ink)]"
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

          {/* Ecosystem & Technical Links */}
          <div className="md:col-span-3">
            <h3 className="font-ui mb-3 text-xs font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
              เครือข่าย Asoulo & API
            </h3>
            <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
              <li>
                <Link to="/sources" className="hover:text-[var(--accent-amber-ink)]">
                  สถานะ Google Sheets & ตัวละคร
                </Link>
              </li>
              <li>
                <a href="/api/blogs" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-amber-ink)]">
                  JSON Feed API (/api/blogs)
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

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--ink-muted)]">
          <p>© {new Date().getFullYear()} Gongshare (อากงแชร์) · Asoulo Ecosystem</p>
          <p>Transformative Storytelling · ให้เครดิตคลิป YouTube ต้นทางทุกบทความ</p>
        </div>
      </div>
    </footer>
  );
}
