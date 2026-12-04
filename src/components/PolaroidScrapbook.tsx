import { useState } from 'react';
import { motion } from 'motion/react';
import { MemoryItem } from '../data/memories';
import { MemoryImage } from './MemoryImage';
import { Tilt3DCard } from './ThreeDAnimations';

interface PolaroidScrapbookProps {
  memories: MemoryItem[];
  onOpenLightbox: (index: number) => void;
}

const ROTATIONS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0'];

/**
 * Renders the Polaroid Scrapbook grid with interactive 3D tilt and lift animations.
 * @param {PolaroidScrapbookProps} props - Memory archive and lightbox trigger.
 * @returns {JSX.Element} Polaroid scrapbook section.
 */
export function PolaroidScrapbook({ memories, onOpenLightbox }: PolaroidScrapbookProps) {
  const [visibleCount, setVisibleCount] = useState(48);
  const visibleItems = memories.slice(0, visibleCount);
  const allLoaded = visibleItems.length >= memories.length;

  return (
    <section
      id="scrapbook-section"
      className="py-10 lg:py-section bg-light-surface border-t border-rose-gold-light/60 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-page-margin relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-8 lg:mb-12">
          <div className="inline-flex items-center gap-gutter-sm text-rose-gold mb-2">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
              Friendship Scrapbook
            </span>
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>

          <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
            More Memories, More Smiles ❤️
          </h2>
          <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant mt-2">
            Handwritten Polaroid keepsakes with 3D tilt, overlapping frames, and favorite moments
            from our archive.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4 lg:gap-gutter-lg items-start">
          {visibleItems.map((m, idx) => {
            const rot = ROTATIONS[idx % ROTATIONS.length];
            const offset = idx % 2 === 1 ? 'sm:mt-4' : '';
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 16, rotateX: 10 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.03, 0.25) }}
                className={`${rot} ${offset} hover:rotate-0 transition-transform duration-300`}
              >
                <Tilt3DCard intensity={12} scaleOnHover={1.04}>
                  <article
                    onClick={() => onOpenLightbox(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenLightbox(idx);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    className="bg-light-surface-container-lowest p-2.5 pb-5 rounded border border-rose-gold-light shadow-md hover:border-rose-gold cursor-pointer"
                  >
                    <div className="relative overflow-hidden rounded-sm bg-blush-soft mb-2.5">
                      <MemoryImage
                        src={m.src}
                        alt={m.title}
                        className="w-full aspect-square object-cover object-[50%_20%]"
                      />
                      {m.mediaType === 'video' && (
                        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-light-scrim/75 text-light-inverse-on-surface font-label text-[10px]">
                          ▶ {m.duration}
                        </span>
                      )}
                    </div>
                    <p className="font-handwritten text-handwritten-md text-light-on-surface text-center leading-tight line-clamp-2">
                      {m.caption}
                    </p>
                  </article>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 lg:mt-12 flex flex-col items-center gap-gutter-sm">
          <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
            Showing {visibleItems.length} of {memories.length} Polaroids
          </span>
          {!allLoaded && (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => Math.min(memories.length, prev + 12))}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-full bg-light-primary text-light-on-primary shadow-sm border border-rose-gold transition-colors duration-state-change hover:bg-light-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add_circle
              </span>
              <span className="font-label text-label-lg">
                {allLoaded ? 'All Memories Loaded' : 'Load More Memories'}
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
