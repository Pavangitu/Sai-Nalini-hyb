import { useState } from 'react';
import { motion } from 'motion/react';
import { aspectClass, MemoryItem } from '../data/memories';
import { MemoryImage } from './MemoryImage';
import { Tilt3DCard } from './ThreeDAnimations';

interface MemoriesMasonryProps {
  memories: MemoryItem[];
  onOpenLightbox: (index: number) => void;
  onToggleFavorite: (id: string) => void;
}

/**
 * Displays the featured masonry gallery mixing photos and video reels with 3D tilt cards.
 * @param {MemoriesMasonryProps} props - Memory list and interaction callbacks.
 * @returns {JSX.Element} Masonry gallery section.
 */
export function MemoriesMasonry({
  memories,
  onOpenLightbox,
  onToggleFavorite,
}: MemoriesMasonryProps) {
  const [expanded, setExpanded] = useState(true);

  const initialCount = 12;
  const canExpand = memories.length > initialCount;
  const visibleItems = expanded || !canExpand ? memories : memories.slice(0, initialCount);

  return (
    <section id="memories-gallery" className="py-10 lg:py-section bg-light-surface-container-low/50">
      <div className="max-w-7xl mx-auto px-4 lg:px-page-margin">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-8 lg:mb-10">
          <div>
            <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
              Featured Masonry Archive
            </p>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
              Our Beautiful Memories ❤️
            </h2>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant mt-2 max-w-prose">
              A responsive 3D-interactive masonry gallery mixing portrait, landscape, and square
              frames. Tap any photograph or video reel to open the full-screen viewer.
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm self-start md:self-auto">
            <span className="font-label text-label-sm lg:text-label-lg text-light-on-surface-variant px-4 py-2 rounded-full bg-light-surface-container-lowest border border-rose-gold-light tabular-nums">
              Showing {visibleItems.length} of {memories.length}
            </span>
          </div>
        </div>

        <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3 lg:gap-gutter-md space-y-3 lg:space-y-gutter-md">
          {visibleItems.map((m, idx) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 18, rotateX: 8 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.03, 0.25) }}
              className="break-inside-avoid mb-3 lg:mb-gutter-md"
            >
              <Tilt3DCard intensity={8} scaleOnHover={1.02}>
                <article className="group bg-light-surface-container-lowest rounded-md border border-rose-gold-light shadow-sm overflow-hidden hover:border-rose-gold transition-colors">
                  <div
                    className="relative overflow-hidden bg-blush-soft cursor-pointer"
                    onClick={() => onOpenLightbox(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenLightbox(idx);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`View ${m.title} in lightbox`}
                  >
                    <MemoryImage
                      src={m.src}
                      alt={m.title}
                      className={`w-full ${aspectClass(m.aspect)} object-cover object-[50%_20%] transition-transform duration-photo-hover ease-photo-hover group-hover:scale-105`}
                    />
                    {m.mediaType === 'video' && (
                      <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center gap-1 shadow-sm">
                        <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                          play_arrow
                        </span>
                        {m.duration || 'Video'}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(m.id);
                      }}
                      aria-label={`Favorite ${m.title}`}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-light-surface-container-lowest/90 border border-rose-gold-light flex items-center justify-center text-light-primary hover:bg-blush-soft cursor-pointer z-30"
                    >
                      <span
                        className="material-symbols-outlined text-title-md"
                        style={{ fontVariationSettings: `'FILL' ${m.isFavorite ? 1 : 0}` }}
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                    </button>
                  </div>
                  <div className="p-2.5 lg:p-3">
                    <h3 className="font-title text-label-lg lg:text-title-md text-light-on-surface truncate">
                      {m.title}
                    </h3>
                    <p className="font-body text-label-sm lg:text-body-md text-light-on-surface-variant mt-0.5 line-clamp-2">
                      {m.caption}
                    </p>
                  </div>
                </article>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>

        {canExpand && (
          <div className="mt-8 lg:mt-10 flex flex-wrap items-center justify-center gap-gutter-md">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-full bg-light-primary text-light-on-primary shadow-sm border border-rose-gold transition-colors duration-state-change hover:bg-light-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                photo_library
              </span>
              <span className="font-label text-label-lg">
                {expanded ? `Show Featured ${initialCount}` : `View All Memories (${memories.length})`}
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
