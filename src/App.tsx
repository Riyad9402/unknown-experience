import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { FilmGrain } from './components/FilmGrain';
import { CustomCursor } from './components/CustomCursor';
import { Navigation } from './components/Navigation';
import { HeroSection } from './components/HeroSection';
import { VoidSection } from './components/VoidSection';
import { HorizontalScrollSection } from './components/HorizontalScrollSection';
import { ChaosSection } from './components/ChaosSection';
import { GallerySection } from './components/GallerySection';
import { FinalMessageSection } from './components/FinalMessageSection';
import { ContactDrawer } from './components/ContactDrawer';
import { AdminDashboard } from './components/AdminDashboard';
import { DEFAULT_CONTENT, DEFAULT_GALLERY } from './data/defaults';
import { fetchContent, fetchGallery, trackEvent } from './lib/api';
import type { GalleryItem, SiteContent } from './types';

export default function App() {
  const [entered, setEntered] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);

  useEffect(() => {
    trackEvent('page_view', 'root');
    fetchContent().then(setContent).catch(() => {});
    fetchGallery().then(setGallery).catch(() => {});
  }, []);

  // Initialize Lenis smooth scrolling for the main experience
  useEffect(() => {
    if (isAdmin) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [isAdmin]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEnter = () => {
    setEntered(true);
    trackEvent('enter_click', 'hero');
    setTimeout(() => scrollTo('void'), 120);
  };

  const handleRestart = () => {
    trackEvent('restart_click', 'final');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <FilmGrain />
      <CustomCursor />

      <Navigation
        entered={entered}
        isAdmin={isAdmin}
        onNavigate={scrollTo}
        onOpenContact={() => setContactOpen(true)}
        onOpenAdmin={() => {
          setIsAdmin((prev) => !prev);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }}
      />

      {isAdmin ? (
        <AdminDashboard
          gallery={gallery}
          setGallery={setGallery}
          content={content}
          setContent={setContent}
          onExit={() => setIsAdmin(false)}
        />
      ) : (
        <main>
          <HeroSection content={content} entered={entered} onEnter={handleEnter} />
          <VoidSection content={content} />
          <HorizontalScrollSection content={content} gallery={gallery} />
          <ChaosSection content={content} />
          <GallerySection content={content} gallery={gallery} />
          <FinalMessageSection content={content} onRestart={handleRestart} />
        </main>
      )}

      <ContactDrawer open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
