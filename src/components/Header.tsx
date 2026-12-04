import { useState } from 'react';

interface HeaderProps {
  onOpenManager: () => void;
  isSongPlaying: boolean;
  onToggleSong: () => void;
}

const NAV_LINKS = [
  { href: '#memory-3d-stage', label: '3D Stage' },
  { href: '#models-3d-showcase', label: '3D Models' },
  { href: '#memories-gallery', label: 'Memories' },
  { href: '#video-memories', label: 'Videos' },
  { href: '#scrapbook-section', label: 'Scrapbook' },
  { href: '#categories-section', label: 'Categories' },
  { href: '#favorites-gallery', label: 'Favorites' },
  { href: '#birthday-cake', label: 'Cake' },
  { href: '#birthday-letter', label: 'Letter' },
];

/**
 * Sticky top navigation header with responsive mobile menu drawer, Birthday Song toggle, and Upload trigger.
 * @param {HeaderProps} props - Upload modal handler and Happy Birthday song state/toggle.
 * @returns {JSX.Element} Header element.
 */
export function Header({ onOpenManager, isSongPlaying, onToggleSong }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-rose-gold-light">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-page-margin py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-gutter-md">
        <a
          href="#top"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-1.5 sm:gap-2 group min-w-0 shrink"
        >
          <span
            className="material-symbols-outlined text-rose-gold text-title-lg sm:text-headline-md transition-transform duration-state-change group-hover:scale-110 shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            favorite
          </span>
          <span className="font-headline text-title-lg sm:text-headline-md text-light-on-surface truncate">
            Sai Nalini Panda
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-gutter-lg">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onToggleSong}
            aria-pressed={isSongPlaying}
            aria-label={isSongPlaying ? 'Pause Birthday Song' : 'Play Birthday Song'}
            className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full border transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
              isSongPlaying
                ? 'bg-light-primary text-light-on-primary border-rose-gold'
                : 'bg-blush-soft text-light-primary border-rose-gold-light hover:bg-blush-pink'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {isSongPlaying ? 'pause_circle' : 'music_note'}
            </span>
            <span className="font-label text-label-sm lg:text-label-lg">
              <span className="sm:hidden">{isSongPlaying ? 'Playing' : 'Song'}</span>
              <span className="hidden sm:inline">
                {isSongPlaying ? 'Playing ♪' : 'Birthday Song'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenManager}
            aria-label="Open photo and video upload manager"
            className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 lg:px-4 rounded-full bg-light-surface-container-lowest text-light-primary border border-rose-gold transition-colors duration-state-change ease-state-change hover:bg-blush-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add_photo_alternate
            </span>
            <span className="hidden sm:inline font-label text-label-sm lg:text-label-lg">
              Upload
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-9 h-9 rounded-full bg-light-surface-container-lowest border border-rose-gold-light text-light-on-surface flex items-center justify-center hover:bg-blush-soft cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Menu */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-rose-gold-light/70 bg-light-surface-container-lowest px-3 sm:px-4 py-3 shadow-md"
        >
          <div className="grid grid-cols-3 gap-2 max-w-xl mx-auto">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-2.5 py-2 rounded-lg bg-light-surface border border-rose-gold-light/80 font-label text-label-sm text-light-on-surface hover:bg-blush-soft hover:text-light-primary transition-colors truncate"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
