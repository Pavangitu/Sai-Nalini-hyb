import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { BirthdayExperiences } from './components/BirthdayExperiences';
import { FloatingBirthdaySongPlayer } from './components/BirthdaySongPlayer';
import { CategoryGallery } from './components/CategoryGallery';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LightboxModal } from './components/LightboxModal';
import { MemoriesMasonry } from './components/MemoriesMasonry';
import { PolaroidScrapbook } from './components/PolaroidScrapbook';
import { SpecialSections } from './components/SpecialSections';
import { Memory3DCarousel } from './components/ThreeDAnimations';
import { ThreeDModelsShowcase } from './components/ThreeDModels';
import { UploadManagerModal } from './components/UploadManagerModal';
import { VideoMemoriesSection } from './components/VideoMemoriesSection';
import {
  DEFAULT_MEMORIES,
  loadMemoriesFromStorage,
  MemoryItem,
  saveMemoriesToStorage,
} from './data/memories';

/**
 * Root application component coordinating the friendship scrapbook, 3D showcases, Happy Birthday audio, and modals.
 * @returns {JSX.Element} Full application layout.
 */
export default function App() {
  const [memories, setMemories] = useState<MemoryItem[]>(() => loadMemoriesFromStorage());
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [managerOpen, setManagerOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isSongPlaying, setIsSongPlaying] = useState(false);
  const [isSongMuted, setIsSongMuted] = useState(false);

  useEffect(() => {
    saveMemoriesToStorage(memories);
  }, [memories]);

  const handleToggleSong = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.volume = 0.72;
      audio
        .play()
        .then(() => setIsSongPlaying(true))
        .catch(() => setIsSongPlaying(false));
    } else {
      audio.pause();
      setIsSongPlaying(false);
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsSongMuted(audio.muted);
  }, []);

  // Automatically pause background birthday song when opening a playable video in the lightbox
  useEffect(() => {
    if (lightboxIndex === null || memories.length === 0) return;
    const safeIdx = ((lightboxIndex % memories.length) + memories.length) % memories.length;
    const current = memories[safeIdx];
    if (current?.mediaType === 'video' && current.videoSrc && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setIsSongPlaying(false);
    }
  }, [lightboxIndex, memories]);

  const photoCount = memories.filter((m) => m.mediaType !== 'video').length;
  const videoCount = memories.filter((m) => m.mediaType === 'video').length;
  const favCount = memories.filter((m) => m.isFavorite).length;

  const handleToggleFavorite = useCallback((id: string) => {
    setMemories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isFavorite: !item.isFavorite } : item))
    );
  }, []);

  const handleAddMemories = useCallback((newItems: MemoryItem[]) => {
    setMemories((prev) => [...newItems, ...prev]);
  }, []);

  const handleUpdateMemory = useCallback((id: string, updates: Partial<MemoryItem>) => {
    setMemories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }, []);

  const handleDeleteMemory = useCallback((id: string) => {
    setMemories((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleResetArchive = useCallback(() => {
    setMemories(DEFAULT_MEMORIES);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
        <audio
          ref={audioRef}
          src="/media/audio/happy-birthday.mp3"
          loop
          preload="auto"
          onPlay={() => setIsSongPlaying(true)}
          onPause={() => setIsSongPlaying(false)}
        />

        <Header
          onOpenManager={() => setManagerOpen(true)}
          isSongPlaying={isSongPlaying}
          onToggleSong={handleToggleSong}
        />

        <main id="top" className="flex-1 overflow-x-hidden">
          <HeroSection photoCount={photoCount} videoCount={videoCount} favCount={favCount} />

          <Memory3DCarousel memories={memories} onOpenLightbox={setLightboxIndex} />

          <ThreeDModelsShowcase memories={memories} />

          <MemoriesMasonry
            memories={memories}
            onOpenLightbox={setLightboxIndex}
            onToggleFavorite={handleToggleFavorite}
          />

          <VideoMemoriesSection memories={memories} onOpenLightbox={setLightboxIndex} />

          <PolaroidScrapbook memories={memories} onOpenLightbox={setLightboxIndex} />

          <CategoryGallery memories={memories} onOpenLightbox={setLightboxIndex} />

          <SpecialSections
            memories={memories}
            onOpenLightbox={setLightboxIndex}
            onToggleFavorite={handleToggleFavorite}
          />

          <BirthdayExperiences isSongPlaying={isSongPlaying} onToggleSong={handleToggleSong} />
        </main>

        <FloatingBirthdaySongPlayer
          isPlaying={isSongPlaying}
          isMuted={isSongMuted}
          onTogglePlay={handleToggleSong}
          onToggleMute={handleToggleMute}
        />

        <LightboxModal
          memories={memories}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
          onToggleFavorite={handleToggleFavorite}
        />

        <UploadManagerModal
          isOpen={managerOpen}
          memories={memories}
          onClose={() => setManagerOpen(false)}
          onAddMemories={handleAddMemories}
          onUpdateMemory={handleUpdateMemory}
          onDeleteMemory={handleDeleteMemory}
          onResetArchive={handleResetArchive}
        />
      </div>
    </MotionConfig>
  );
}
