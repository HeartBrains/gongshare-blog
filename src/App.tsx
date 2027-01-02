import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import type { BlogsDataset, GalleryDataset, PodcastsDataset, SocialFeedDataset } from './types';
import {
  fetchBlogsDataset,
  fetchGalleryDataset,
  fetchPodcastsDataset,
  fetchSocialFeedDataset,
} from './lib/data';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FamilyProfileModal } from './components/FamilyProfileModal';
import { HomePage } from './pages/HomePage';
import { ChannelPage } from './pages/ChannelPage';
import { ArticlePage } from './pages/ArticlePage';
import { TagPage } from './pages/TagPage';
import { SourcesPage } from './pages/SourcesPage';
import { PodcastIndexPage } from './pages/PodcastIndexPage';
import { PodcastDetailPage } from './pages/PodcastDetailPage';
import { SocialFeedPage } from './pages/SocialFeedPage';
import { GalleryPage } from './pages/GalleryPage';

function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 560);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="กลับขึ้นด้านบน"
      className="comic-badge-ink fixed right-5 bottom-5 z-40 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-amber-400 text-stone-950 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-amber-300"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}

export function App() {
  const [dataset, setDataset] = useState<BlogsDataset | null>(null);
  const [podcasts, setPodcasts] = useState<PodcastsDataset | null>(null);
  const [gallery, setGallery] = useState<GalleryDataset | null>(null);
  const [socialFeed, setSocialFeed] = useState<SocialFeedDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const loadData = useCallback(async (force = false) => {
    try {
      if (force) setSyncing(true);
      else setLoading(true);
      const [blogData, podcastData, galleryData, feedData] = await Promise.all([
        fetchBlogsDataset(force),
        fetchPodcastsDataset(force).catch(() => null),
        fetchGalleryDataset(force).catch(() => null),
        fetchSocialFeedDataset(force).catch(() => null),
      ]);
      setDataset(blogData);
      if (podcastData) setPodcasts(podcastData);
      if (galleryData) setGallery(galleryData);
      if (feedData) setSocialFeed(feedData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  if (loading && !dataset) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--bg-canvas)] px-4 text-center">
        <img
          src="/brand/avatar-ahgong.webp"
          alt="อากงชัย"
          width={72}
          height={72}
          className="h-18 w-18 animate-pulse rounded-full border-2 border-amber-500/60 object-cover"
        />
        <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
          อากงกำลังเปิดสมุดเรื่องเล่าให้หลานๆ...
        </p>
      </div>
    );
  }

  if (error || !dataset) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--bg-canvas)] px-4 text-center">
        <p className="font-display text-xl font-bold text-[var(--ink-primary)]">
          {error || 'ไม่พบข้อมูลบทความ'}
        </p>
        <button
          type="button"
          onClick={() => loadData(true)}
          className="cursor-pointer rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
        >
          ลองโหลดใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  const totalGallery = gallery?.total ?? gallery?.count ?? 0;
  const totalHealthPosts = dataset.data.filter((post) =>
    post.Tags.some((t) => t.toLowerCase() === 'สุขภาพดี')
  ).length;

  return (
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <Navbar
          sources={dataset.sources}
          totalPublished={dataset.totalPublished}
          totalPodcasts={podcasts?.count ?? 0}
          totalFeeds={socialFeed?.count ?? 0}
          totalGallery={totalGallery}
          totalHealthPosts={totalHealthPosts}
          onOpenProfile={() => setProfileOpen(true)}
        />
        <div className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  dataset={dataset}
                  podcasts={podcasts}
                  gallery={gallery}
                  socialFeed={socialFeed}
                  onSync={() => loadData(true)}
                  syncing={syncing}
                />
              }
            />
            <Route
              path="/gallery"
              element={
                gallery ? (
                  <GalleryPage gallery={gallery} />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route
              path="/feed"
              element={
                socialFeed ? (
                  <SocialFeedPage socialFeed={socialFeed} podcasts={podcasts} />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route
              path="/podcast"
              element={
                podcasts ? (
                  <PodcastIndexPage
                    podcasts={podcasts}
                    blogs={dataset}
                    socialFeed={socialFeed}
                  />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route
              path="/podcast/:slug"
              element={
                podcasts ? (
                  <PodcastDetailPage podcasts={podcasts} blogs={dataset} />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route
              path="/channel/:sourceId"
              element={<ChannelPage dataset={dataset} podcasts={podcasts} />}
            />
            <Route
              path="/category/:slug"
              element={<ChannelPage dataset={dataset} podcasts={podcasts} />}
            />
            <Route
              path="/blog/:sourceId/:slug"
              element={<ArticlePage dataset={dataset} podcasts={podcasts} />}
            />
            <Route
              path="/blog/:slug"
              element={<ArticlePage dataset={dataset} podcasts={podcasts} />}
            />
            <Route path="/tag/:tag" element={<TagPage dataset={dataset} />} />
            <Route
              path="/sources"
              element={<SourcesPage dataset={dataset} podcasts={podcasts} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Footer
          sources={dataset.sources}
          totalPublished={dataset.totalPublished}
          totalPodcasts={podcasts?.count ?? 0}
          totalFeeds={socialFeed?.count ?? 0}
          totalGallery={totalGallery}
          onOpenProfile={() => setProfileOpen(true)}
        />
        <BackToTopButton />
        <FamilyProfileModal
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          characters={dataset.characters}
          sources={dataset.sources}
          totalPublished={dataset.totalPublished}
          totalPodcasts={podcasts?.count ?? 0}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;
