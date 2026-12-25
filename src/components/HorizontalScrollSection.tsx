import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { GalleryItem, SiteContent } from '../types';

gsap.registerPlugin(ScrollTrigger);

interface HorizontalScrollSectionProps {
  content: SiteContent;
  gallery: GalleryItem[];
}

const SLIDE_BG = ['#050505', '#0a0f04', '#08080a', '#050805'];

export function HorizontalScrollSection({ content, gallery }: HorizontalScrollSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const totalScroll = () => Math.max(0, track.scrollWidth - window.innerWidth);

      gsap.to(track, {
        x: () => -totalScroll(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${totalScroll() + 200}`,
          scrub: 0.9,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              SLIDE_BG.length - 1,
              Math.floor(self.progress * SLIDE_BG.length)
            );
            section.style.backgroundColor = SLIDE_BG[idx];
          },
        },
      });
    }, section);

    return () => ctx.revert();
  }, [gallery.length]);

  const panels = [
    { word: content.scrollWords[0] || 'BREAK', sub: 'VERTICAL GRAVITY TERMINATED', img: gallery[0]?.imageUrl },
    { word: content.scrollWords[1] || 'THE', sub: 'HORIZONTAL AXIS ENGAGED', img: gallery[1]?.imageUrl },
    { word: content.scrollWords[2] || 'SCROLL', sub: 'FREQUENCY // 144HZ', img: gallery[2]?.imageUrl },
    { word: content.scrollWords[3] || 'SIGNAL', sub: 'END OF STATIC WEB', img: gallery[0]?.imageUrl },
  ];

  return (
    <section
      id="scroll"
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden border-t border-white/10 bg-[#050505] transition-colors duration-700"
    >
      <div className="pointer-events-none absolute left-6 right-6 top-20 z-20 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-[#8a8d93] md:left-14 md:right-14">
        <span>02 / BREAK THE SCROLL</span>
        <span className="text-[#c8ff00]">HORIZONTAL AXIS →</span>
      </div>

      <div
        ref={trackRef}
        className="flex h-full w-max items-center gap-16 px-8 md:gap-28 md:px-20"
      >
        {panels.map((panel, i) => (
          <div
            key={`${panel.word}-${i}`}
            className="relative flex h-[70vh] w-[82vw] flex-shrink-0 items-center justify-center md:w-[68vw]"
          >
            {/* Masked artwork backdrop */}
            {panel.img && (
              <div className="distortion-frame absolute inset-0 overflow-hidden border border-white/10 opacity-45">
                <img
                  src={panel.img}
                  alt={panel.word}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="relative z-10 text-center">
              <span className="mb-4 block font-mono text-[10px] uppercase tracking-[0.35em] text-[#c8ff00]">
                0{i + 1} — {panel.sub}
              </span>
              <h3 className="text-monumental font-display font-bold uppercase text-white">
                {panel.word}
              </h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
