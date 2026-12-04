import { useState } from 'react';

interface BirthdaySongBarProps {
  isPlaying: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}

/**
 * Plays a gentle Web Audio API celebratory bell arpeggio when blowing out candles or opening the gift.
 * @returns {void}
 */
export function playCelebrationChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.08;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Ignore Web Audio errors when blocked or unsupported
  }
}

/**
 * Floating rose-gold mini music player pill for toggling the Happy Birthday song anywhere on the page.
 * @param {BirthdaySongBarProps} props - Playback state and play/mute callbacks.
 * @returns {JSX.Element} Floating bottom-right music player control.
 */
export function FloatingBirthdaySongPlayer({
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
}: BirthdaySongBarProps) {
  const [minimized, setMinimized] = useState(false);

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 max-w-[calc(100vw-1.5rem)] flex items-center gap-2 rounded-full bg-light-surface-container-lowest/95 backdrop-blur-md border-2 border-rose-gold shadow-xl px-2.5 py-1.5 sm:px-3 sm:py-2">
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause Happy Birthday song' : 'Play Happy Birthday song'}
        className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center hover:bg-light-primary-container transition-colors cursor-pointer shrink-0"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          {isPlaying ? 'pause' : 'music_note'}
        </span>
      </button>

      {!minimized && (
        <div className="pr-1 min-w-0">
          <p className="font-title text-label-sm text-light-on-surface leading-tight whitespace-nowrap">
            Happy Birthday Song
          </p>
          <p className="font-body text-[11px] text-light-secondary leading-tight whitespace-nowrap">
            {isPlaying ? 'Playing for Sai ♪' : 'Tap to play melody'}
          </p>
        </div>
      )}

      {isPlaying && (
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute Happy Birthday song' : 'Mute Happy Birthday song'}
          className="w-8 h-8 rounded-full border border-rose-gold-light text-light-primary hover:bg-blush-soft flex items-center justify-center cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {isMuted ? 'volume_off' : 'volume_up'}
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={() => setMinimized((prev) => !prev)}
        aria-label={minimized ? 'Expand music player' : 'Collapse music player'}
        className="w-7 h-7 rounded-full text-light-on-surface-variant hover:bg-blush-soft flex items-center justify-center cursor-pointer shrink-0"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          {minimized ? 'chevron_left' : 'chevron_right'}
        </span>
      </button>
    </div>
  );
}
