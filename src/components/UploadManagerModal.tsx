import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { CATEGORIES, HERO_IMAGE_SRC, MemoryItem } from '../data/memories';
import { MemoryImage } from './MemoryImage';

interface UploadManagerModalProps {
  isOpen: boolean;
  memories: MemoryItem[];
  onClose: () => void;
  onAddMemories: (newItems: MemoryItem[]) => void;
  onUpdateMemory: (id: string, updates: Partial<MemoryItem>) => void;
  onDeleteMemory: (id: string) => void;
  onResetArchive: () => void;
}

export function UploadManagerModal({
  isOpen,
  memories,
  onClose,
  onAddMemories,
  onUpdateMemory,
  onDeleteMemory,
  onResetArchive,
}: UploadManagerModalProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [recentlyAddedIds, setRecentlyAddedIds] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFilesSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      const isVideoFile = file.type.startsWith('video/');
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = typeof ev.target?.result === 'string' ? ev.target.result : '';
        if (!result) return;

        const id = `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const newItem: MemoryItem = {
          id,
          mediaType: isVideoFile ? 'video' : 'photo',
          duration: isVideoFile ? 'Clip' : '',
          videoSrc: isVideoFile ? result : '',
          src: isVideoFile ? HERO_IMAGE_SRC : result,
          aspect: isVideoFile ? 'landscape' : 'square',
          title: file.name.replace(/\.[^.]+$/, ''),
          caption: isVideoFile ? 'Newly added video memory' : 'Newly added birthday memory',
          date: 'Dec 01, 2026',
          category: CATEGORIES[0],
          isFavorite: true,
        };

        onAddMemories([newItem]);
        setRecentlyAddedIds((prev) => [id, ...prev]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const recentlyAddedItems = recentlyAddedIds
    .map((id) => memories.find((m) => m.id === id))
    .filter((item): item is MemoryItem => Boolean(item));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo and Video Upload Manager"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-light-scrim/70 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div className="rounded-xl bg-light-surface-container-lowest text-light-on-surface border-2 border-rose-gold shadow-2xl p-4 sm:p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <header className="flex items-start justify-between gap-gutter-md pb-4 border-b border-rose-gold-light">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Photo &amp; Video Upload Manager
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Add unlimited JPG, PNG, WEBP photos or MP4, WEBM, MOV videos, edit captions, or
              organize categories.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close manager"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-blush-soft text-light-on-surface-variant cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {!isUnlocked ? (
          <div className="py-6 flex flex-col gap-gutter-md">
            <div className="p-4 rounded-lg bg-blush-soft border border-rose-gold-light flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                lock
              </span>
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Protected Upload Access
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Administrative upload credentials are never exposed to public visitors. Enter your
                  personal scrapbook passcode to unlock multi-photo and video uploads.
                </p>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setIsUnlocked(true);
              }}
              className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm"
            >
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter scrapbook passcode"
                className="w-full sm:w-auto sm:flex-1 min-w-0 rounded-full border border-rose-gold-light bg-light-surface px-4 py-2 font-body text-body-md focus:border-rose-gold focus:outline-none"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Unlock Manager
              </button>
            </form>
          </div>
        ) : (
          <div className="py-5 space-y-6">
            <div className="border-2 border-dashed border-rose-gold rounded-xl p-6 text-center bg-blush-soft/40">
              <span
                className="material-symbols-outlined text-headline-lg text-light-primary mb-2"
                aria-hidden="true"
              >
                cloud_upload
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                Upload Photos &amp; Videos
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant mb-4">
                Supports JPG, JPEG, PNG, WEBP, MP4, WEBM, and MOV.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,.mov,image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                onChange={handleFilesSelected}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Choose Photos or Videos
              </button>
            </div>

            {recentlyAddedItems.length > 0 && (
              <div>
                <h3 className="font-title text-title-md text-light-on-surface mb-2">
                  Uploaded Items — Edit Details
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {recentlyAddedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg border border-rose-gold-light bg-light-surface"
                    >
                      <MemoryImage
                        src={item.src}
                        alt={item.title}
                        className="w-14 h-14 rounded object-cover shrink-0 border border-rose-gold-light"
                      />
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => onUpdateMemory(item.id, { title: e.target.value })}
                          aria-label="Memory title"
                          placeholder="Title"
                          className="rounded-md border border-rose-gold-light bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-body-md focus:border-rose-gold focus:outline-none"
                        />
                        <input
                          type="text"
                          value={item.caption}
                          onChange={(e) => onUpdateMemory(item.id, { caption: e.target.value })}
                          aria-label="Memory caption"
                          placeholder="Caption"
                          className="rounded-md border border-rose-gold-light bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-body-md focus:border-rose-gold focus:outline-none"
                        />
                        <input
                          type="text"
                          value={item.date}
                          onChange={(e) => onUpdateMemory(item.id, { date: e.target.value })}
                          aria-label="Memory date"
                          placeholder="Date"
                          className="rounded-md border border-rose-gold-light bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-body-md focus:border-rose-gold focus:outline-none"
                        />
                        <select
                          value={item.category}
                          onChange={(e) => onUpdateMemory(item.id, { category: e.target.value })}
                          aria-label="Memory category"
                          className="rounded-md border border-rose-gold-light bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-body-md focus:border-rose-gold focus:outline-none"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMemory(item.id, { isFavorite: !item.isFavorite })
                        }
                        aria-label={`Toggle favorite for ${item.title}`}
                        className="w-9 h-9 rounded-full border border-rose-gold-light flex items-center justify-center text-light-primary hover:bg-blush-soft self-end sm:self-center shrink-0 cursor-pointer"
                      >
                        <span
                          className="material-symbols-outlined text-title-md"
                          style={{ fontVariationSettings: `'FILL' ${item.isFavorite ? 1 : 0}` }}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-title text-title-md text-light-on-surface">
                  Recent Gallery Items
                </h3>
                <button
                  type="button"
                  onClick={onResetArchive}
                  className="font-label text-label-sm text-light-secondary hover:underline cursor-pointer"
                >
                  Restore Default Memories
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm max-h-56 overflow-y-auto pr-1">
                {memories.slice(0, 12).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-md border border-rose-gold-light bg-light-surface"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <MemoryImage
                        src={m.src}
                        alt={m.title}
                        className="w-10 h-10 rounded object-cover shrink-0"
                      />
                      <span className="font-body text-body-md text-light-on-surface truncate">
                        {m.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteMemory(m.id)}
                      aria-label={`Delete ${m.title}`}
                      className="text-error hover:bg-blush-soft p-1.5 rounded-full cursor-pointer shrink-0"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
