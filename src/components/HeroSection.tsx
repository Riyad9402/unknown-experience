import { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import type { SiteContent } from '../types';

const HeroScene = lazy(() => import('./HeroScene'));

interface HeroSectionProps {
  content: SiteContent;
  entered: boolean;
  onEnter: () => void;
}

export function HeroSection({ content, entered, onEnter }: HeroSectionProps) {
  const words = content.heroTitle.split(' ');

  return (
    <section
      id="hero"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#050505] px-6 py-24 text-center"
    >
      {/* Subtle radial atmospheric depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(200,255,0,0.08),transparent_55%)]"
      />

      {/* Lazy-loaded 3D monolith */}
      <Suspense fallback={null}>
        <HeroScene />
      </Suspense>

      {/* Main content */}
      <div className="relative z-10 flex max-w-6xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.34em] text-[#c8ff00]/90 md:text-[11px]"
        >
          <span className="inline-block h-px w-8 bg-[#c8ff00]/60" />
          TRANSMISSION // 00.00.26
          <span className="inline-block h-px w-8 bg-[#c8ff00]/60" />
        </motion.div>

        <h1 className="text-hero font-display font-bold uppercase text-white">
          {words.map((word, idx) => (
            <span key={`${word}-${idx}`} className="inline-block overflow-hidden pr-[0.22em]">
              <motion.span
                className={`inline-block ${
                  word.includes('NOT') || word.includes('HERE.') ? 'text-[#c8ff00] lime-glow-text' : ''
                }`}
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: 0.8,
                  delay: 0.18 + idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.65 }}
          className="mt-8 max-w-xl font-mono text-xs uppercase tracking-[0.24em] text-[#9b9ea5] md:text-sm"
        >
          {content.heroSubtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="mt-12"
        >
          <MagneticButton
            id="enter-experience-btn"
            cursorLabel="ENTER"
            onClick={onEnter}
            className="lime-glow group relative inline-flex items-center gap-3 bg-[#c8ff00] px-10 py-4 font-mono text-xs font-medium uppercase tracking-[0.3em] text-[#050505] transition-transform duration-300 hover:scale-105 md:px-14 md:py-5"
          >
            <span>{entered ? 'DESCEND' : content.heroCta}</span>
            <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
          </MagneticButton>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.75 }}
        transition={{ delay: 1.3, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.32em] text-[#7b7e85]">
          {entered ? 'SCROLL TO EXPLORE' : 'CLICK ENTER TO INITIALIZE'}
        </span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          className="h-8 w-px bg-gradient-to-b from-[#c8ff00] to-transparent"
        />
      </motion.div>
    </section>
  );
}
