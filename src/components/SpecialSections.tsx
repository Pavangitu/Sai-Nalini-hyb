import { MemoryItem } from '../data/memories';
import { MemoryImage } from './MemoryImage';
import { Tilt3DCard } from './ThreeDAnimations';

interface SpecialSectionsProps {
  memories: MemoryItem[];
  onOpenLightbox: (index: number) => void;
  onToggleFavorite: (id: string) => void;
}

interface IndexedMemory {
  item: MemoryItem;
  globalIndex: number;
}

/**
 * Selects a fixed-size window of indexed memories wrapping safely around the archive length.
 * @param {MemoryItem[]} memories - Complete memory archive.
 * @param {number} start - Starting index.
 * @param {number} count - Desired number of items.
 * @returns {IndexedMemory[]} Selected items paired with their global index.
 */
function pickWindow(memories: MemoryItem[], start: number, count: number): IndexedMemory[] {
  if (memories.length === 0) return [];
  const limit = Math.min(count, memories.length);
  const result: IndexedMemory[] = [];
  for (let offset = 0; offset < limit; offset++) {
    const globalIndex = (start + offset) % memories.length;
    result.push({ item: memories[globalIndex], globalIndex });
  }
  return result;
}

/**
 * Renders Special Sections A through E using real memories from the archive and 3D tilt frames.
 * @param {SpecialSectionsProps} props - Memory list and interaction callbacks.
 * @returns {JSX.Element} Special showcase sections.
 */
export function SpecialSections({
  memories,
  onOpenLightbox,
  onToggleFavorite,
}: SpecialSectionsProps) {
  const bestMoments = pickWindow(memories, 0, 6);
  const photoWall = pickWindow(memories, 5, 15);
  const littleThings = pickWindow(memories, 11, 6);
  const foreverRemembered = pickWindow(memories, 15, 6);
  const favoriteItems = memories
    .map((item, globalIndex) => ({ item, globalIndex }))
    .filter(({ item }) => item.isFavorite);

  return (
    <>
      {/* A. Best Moments Collection */}
      <section className="py-10 lg:py-section bg-light-surface border-t border-rose-gold-light/60">
        <div className="max-w-7xl mx-auto px-4 lg:px-page-margin">
          <div className="flex items-end justify-between gap-gutter-md mb-6 lg:mb-8">
            <div>
              <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
                Special Section A
              </p>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                Best Moments Collection
              </h2>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
              {bestMoments.length} Featured Frames
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-gutter-lg">
            {bestMoments.map(({ item: m, globalIndex }) => (
              <Tilt3DCard key={`best-${m.id}`} intensity={8} scaleOnHover={1.02}>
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
                  className="group bg-light-surface-container-lowest rounded-lg border border-rose-gold shadow-md overflow-hidden cursor-pointer"
                >
                  <div className="relative overflow-hidden bg-blush-soft">
                    <MemoryImage
                      src={m.src}
                      alt={m.title}
                      className="w-full aspect-[4/3] object-cover object-[50%_22%] transition-transform duration-photo-hover group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <span className="font-label text-label-sm text-light-secondary">{m.date}</span>
                    <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                      {m.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                      {m.caption}
                    </p>
                  </div>
                </article>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      {/* B. The Photo Wall */}
      <section className="py-10 lg:py-section bg-light-surface-container-low/60 border-t border-rose-gold-light/60">
        <div className="max-w-7xl mx-auto px-4 lg:px-page-margin mb-6 lg:mb-8">
          <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
            Special Section B
          </p>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
            The Photo Wall
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            An edge-to-edge collage of {photoWall.length} radiant snapshots and reels framed in rose
            gold.
          </p>
        </div>

        <div className="w-full px-3 lg:px-gutter-md">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 lg:gap-gutter-sm">
            {photoWall.map(({ item: m, globalIndex }) => (
              <Tilt3DCard key={`wall-${m.id}-${globalIndex}`} intensity={10} scaleOnHover={1.03}>
                <div
                  onClick={() => onOpenLightbox(globalIndex)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenLightbox(globalIndex);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${m.title}`}
                  className="relative group overflow-hidden rounded-md border border-rose-gold-light bg-blush-soft cursor-pointer hover:border-rose-gold transition-colors"
                >
                  <MemoryImage
                    src={m.src}
                    alt={m.title}
                    className="w-full aspect-square object-cover object-[50%_20%] transition-transform duration-photo-hover group-hover:scale-105"
                  />
                  {m.mediaType === 'video' && (
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-light-scrim/75 text-light-inverse-on-surface font-label text-label-sm">
                      ▶ {m.duration}
                    </span>
                  )}
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      {/* C. Little Things, Big Memories */}
      <section className="py-10 lg:py-section bg-light-surface border-t border-rose-gold-light/60">
        <div className="max-w-7xl mx-auto px-4 lg:px-page-margin">
          <div className="mb-6 lg:mb-8">
            <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
              Special Section C
            </p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Little Things, Big Memories
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-gutter-md">
            {littleThings.map(({ item: m, globalIndex }) => (
              <Tilt3DCard key={`little-${m.id}-${globalIndex}`} intensity={11} scaleOnHover={1.03}>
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
                  className="bg-light-surface-container-lowest p-2 pb-4 rounded border border-rose-gold-light shadow-sm cursor-pointer hover:border-rose-gold"
                >
                  <div className="relative overflow-hidden rounded-sm mb-2">
                    <MemoryImage
                      src={m.src}
                      alt={m.title}
                      className="w-full aspect-square object-cover object-[50%_20%]"
                    />
                    {m.mediaType === 'video' && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-light-primary text-light-on-primary font-label text-[10px]">
                        ▶ {m.duration}
                      </span>
                    )}
                  </div>
                  <p className="font-handwritten text-handwritten-md text-light-on-surface text-center leading-tight line-clamp-2">
                    {m.caption}
                  </p>
                </article>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      {/* D. Forever Remembered */}
      <section className="py-10 lg:py-section bg-blush-soft/35 border-t border-rose-gold-light/60">
        <div className="max-w-7xl mx-auto px-4 lg:px-page-margin">
          <div className="mb-6 lg:mb-8">
            <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
              Special Section D
            </p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Forever Remembered
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-gutter-lg">
            {foreverRemembered.map(({ item: m, globalIndex }) => (
              <Tilt3DCard key={`forever-${m.id}-${globalIndex}`} intensity={8} scaleOnHover={1.02}>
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
                  className="group bg-light-surface-container-lowest rounded-xl border-2 border-rose-gold-light p-4 shadow-sm flex flex-col gap-gutter-sm cursor-pointer hover:border-rose-gold transition-colors"
                >
                  <div className="relative overflow-hidden rounded-md bg-blush-soft">
                    <MemoryImage
                      src={m.src}
                      alt={m.title}
                      className="w-full aspect-[4/3] object-cover object-[50%_22%] transition-transform duration-photo-hover group-hover:scale-105"
                    />
                    {m.mediaType === 'video' && (
                      <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                          play_arrow
                        </span>
                        {m.duration}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      {m.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                      {m.caption}
                    </p>
                  </div>
                </article>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      {/* E. Our Favorite Gallery */}
      <section
        id="favorites-gallery"
        className="py-10 lg:py-section bg-light-surface border-t border-rose-gold-light/60"
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-page-margin">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-6 lg:mb-8">
            <div>
              <p className="font-label text-label-sm text-light-primary uppercase tracking-wider mb-1">
                Special Section E
              </p>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                Our Favorite Gallery ❤️
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Tap the heart on any photograph or video anywhere on the page to add or remove it
                here.
              </p>
            </div>
            <span className="self-start sm:self-auto font-label text-label-sm lg:text-label-lg text-light-primary px-4 py-1.5 rounded-full bg-blush-soft border border-rose-gold-light tabular-nums">
              {favoriteItems.length} Favorites
            </span>
          </div>

          {favoriteItems.length === 0 ? (
            <div className="py-12 px-4 text-center bg-light-surface-container-lowest rounded-xl border border-rose-gold-light">
              <p className="font-body text-body-lg text-light-on-surface-variant">
                No favorites selected yet. Click the heart icon on any memory to pin it here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 lg:gap-gutter-md">
              {favoriteItems.map(({ item, globalIndex }) => (
                <Tilt3DCard key={`fav-${item.id}`} intensity={10} scaleOnHover={1.03}>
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
                    className="group bg-light-surface-container-lowest rounded-md border border-rose-gold shadow-sm overflow-hidden cursor-pointer"
                  >
                    <div className="relative overflow-hidden bg-blush-soft">
                      <MemoryImage
                        src={item.src}
                        alt={item.title}
                        className="w-full aspect-square object-cover object-[50%_20%] transition-transform duration-photo-hover group-hover:scale-105"
                      />
                      {item.mediaType === 'video' && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
                          ▶ {item.duration}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(item.id);
                        }}
                        aria-label={`Remove favorite ${item.title}`}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-light-surface-container-lowest/90 border border-rose-gold flex items-center justify-center text-light-primary hover:bg-blush-soft cursor-pointer z-30"
                      >
                        <span
                          className="material-symbols-outlined text-title-md"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                    <div className="p-2.5 lg:p-3">
                      <h3 className="font-title text-label-lg lg:text-title-md text-light-on-surface truncate">
                        {item.title}
                      </h3>
                    </div>
                  </article>
                </Tilt3DCard>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
