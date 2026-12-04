import { useState } from 'react';
import { playCelebrationChime } from './BirthdaySongPlayer';
import { Floating3DAtmosphere, Tilt3DCard } from './ThreeDAnimations';
import { Cake3DModel, GiftBox3DModel } from './ThreeDModels';

interface BirthdayExperiencesProps {
  isSongPlaying: boolean;
  onToggleSong: () => void;
}

/**
 * Renders interactive 3D birthday experiences: WebGL 3D Birthday Cake, Birthday Letter,
 * Friendship Timeline, and WebGL 3D Unwrapping Surprise Gift Box.
 * @param {BirthdayExperiencesProps} props - Birthday song state and play/pause handler.
 * @returns {JSX.Element} Birthday experiences sections and footer.
 */
export function BirthdayExperiences({ isSongPlaying, onToggleSong }: BirthdayExperiencesProps) {
  const [candlesOut, setCandlesOut] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);

  return (
    <>
      {/* 3D Birthday Cake */}
      <section
        id="birthday-cake"
        className="relative py-10 lg:py-section bg-light-surface-container-low/60 border-t border-rose-gold-light/60 overflow-hidden"
      >
        <Floating3DAtmosphere />

        <div className="max-w-4xl mx-auto px-4 lg:px-page-margin text-center relative z-10">
          <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
            Make a Wish
          </p>
          <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface mb-6">
            The 3D Birthday Cake
          </h2>

          <div className="max-w-lg mx-auto">
            <div className="bg-light-surface-container-lowest rounded-xl border border-rose-gold p-6 lg:p-8 shadow-lg flex flex-col items-center gap-gutter-md relative overflow-hidden">
              {candlesOut && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-4 flex justify-center gap-6"
                >
                  <span className="celebration-spark font-handwritten text-handwritten-lg text-champagne-gold">
                    ✦
                  </span>
                  <span className="celebration-spark font-handwritten text-handwritten-lg text-rose-gold">
                    ♥
                  </span>
                  <span className="celebration-spark font-handwritten text-handwritten-lg text-champagne-gold">
                    ✦
                  </span>
                  <span className="celebration-spark font-handwritten text-handwritten-lg text-light-primary">
                    ✿
                  </span>
                </div>
              )}

              <Cake3DModel candlesOut={candlesOut} />

              <p className="font-body text-body-md text-light-on-surface-variant">
                {candlesOut
                  ? 'Wish made! May every dream come true this year, Sai!'
                  : 'Drag to spin the 3D cake, make your brightest birthday wish, and blow out the candles.'}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => {
                    playCelebrationChime();
                    setCandlesOut((prev) => !prev);
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-full bg-light-primary text-light-on-primary border border-rose-gold hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {candlesOut ? 'local_fire_department' : 'air'}
                  </span>
                  <span className="font-label text-label-lg">
                    {candlesOut ? 'Relight Candles' : 'Blow Out Candles'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleSong}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-5 py-3 rounded-full border transition-colors duration-state-change cursor-pointer ${
                    isSongPlaying
                      ? 'bg-champagne-tint text-light-secondary border-champagne-gold'
                      : 'bg-blush-soft text-light-primary border-rose-gold-light hover:bg-blush-pink'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {isSongPlaying ? 'pause_circle' : 'music_note'}
                  </span>
                  <span className="font-label text-label-lg">
                    {isSongPlaying ? 'Pause Birthday Song' : 'Play Birthday Song'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Birthday Letter & Friendship Timeline */}
      <section
        id="birthday-letter"
        className="py-10 lg:py-section bg-light-surface border-t border-rose-gold-light/60"
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl">
          {/* Letter */}
          <Tilt3DCard intensity={5} scaleOnHover={1.01} className="lg:col-span-6 h-full">
            <div className="h-full bg-light-surface-container-lowest rounded-xl border border-rose-gold p-6 lg:p-8 shadow-sm flex flex-col justify-between">
              <div>
                <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-2">
                  From the Heart
                </p>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mb-4">
                  A Birthday Letter for You
                </h2>
                <div className="space-y-4 font-body text-body-md lg:text-body-lg text-light-on-surface-variant">
                  <p>Dearest Sai Nalini Panda,</p>
                  <p>
                    Every photograph and video reel in this gallery holds a piece of laughter,
                    kindness, and warmth that you bring into every room. From campus walks to
                    unforgettable celebrations, you make ordinary days feel golden.
                  </p>
                  <p>
                    May this year bring you endless joy, bold adventures, and dreams that unfold
                    even brighter than you imagined.
                  </p>
                </div>
              </div>
              <p className="font-handwritten text-handwritten-lg text-light-primary mt-6">
                With all my love, Happy Birthday!
              </p>
            </div>
          </Tilt3DCard>

          {/* Timeline */}
          <Tilt3DCard intensity={5} scaleOnHover={1.01} className="lg:col-span-6 h-full">
            <div className="h-full bg-light-surface-container-lowest rounded-xl border border-rose-gold-light p-6 lg:p-8 shadow-sm">
              <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-2">
                Through the Years
              </p>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mb-6">
                Friendship Timeline
              </h2>
              <ol className="space-y-6 border-l border-rose-gold-light pl-6 relative">
                <li className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-1 w-2.5 h-2.5 rounded-full bg-rose-gold border-2 border-light-surface-container-lowest"
                  />
                  <span className="font-label text-label-sm text-light-secondary">Chapter 01</span>
                  <h3 className="font-title text-title-md text-light-on-surface mt-0.5">
                    First Unforgettable Day
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                    Where endless conversations, Friday selfies, and inside jokes began.
                  </p>
                </li>
                <li className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-1 w-2.5 h-2.5 rounded-full bg-champagne-gold border-2 border-light-surface-container-lowest"
                  />
                  <span className="font-label text-label-sm text-light-secondary">Chapter 02</span>
                  <h3 className="font-title text-title-md text-light-on-surface mt-0.5">
                    Campus Reels &amp; Spontaneous Outings
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                    White blossoms, heart hands, concert nights, and candid video clips.
                  </p>
                </li>
                <li className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-1 w-2.5 h-2.5 rounded-full bg-light-primary border-2 border-light-surface-container-lowest"
                  />
                  <span className="font-label text-label-sm text-light-secondary">Today</span>
                  <h3 className="font-title text-title-md text-light-on-surface mt-0.5">
                    Celebrating Sai Nalini Panda
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                    Honoring you with all our favorite Dimple memories and countless more ahead.
                  </p>
                </li>
              </ol>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* 3D Surprise Gift & Final Celebration */}
      <section className="py-10 lg:py-section bg-blush-soft/50 border-t border-rose-gold-light/60">
        <div className="max-w-4xl mx-auto px-4 lg:px-page-margin text-center flex flex-col items-center gap-gutter-lg">
          <div className="w-full max-w-xl">
            <div className="bg-light-surface-container-lowest rounded-xl border-2 border-champagne-gold p-6 lg:p-8 shadow-lg">
              <GiftBox3DModel giftOpened={giftOpened} />

              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mb-2">
                Your 3D Birthday Surprise
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mb-5">
                {giftOpened
                  ? 'Surprise Unlocked: A lifetime pass to endless coffee dates, spontaneous road trips, and countless more memories together!'
                  : 'Drag to rotate the 3D gift box, then tap below to unwrap your keepsake heart.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  playCelebrationChime();
                  setGiftOpened((prev) => !prev);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-full bg-light-primary text-light-on-primary border border-rose-gold hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {giftOpened ? 'auto_awesome' : 'card_giftcard'}
                </span>
                <span className="font-label text-label-lg">
                  {giftOpened ? 'Gift Unwrapped' : 'Open Surprise Gift'}
                </span>
              </button>
            </div>
          </div>

          <div className="pt-4">
            <h3 className="font-display text-display-md-mobile lg:text-display-md text-light-primary">
              Cheers to You, Sai Nalini Panda!
            </h3>
            <p className="font-handwritten text-handwritten-lg text-light-on-surface-variant mt-1">
              Forever grateful for every memory we share.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-light-surface-container-lowest border-t border-rose-gold-light pt-8 pb-24 sm:pb-8">
        <div className="max-w-7xl mx-auto px-4 lg:px-page-margin flex flex-col sm:flex-row items-center justify-between gap-gutter-md text-center sm:text-left">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Happy Birthday Sai Nalini Panda — Digital Friendship Scrapbook
          </p>
          <p className="font-label text-label-sm text-light-secondary">
            Dimple Photo &amp; Video 3D Archive
          </p>
        </div>
      </footer>
    </>
  );
}
