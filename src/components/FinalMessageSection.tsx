import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import type { SiteContent } from '../types';

interface FinalMessageSectionProps {
  content: SiteContent;
  onRestart: () => void;
}

export function FinalMessageSection({ content, onRestart }: FinalMessageSectionProps) {
  return (
    <section
      id="final"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden border-t border-white/10 bg-[#050505] px-6 py-28 text-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(200,255,0,0.09),transparent_50%)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-6xl"
      >
        <span className="mb-8 block font-mono text-[10px] uppercase tracking-[0.38em] text-[#c8ff00]">
          05 / END OF TRANSMISSION
        </span>

        <h2 className="text-monumental font-display font-bold uppercase text-white">
          {content.finalMessage}
        </h2>

        <div className="mt-14 flex justify-center">
          <MagneticButton
            id="restart-experience-btn"
            cursorLabel="REBOOT"
            onClick={onRestart}
            className="lime-glow inline-flex items-center gap-3 border border-[#c8ff00] bg-[#c8ff00]/10 px-10 py-4 font-mono text-xs uppercase tracking-[0.28em] text-[#c8ff00] transition-all hover:bg-[#c8ff00] hover:text-[#050505]"
          >
            <RotateCcw className="h-4 w-4" />
            {content.finalCta}
          </MagneticButton>
        </div>
      </motion.div>

      <footer className="absolute bottom-8 left-6 right-6 flex flex-col items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-[#666970] md:left-14 md:right-14 md:flex-row">
        <span>UNKNOWN® // 2026</span>
        <span>EXPERIMENTAL DIGITAL UNIVERSE</span>
      </footer>
    </section>
  );
}
