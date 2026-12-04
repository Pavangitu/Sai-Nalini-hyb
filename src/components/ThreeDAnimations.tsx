import { MouseEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { MemoryItem } from '../data/memories';
import { MemoryImage } from './MemoryImage';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  scaleOnHover?: number;
}

/**
 * Wraps any card with interactive pointer-driven 3D perspective tilt and rose-gold sheen.
 * @param {Tilt3DCardProps} props - Card children, optional className, tilt intensity, and hover scale.
 * @returns {JSX.Element} 3D interactive tilt container.
 */
export function Tilt3DCard({
  children,
  className = '',
  intensity = 10,
  scaleOnHover = 1.02,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOpacity = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, { stiffness: 260, damping: 22 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 260, damping: 22 });
  const sheenOpacity = useSpring(glareOpacity, { stiffness: 240, damping: 24 });

  const sheenBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 236, 238, 0.42), rgba(201, 154, 91, 0.12) 45%, transparent 72%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(hover: none)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rotateXRaw.set((0.5 - py) * intensity * 2);
    rotateYRaw.set((px - 0.5) * intensity * 2);
    glareX.set(px * 100);
    glareY.set(py * 100);
    glareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    glareOpacity.set(0);
  };

  return (
    <div className={`perspective-1000 ${className}`}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileHover={{ scale: scaleOnHover, z: 18 }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full will-change-transform"
      >
        {children}
        <motion.div
          aria-hidden="true"
          style={{
            background: sheenBackground,
            opacity: sheenOpacity,
          }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] z-20"
        />
      </motion.div>
    </div>
  );
}

const FLOATING_PARTICLES = [
  { symbol: '✦', left: '6%', top: '14%', delay: '0s', duration: '7s', color: 'text-champagne-gold/55', size: 'text-lg' },
  { symbol: '♥', left: '16%', top: '76%', delay: '1.2s', duration: '8.5s', color: 'text-rose-gold/45', size: 'text-base' },
  { symbol: '✿', left: '45%', top: '10%', delay: '0.7s', duration: '9s', color: 'text-rose-gold-light/70', size: 'text-xl' },
  { symbol: '✦', left: '72%', top: '18%', delay: '1.8s', duration: '7.5s', color: 'text-champagne-gold/50', size: 'text-base' },
  { symbol: '♥', left: '89%', top: '64%', delay: '0.4s', duration: '8s', color: 'text-rose-gold/40', size: 'text-lg' },
  { symbol: '✿', left: '93%', top: '26%', delay: '2.2s', duration: '9.5s', color: 'text-rose-gold-light/65', size: 'text-base' },
];

/**
 * Renders subtle ambient 3D floating petals, hearts, and champagne sparkles.
 * @returns {JSX.Element} Decorative 3D background particle layer.
 */
export function Floating3DAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden perspective-1000"
    >
      {FLOATING_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          style={{
            left: p.left,
            top: p.top,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
          className={`absolute animate-float-3d select-none ${p.color} ${p.size}`}
        >
          {p.symbol}
        </span>
      ))}
    </div>
  );
}

interface Memory3DCarouselProps {
  memories: MemoryItem[];
  onOpenLightbox: (index: number) => void;
}

/**
 * Interactive 3D cylindrical carousel showcasing featured photos and videos in perspective orbit.
 * @param {Memory3DCarouselProps} props - Memory list and lightbox open callback.
 * @returns {JSX.Element} 3D carousel section.
 */
export function Memory3DCarousel({ memories, onOpenLightbox }: Memory3DCarouselProps) {
  const featured = memories.slice(0, Math.min(10, memories.length));
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoOrbit, setIsAutoOrbit] = useState(true);
  const [radius, setRadius] = useState(340);
  const dragStartX = useRef<number | null>(null);

  useEffect(() => {
    const updateRadius = () => {
      if (window.innerWidth < 420) {
        setRadius(148);
      } else if (window.innerWidth < 640) {
        setRadius(195);
      } else if (window.innerWidth < 1024) {
        setRadius(280);
      } else {
        setRadius(360);
      }
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  useEffect(() => {
    if (!isAutoOrbit || featured.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => prev + 1);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isAutoOrbit, featured.length]);

  if (featured.length === 0) return null;

  const stepAngle = 360 / featured.length;
  const normalizedActive = ((activeIndex % featured.length) + featured.length) % featured.length;
  const currentItem = featured[normalizedActive];

  return (
    <section
      id="memory-3d-stage"
      className="py-12 lg:py-section bg-gradient-to-b from-blush-soft/40 via-light-surface to-light-surface-container-low/50 border-b border-rose-gold-light/60 overflow-hidden relative"
    >
      <Floating3DAtmosphere />

      <div className="max-w-7xl mx-auto px-4 lg:px-page-margin relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-8 lg:mb-10">
          <div>
            <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
              Interactive 3D Stage
            </p>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
              3D Rotating Memory Orbit
            </h2>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant mt-1 max-w-prose">
              Drag, spin, or tap any floating 3D frame from the Dimple archive to jump straight into
              the full-screen viewer.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setIsAutoOrbit((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-rose-gold-light text-light-primary hover:bg-blush-soft transition-colors font-label text-label-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isAutoOrbit ? 'pause_circle' : 'play_circle'}
              </span>
              <span>{isAutoOrbit ? 'Pause Orbit' : 'Auto Orbit'}</span>
            </button>
          </div>
        </div>

        {/* 3D Cylindrical Stage */}
        <div
          onPointerDown={(e) => {
            dragStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (dragStartX.current === null) return;
            const dx = e.clientX - dragStartX.current;
            dragStartX.current = null;
            if (Math.abs(dx) > 30) {
              setIsAutoOrbit(false);
              setActiveIndex((prev) => (dx > 0 ? prev - 1 : prev + 1));
            }
          }}
          className="relative h-[250px] sm:h-[360px] lg:h-[400px] flex items-center justify-center perspective-1200 select-none touch-pan-y cursor-grab active:cursor-grabbing"
        >
          <motion.div
            animate={{ rotateY: -activeIndex * stepAngle }}
            transition={{ type: 'spring', stiffness: 75, damping: 18 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative w-36 h-48 sm:w-56 sm:h-72 lg:w-64 lg:h-80"
          >
            {featured.map((item, idx) => {
              const angle = idx * stepAngle;
              const isFront = idx === normalizedActive;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (isFront) {
                      onOpenLightbox(idx);
                    } else {
                      setIsAutoOrbit(false);
                      setActiveIndex(idx);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenLightbox(idx);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`3D frame: ${item.title}`}
                  style={{
                    transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                    transformStyle: 'preserve-3d',
                  }}
                  className={`absolute inset-0 rounded-xl bg-light-surface-container-lowest p-2 pb-4 border-2 transition-shadow duration-300 cursor-pointer ${
                    isFront
                      ? 'border-rose-gold shadow-2xl ring-4 ring-rose-gold-light/40'
                      : 'border-rose-gold-light/80 shadow-lg opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="relative w-full h-[78%] overflow-hidden rounded-lg bg-blush-soft">
                    <MemoryImage
                      src={item.src}
                      alt={item.title}
                      loading="eager"
                      className="w-full h-full object-cover object-[50%_20%]"
                    />
                    {item.mediaType === 'video' && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-light-primary/90 text-light-on-primary font-label text-label-sm inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                          play_arrow
                        </span>
                        {item.duration}
                      </span>
                    )}
                  </div>
                  <div className="pt-2 px-1 text-center">
                    <p className="font-handwritten text-handwritten-md text-light-on-surface truncate">
                      {item.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Active Slide Controls & Spotlight Caption */}
        <div className="mt-5 sm:mt-6 flex flex-col items-center gap-3.5 sm:gap-4">
          <div className="flex items-center justify-center gap-2 sm:gap-3 w-full">
            <button
              type="button"
              aria-label="Previous 3D memory"
              onClick={() => {
                setIsAutoOrbit(false);
                setActiveIndex((prev) => prev - 1);
              }}
              className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-rose-gold text-light-primary hover:bg-blush-soft flex items-center justify-center shadow-sm cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                chevron_left
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenLightbox(normalizedActive)}
              className="px-4 sm:px-5 py-2 rounded-full bg-light-primary text-light-on-primary border border-rose-gold shadow-sm hover:bg-light-primary-container transition-colors font-label text-label-sm sm:text-label-lg cursor-pointer max-w-[calc(100vw-8.5rem)] sm:max-w-md truncate"
            >
              Open &ldquo;{currentItem.title}&rdquo;
            </button>

            <button
              type="button"
              aria-label="Next 3D memory"
              onClick={() => {
                setIsAutoOrbit(false);
                setActiveIndex((prev) => prev + 1);
              }}
              className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-rose-gold text-light-primary hover:bg-blush-soft flex items-center justify-center shadow-sm cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>

          <div
            className="flex flex-wrap items-center justify-center gap-1.5"
            role="tablist"
            aria-label="3D carousel slides"
          >
            {featured.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Focus ${item.title}`}
                aria-selected={idx === normalizedActive}
                onClick={() => {
                  setIsAutoOrbit(false);
                  setActiveIndex(idx);
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === normalizedActive
                    ? 'w-6 bg-light-primary'
                    : 'w-2 bg-rose-gold-light hover:bg-rose-gold'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
