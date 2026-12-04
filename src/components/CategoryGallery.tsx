import { useState } from 'react';
import { motion } from 'motion/react';
import { CATEGORIES, MemoryItem } from '../data/memories';
import { MemoryImage } from './MemoryImage';
import { Tilt3DCard } from './ThreeDAnimations';

interface CategoryGalleryProps {
  memories: MemoryItem[];
  onOpenLightbox: (index: number) => void;
}

/**
 * Renders the tabbed 10-category gallery with 3D interactive cards.
 * @param {CategoryGalleryProps} props - Full memory list and lightbox trigger.
 * @returns {JSX.Element} Category gallery section.
 */
export function CategoryGallery({ memories, onOpenLightbox }: CategoryGalleryProps) {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);

  const filteredWithIndices = memories
    .map((item, globalIndex) => ({ item, globalIndex }))
    .filter(({ item }) => item.category === activeCategory);

  return (
    <section
      id="categories-section"
      className="py-10 lg:py-section bg-blush-soft/45 border-t border-rose-gold-light/60"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-page-margin">
        <div className="mb-6 lg:mb-8">
          <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
            Curated Albums
          </p>
          <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
            Memory Categories
          </h2>
          <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant mt-2">
            Explore all 10 dedicated collections—switch smoothly between moods, trips, and
            celebrations.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Memory categories"
          className="flex lg:flex-wrap items-center gap-2 lg:gap-gutter-sm overflow-x-auto no-scrollbar pb-3 mb-5 lg:mb-8"
        >
          {CATEGORIES.map((cat) => {
            const isSelected = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-full border font-label text-label-sm lg:text-label-lg transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-light-primary text-light-on-primary border-rose-gold'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-rose-gold-light hover:bg-blush-soft'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, y: 12, rotateX: 6 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.32 }}
          role="tabpanel"
          tabIndex={0}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 lg:gap-gutter-md perspective-1000"
        >
          {filteredWithIndices.length === 0 ? (
            <div className="col-span-full py-12 text-center bg-light-surface-container-lowest rounded-lg border border-rose-gold-light">
              <p className="font-body text-body-lg text-light-on-surface-variant">
                No memories in this category yet. Upload a photo or video to add one!
              </p>
            </div>
          ) : (
            filteredWithIndices.map(({ item, globalIndex }) => (
              <Tilt3DCard key={item.id} intensity={10} scaleOnHover={1.03}>
                <article
                  onClick={() => onOpenLightbox(globalIndex)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenLightbox(globalIndex);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group bg-light-surface-container-lowest rounded-md border border-rose-gold-light shadow-sm overflow-hidden hover:border-rose-gold cursor-pointer"
                >
                  <div className="relative overflow-hidden bg-blush-soft">
                    <MemoryImage
                      src={item.src}
                      alt={item.title}
                      className="w-full aspect-square object-cover object-[50%_20%] transition-transform duration-photo-hover group-hover:scale-105"
                    />
                    {item.mediaType === 'video' && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                          play_arrow
                        </span>
                        {item.duration}
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 lg:p-3">
                    <h3 className="font-title text-label-lg lg:text-title-md text-light-on-surface truncate">
                      {item.title}
                    </h3>
                    <p className="font-body text-label-sm lg:text-body-md text-light-on-surface-variant">
                      {item.date}
                    </p>
                  </div>
                </article>
              </Tilt3DCard>
            ))
          )}
        </motion.div>
      </div>
    </section>
  );
}
