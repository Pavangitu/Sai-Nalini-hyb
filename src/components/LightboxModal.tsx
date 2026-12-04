import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { MemoryItem } from '../data/memories';
import { MemoryImage } from './MemoryImage';

interface LightboxModalProps {
  memories: MemoryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
  onToggleFavorite: (id: string) => void;
}

/**
 * Full-screen 3D-animated lightbox supporting high-res photos and native MP4 video playback.
 * @param {LightboxModalProps} props - Memory list, active index, and navigation/favorite handlers.
 * @returns {JSX.Element | null} Modal dialog or null when closed.
 */
export function LightboxModal({
  memories,
  activeIndex,
  onClose,
  onNavigate,
  onToggleFavorite,
}: LightboxModalProps) {
  const touchStartX = useRef<number>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const isOpen = activeIndex !== null && memories.length > 0;
  const safeIndex =
    activeIndex !== null && memories.length > 0
      ? ((activeIndex % memories.length) + memories.length) % memories.length
      : 0;
  const current = isOpen ? memories[safeIndex] : null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate(safeIndex - 1);
      if (e.key === 'ArrowRight') onNavigate(safeIndex + 1);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, safeIndex, onClose, onNavigate]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }, [safeIndex, isOpen]);

  if (!isOpen || !current) return null;

  const isPlayableVideo = current.mediaType === 'video' && Boolean(current.videoSrc);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen photograph and video viewer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.changedTouches[0].screenX;
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].screenX - touchStartX.current;
        if (Math.abs(dx) > 45) {
          onNavigate(dx > 0 ? safeIndex - 1 : safeIndex + 1);
        }
      }}
      className="fixed inset-0 z-50 bg-light-scrim/90 flex items-center justify-center p-3 sm:p-4 perspective-1200 overflow-y-auto"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="fixed sm:absolute top-3 right-3 sm:top-4 sm:right-4 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-rose-gold flex items-center justify-center hover:bg-blush-soft z-20 cursor-pointer"
      >
        <span className="material-symbols-outlined" aria-hidden="true">
          close
        </span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate(safeIndex - 1)}
        aria-label="Previous memory"
        className="hidden sm:flex absolute left-4 lg:left-6 w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-rose-gold items-center justify-center hover:bg-blush-soft z-10 cursor-pointer"
      >
        <span className="material-symbols-outlined" aria-hidden="true">
          chevron_left
        </span>
      </button>

      <motion.div
        key={current.id}
        initial={{ opacity: 0, scale: 0.92, rotateX: 8 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
        className="max-w-5xl w-full flex flex-col items-center gap-3 sm:gap-gutter-md my-auto"
      >
        <div className="relative flex items-center justify-center max-h-[58vh] sm:max-h-[74vh] w-full">
          {isPlayableVideo ? (
            <video
              key={current.videoSrc}
              ref={videoRef}
              src={current.videoSrc}
              poster={current.src}
              controls
              autoPlay
              playsInline
              className="max-h-[58vh] sm:max-h-[74vh] max-w-full w-auto h-auto rounded-md border-2 border-rose-gold shadow-2xl bg-black"
            />
          ) : (
            <div className="relative flex items-center justify-center">
              <MemoryImage
                src={current.src}
                alt={current.title}
                loading="eager"
                className="max-h-[58vh] sm:max-h-[74vh] max-w-full w-auto h-auto object-contain rounded-md border-2 border-rose-gold shadow-2xl"
              />
            </div>
          )}
        </div>

        <div className="bg-light-surface-container-lowest rounded-lg border border-rose-gold-light px-3.5 sm:px-6 py-2.5 sm:py-3 max-w-xl w-full flex items-center justify-between gap-3 sm:gap-gutter-md">
          <div className="text-left min-w-0">
            <h3 className="font-title text-label-lg sm:text-title-md text-light-on-surface truncate">
              {current.title}
            </h3>
            <p className="font-body text-label-sm sm:text-body-md text-light-on-surface-variant line-clamp-2 sm:truncate">
              {current.caption}
            </p>
            <span className="font-label text-[11px] sm:text-label-sm text-light-secondary block mt-0.5 tabular-nums">
              {current.mediaType === 'video' ? 'Video' : 'Photo'} · {current.category} ·{' '}
              {safeIndex + 1}/{memories.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(current.id)}
            aria-label="Toggle favorite"
            className="w-10 h-10 rounded-full border border-rose-gold-light flex items-center justify-center text-light-primary hover:bg-blush-soft shrink-0 cursor-pointer"
          >
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: `'FILL' ${current.isFavorite ? 1 : 0}` }}
              aria-hidden="true"
            >
              favorite
            </span>
          </button>
        </div>

        {/* Mobile-friendly Previous / Next buttons below media (no overlapping) */}
        <div className="sm:hidden flex items-center justify-between gap-3 w-full max-w-xl">
          <button
            type="button"
            onClick={() => onNavigate(safeIndex - 1)}
            className="flex-1 py-2.5 px-4 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-rose-gold font-label text-label-sm inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_left
            </span>
            <span>Previous</span>
          </button>
          <span className="font-label text-[11px] text-champagne-tint shrink-0">
            Swipe or tap
          </span>
          <button
            type="button"
            onClick={() => onNavigate(safeIndex + 1)}
            className="flex-1 py-2.5 px-4 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-rose-gold font-label text-label-sm inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>Next</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>
      </motion.div>

      <button
        type="button"
        onClick={() => onNavigate(safeIndex + 1)}
        aria-label="Next memory"
        className="hidden sm:flex absolute right-4 lg:right-6 w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-rose-gold items-center justify-center hover:bg-blush-soft z-10 cursor-pointer"
      >
        <span className="material-symbols-outlined" aria-hidden="true">
          chevron_right
        </span>
      </button>
    </div>
  );
}
