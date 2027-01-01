import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'gongshare-color-scheme';

function getSystemScheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyScheme(stored: string | null) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) return;
  meta.content = stored === 'light' || stored === 'dark' ? stored : 'light dark';
}

export function ThemeToggle() {
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        applyScheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleToggle = () => {
    let currentStored: string | null = null;
    try {
      currentStored = localStorage.getItem(STORAGE_KEY);
    } catch {
      currentStored = null;
    }

    const system = getSystemScheme();
    const currentlyRendered =
      currentStored === 'light' || currentStored === 'dark' ? currentStored : system;
    const target: 'light' | 'dark' = currentlyRendered === 'dark' ? 'light' : 'dark';

    const nextStored = target === system ? null : target;
    try {
      if (nextStored) {
        localStorage.setItem(STORAGE_KEY, nextStored);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota / privacy mode errors; still apply visually
    }
    applyScheme(nextStored);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="สลับโหมดสว่างหรือโหมดมืด"
      title="สลับโหมดสว่าง / โหมดมืด"
      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]"
    >
      <span className="theme-icon-sun" aria-hidden="true">
        <Sun className="h-4 w-4" />
      </span>
      <span className="theme-icon-moon" aria-hidden="true">
        <Moon className="h-4 w-4" />
      </span>
    </button>
  );
}
