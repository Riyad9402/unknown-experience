import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, X } from 'lucide-react';
import { trackEvent } from '../lib/api';
import type { GalleryItem, SiteContent } from '../types';

interface GallerySectionProps {
  content: SiteContent;
  gallery: GalleryItem[];
}

export function GallerySection({ content, gallery }: GallerySectionProps) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const openItem = (item: GalleryItem) => {
    setSelected(item);
    trackEvent('gallery_open', item.code);
  };

  return (
    <section
      id="gallery"
      className="relative min-h-screen w-full border-t border-white/10 bg-[#050505] px-6 py-28 md:px-14"
    >
      <div className="mb-16 flex flex-col justify-between gap-6 border-b border-white/10 pb-10 md:flex-row md:items-end">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-[#c8ff00]">
            04 / ARCHIVE
          </span>
          <h2 className="text-hero mt-3 font-display font-bold uppercase text-white">
            {content.galleryTitle}
          </h2>
        </div>
        <p className="max-w-xs font-mono text-[11px] uppercase leading-relaxed tracking-[0.2em] text-[#8a8d93]">
          Select any artifact to open full-spectrum inspection. Dynamically managed via the admin console.
        </p>
      </div>

      {/* Asymmetrical brutalist gallery grid */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
        {gallery.map((item, idx) => {
          const spanClass = idx % 3 === 0 ? 'md:col-span-7' : idx % 3 === 1 ? 'md:col-span-5' : 'md:col-span-12';
          const heightClass = idx % 3 === 2 ? 'h-[52vh] md:h-[62vh]' : 'h-[42vh] md:h-[52vh]';

          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => openItem(item)}
              data-cursor="VIEW"
              className={`group relative cursor-pointer ${spanClass}`}
            >
              <div className={`distortion-frame w-full border border-white/10 ${heightClass}`}>
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />

                <div className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center border border-white/20 bg-[#050505]/70 text-white opacity-0 transition-all duration-300 group-hover:border-[#c8ff00] group-hover:text-[#c8ff00] group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" />
                </div>

                <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between p-6">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#c8ff00]">
                      {item.code} // {item.category}
                    </span>
                    <h3 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight text-white md:text-3xl">
                      {item.title}
                    </h3>
                  </div>
                  <span className="hidden font-mono text-[10px] tracking-[0.24em] text-[#9b9ea5] sm:block">
                    {item.year}
                  </span>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Fullscreen cinematic lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050505]/96 p-4 backdrop-blur-xl md:p-12"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-6xl grid-cols-1 overflow-hidden border border-white/15 bg-[#0a0a0c] md:grid-cols-12"
            >
              <button
                aria-label="Close Preview"
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center border border-white/20 bg-[#050505]/80 text-white transition-colors hover:border-[#c8ff00] hover:text-[#c8ff00]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="md:col-span-8">
                <img
                  src={selected.imageUrl}
                  alt={selected.title}
                  className="h-[44vh] w-full object-cover md:h-[74vh]"
                />
              </div>

              <div className="flex flex-col justify-between p-6 md:col-span-4 md:p-10">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#c8ff00]">
                    {selected.code} // {selected.year}
                  </span>
                  <h3 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-white">
                    {selected.title}
                  </h3>
                  <p className="mt-5 text-sm leading-relaxed text-[#b2b5bc]">
                    {selected.description}
                  </p>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7b7e85]">
                  <div>CLASS: {selected.category}</div>
                  <div className="mt-2">SPEC: {selected.dimensions}</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
