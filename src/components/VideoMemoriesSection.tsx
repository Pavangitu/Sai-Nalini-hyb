import { useRef, useState } from 'react';
import { MemoryItem } from '../data/memories';
import { MemoryImage } from './MemoryImage';
import { Tilt3DCard } from './ThreeDAnimations';

interface VideoMemoriesSectionProps {
  memories: MemoryItem[];
  onOpenLightbox: (index: number) => void;
}

interface VideoCardProps {
  item: MemoryItem;
  globalIndex: number;
  onOpenLightbox: (index: number) => void;
}

/**
 * Interactive 3D video card that shows poster thumbnail and plays a muted hover preview when supported.
 * @param {VideoCardProps} props - Video memory item, global index, and lightbox callback.
 * @returns {JSX.Element} 3D video memory card.
 */
function VideoCard({ item, globalIndex, onOpenLightbox }: VideoCardProps) {
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseEnter = () => {
    setIsHovering(true);
    if (previewRef.current && item.videoSrc) {
      previewRef.current.play().catch(() => {
        // Ignore autoplay restrictions on hover
      });
    }
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    if (previewRef.current) {
      previewRef.current.pause();
      previewRef.current.currentTime = 0;
    }
  };

  return (
    <Tilt3DCard intensity={9} scaleOnHover={1.02}>
      <article
        onClick={() => onOpenLightbox(globalIndex)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenLightbox(globalIndex);
          }
        }}
        role="button"
        tabIndex={0}
        className="group bg-light-surface-container-lowest rounded-lg border border-rose-gold shadow-sm overflow-hidden cursor-pointer preserve-3d"
      >
        <div className="relative overflow-hidden bg-blush-soft aspect-video">
          <MemoryImage
            src={item.src}
            alt={item.title}
            className={`w-full h-full object-cover object-[50%_22%] transition-transform duration-photo-hover group-hover:scale-105 ${
              isHovering && item.videoSrc ? 'opacity-0' : 'opacity-100'
            }`}
          />
          {item.videoSrc && (
            <video
              ref={previewRef}
              src={item.videoSrc}
              poster={item.src}
              muted
              loop
              playsInline
              preload="none"
              className={`absolute inset-0 w-full h-full object-cover object-[50%_22%] transition-opacity duration-300 ${
                isHovering ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-light-scrim/20 group-hover:bg-light-scrim/15 transition-colors">
            <span
              style={{ transform: 'translateZ(28px)' }}
              className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-light-surface-container-lowest/95 text-light-primary border border-rose-gold flex items-center justify-center shadow-md transition-transform duration-state-change group-hover:scale-110"
            >
              <span
                className="material-symbols-outlined text-title-lg lg:text-headline-md"
                aria-hidden="true"
              >
                play_arrow
              </span>
            </span>
          </div>
          <span className="absolute bottom-1.5 right-1.5 lg:bottom-2 lg:right-2 px-2 py-0.5 rounded-full bg-light-scrim/75 text-light-inverse-on-surface font-label text-label-sm tabular-nums">
            {item.duration || '0:24'}
          </span>
        </div>
        <div className="p-2.5 lg:p-4 flex items-center justify-between gap-gutter-sm">
          <div className="min-w-0">
            <h3 className="font-title text-label-lg lg:text-title-md text-light-on-surface truncate">
              {item.title}
            </h3>
            <p className="hidden sm:block font-body text-body-md text-light-on-surface-variant truncate">
              {item.caption}
            </p>
          </div>
          <span
            className="material-symbols-outlined text-light-primary shrink-0 hidden sm:inline-block"
            aria-hidden="true"
          >
            videocam
          </span>
        </div>
      </article>
    </Tilt3DCard>
  );
}

/**
 * Renders the Video Memories & Reels section populated with playable MP4 reels.
 * @param {VideoMemoriesSectionProps} props - Memory list and lightbox trigger.
 * @returns {JSX.Element} Video memories section.
 */
export function VideoMemoriesSection({ memories, onOpenLightbox }: VideoMemoriesSectionProps) {
  const [showAllVideos, setShowAllVideos] = useState(true);
  const allVideos = memories
    .map((item, globalIndex) => ({ item, globalIndex }))
    .filter(({ item }) => item.mediaType === 'video');

  const visibleVideos = showAllVideos ? allVideos : allVideos.slice(0, 6);

  return (
    <section
      id="video-memories"
      className="py-10 lg:py-section bg-light-surface border-t border-rose-gold-light/60"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-page-margin">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-6 lg:mb-8">
          <div>
            <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
              Motion Keepsakes
            </p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Video Memories &amp; Reels
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Hover to preview or tap any reel to watch with full audio in the 3D lightbox player.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="font-label text-label-sm lg:text-label-lg text-light-secondary px-3.5 py-1.5 rounded-full bg-blush-soft border border-rose-gold-light tabular-nums">
              {allVideos.length} Video Reels
            </span>
            {allVideos.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllVideos((prev) => !prev)}
                className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap cursor-pointer"
              >
                {showAllVideos ? 'Show 6 Reels' : `View All ${allVideos.length}`}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-gutter-lg">
          {visibleVideos.map(({ item, globalIndex }) => (
            <VideoCard
              key={item.id}
              item={item}
              globalIndex={globalIndex}
              onOpenLightbox={onOpenLightbox}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
