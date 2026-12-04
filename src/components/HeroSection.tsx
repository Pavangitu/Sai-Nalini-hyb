import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HERO_GALLERY_ITEMS } from '../data/memories';
import { MemoryImage } from './MemoryImage';
import { Floating3DAtmosphere, Tilt3DCard } from './ThreeDAnimations';

interface HeroSectionProps {
  photoCount: number;
  videoCount: number;
  favCount: number;
}

/**
 * Renders the birthday hero banner with an interactive 3D stacked photo stage.
 * @param {HeroSectionProps} props - Archive counts for photos, videos, and favorites.
 * @returns {JSX.Element} Hero section element.
 */
export function HeroSection({ photoCount, videoCount, favCount }: HeroSectionProps) {
  const [heroIdx, setHeroIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_GALLERY_ITEMS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  const activeHero = HERO_GALLERY_ITEMS[heroIdx];

  return (
    <section className="relative bg-light-surface py-7 sm:py-10 lg:py-16 border-b border-rose-gold-light/60 overflow-hidden">
      <Floating3DAtmosphere />

      <div className="max-w-7xl mx-auto px-4 lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.2, 0, 0, 1] }}
          className="lg:col-span-6 flex flex-col gap-gutter-md"
        >
          <div className="inline-flex items-center gap-gutter-xs self-start px-3 py-1.5 rounded-full bg-blush-soft border border-rose-gold-light text-light-primary max-w-full">
            <span
              className="material-symbols-outlined text-label-lg shrink-0"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              celebration
            </span>
            <span className="font-label text-[11px] sm:text-label-sm uppercase tracking-wider truncate">
              A Celebration of Friendship · Dimple Archive
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile sm:text-display-md lg:text-display-lg text-light-on-surface text-balance">
            Happy Birthday, Sai Nalini Panda
          </h1>

          <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            Welcome to your digital friendship scrapbook—a living 3D keepsake filled with our real
            photos, video reels, spontaneous campus smiles, and cherished memories celebrating you.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-gutter-md pt-2">
            <a
              href="#memory-3d-stage"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-full bg-light-primary text-light-on-primary shadow-sm border border-rose-gold transition-colors duration-state-change ease-state-change hover:bg-light-primary-container whitespace-nowrap"
            >
              <span className="font-label text-label-lg">Explore 3D Memories</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                3d_rotation
              </span>
            </a>

            <a
              href="#birthday-cake"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-5 py-3 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-champagne-gold transition-colors duration-state-change hover:bg-champagne-tint/40 whitespace-nowrap"
            >
              <span
                className="material-symbols-outlined text-light-secondary text-title-md"
                aria-hidden="true"
              >
                cake
              </span>
              <span className="font-label text-label-lg">Make a Birthday Wish</span>
            </a>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-gutter-md pt-4 border-t border-rose-gold-light/60 max-w-md">
            <div>
              <p className="font-headline text-headline-md sm:text-headline-lg text-light-primary tabular-nums">
                {photoCount}
              </p>
              <p className="font-body text-label-sm sm:text-body-md text-light-on-surface-variant">
                Photos Stored
              </p>
            </div>
            <div>
              <p className="font-headline text-headline-md sm:text-headline-lg text-light-secondary tabular-nums">
                {videoCount}
              </p>
              <p className="font-body text-label-sm sm:text-body-md text-light-on-surface-variant">
                Video Reels
              </p>
            </div>
            <div>
              <p className="font-headline text-headline-md sm:text-headline-lg text-rose-gold tabular-nums">
                {favCount}
              </p>
              <p className="font-body text-label-sm sm:text-body-md text-light-on-surface-variant">
                Favorites
              </p>
            </div>
          </div>
        </motion.div>

        <div className="lg:col-span-6 perspective-1200">
          <div className="relative py-2 px-2.5 sm:px-3">
            {/* 3D Layered Backing Polaroid Cards */}
            <div
              aria-hidden="true"
              className="absolute inset-2 sm:inset-3 rounded-xl bg-champagne-tint/60 border border-champagne-gold/70 -rotate-2 sm:-rotate-3 translate-x-1.5 sm:translate-x-2 translate-y-1.5 sm:translate-y-2 shadow-md"
            />
            <div
              aria-hidden="true"
              className="absolute inset-2 sm:inset-3 rounded-xl bg-blush-soft border border-rose-gold-light rotate-2 -translate-x-1 sm:-translate-x-1.5 translate-y-1 sm:translate-y-1.5 shadow-md"
            />

            <Tilt3DCard intensity={9} scaleOnHover={1.015}>
              <div className="relative p-2 sm:p-2.5 lg:p-3 bg-light-surface-container-lowest rounded-xl border-2 border-rose-gold shadow-xl preserve-3d">
                <div
                  onClick={() => setHeroIdx((prev) => (prev + 1) % HERO_GALLERY_ITEMS.length)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setHeroIdx((prev) => (prev + 1) % HERO_GALLERY_ITEMS.length);
                    }
                  }}
                  aria-label="Cycle featured hero memory"
                  className="relative overflow-hidden rounded-lg bg-blush-soft aspect-[16/10] cursor-pointer"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeHero.src}
                      initial={{ opacity: 0, rotateY: -16, scale: 0.96 }}
                      animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                      exit={{ opacity: 0, rotateY: 16, scale: 0.96 }}
                      transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
                      className="w-full h-full"
                    >
                      <MemoryImage
                        src={activeHero.src}
                        alt={activeHero.title}
                        loading="eager"
                        className="w-full h-full object-cover object-[50%_22%]"
                      />
                    </motion.div>
                  </AnimatePresence>

                  <span
                    style={{ transform: 'translateZ(26px)' }}
                    className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-light-surface-container-lowest/90 border border-rose-gold text-light-primary font-label text-[11px] sm:text-label-sm shadow-sm"
                  >
                    Tap to flip 3D · {heroIdx + 1}/{HERO_GALLERY_ITEMS.length}
                  </span>
                </div>

                <div
                  style={{ transform: 'translateZ(20px)' }}
                  className="mt-2.5 sm:mt-3 flex items-center justify-between gap-2 px-1 sm:px-2"
                >
                  <span className="font-handwritten text-handwritten-md lg:text-handwritten-lg text-light-on-surface truncate min-w-0">
                    {activeHero.caption}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHeroIdx((prev) => (prev + 1) % HERO_GALLERY_ITEMS.length)}
                    className="font-label text-label-sm text-light-secondary hover:text-light-primary shrink-0 cursor-pointer"
                  >
                    Next Frame →
                  </button>
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </section>
  );
}
