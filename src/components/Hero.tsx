import React from 'react';
import { STUDIO_CONFIG } from '../data/portfolio';
import { normalizeImageUrl } from '../utils/imageProcessor';
import { PinwheelMark } from './GeometricMark';

interface HeroProps {
  portraitSrc: string;
  contactEmail: string;
  coverScript: string;
  coverMainWord: string;
  onOpenPortraitEditor: () => void;
}

/**
 * Page 1 — Exact editorial recreation of the uploaded Canva reference composition:
 * Warm cream canvas, dark navy corner triangles, giant solid+outlined "PORTFOLIO",
 * handwritten script ("My") over upper-left of PORTFOLIO, centered portrait
 * overlapping the typography, bottom-left Leela Ankana / Video Editor, and
 * bottom-right email only.
 */
export const Hero: React.FC<HeroProps> = ({
  portraitSrc,
  contactEmail,
  coverScript,
  coverMainWord,
  onOpenPortraitEditor,
}) => {
  const resolvedPortrait = normalizeImageUrl(portraitSrc);
  const displayWord = coverMainWord.trim() || STUDIO_CONFIG.coverWord;

  return (
    <section
      id="cover"
      className="relative h-screen min-h-[640px] w-full bg-[#F5EFE5] border-b border-[#DAD2C5] overflow-hidden select-none"
    >
      {/* Top-left and top-right geometric navy triangles matching reference */}
      <PinwheelMark className="absolute top-0 left-0 w-20 h-20 sm:w-28 sm:h-28 lg:w-36 lg:h-36 text-[#202B4C] pointer-events-none z-20" />
      <PinwheelMark
        flip
        className="absolute top-0 right-0 w-20 h-20 sm:w-28 sm:h-28 lg:w-36 lg:h-36 text-[#202B4C] pointer-events-none z-20"
      />

      {/* Central Typography + Portrait Layering */}
      <div className="relative h-full w-full max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-center">
        {/* LAYER 1 (Back): Giant solid dark navy PORTFOLIO */}
        <div
          aria-hidden="true"
          className="relative z-10 w-full flex items-center justify-center pointer-events-none"
        >
          <span className="font-display font-bold uppercase text-[#202B4C] text-[22vw] sm:text-[20vw] lg:text-[17.5rem] xl:text-[20.5rem] leading-[0.82] tracking-[-0.025em] whitespace-nowrap">
            {displayWord}
          </span>
        </div>

        {/* LAYER 2 (Middle): Dominant centered portrait anchored to bottom edge */}
        <div className="absolute inset-x-0 bottom-0 top-[8%] z-20 flex items-end justify-center pointer-events-none">
          {resolvedPortrait ? (
            <div className="relative h-full flex items-end justify-center">
              <img
                src={resolvedPortrait}
                alt={STUDIO_CONFIG.founderName}
                referrerPolicy="no-referrer"
                className="h-full max-h-[88vh] w-auto max-w-[84vw] sm:max-w-[480px] lg:max-w-[580px] object-contain object-bottom"
              />
            </div>
          ) : (
            <div
              onClick={onOpenPortraitEditor}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenPortraitEditor();
                }
              }}
              aria-label="Open studio editor to upload your portrait photograph"
              className="relative h-[84%] max-h-[640px] w-[240px] sm:w-[330px] lg:w-[390px] bg-[#ECE5D8] border border-b-0 border-dashed border-[#202B4C]/30 rounded-t-[200px] flex flex-col items-center justify-end pb-14 px-6 text-center pointer-events-auto cursor-pointer hover:border-[#202B4C]/60 transition-colors"
            >
              <svg
                viewBox="0 0 200 240"
                fill="none"
                aria-hidden="true"
                className="w-40 sm:w-48 h-auto text-[#202B4C]/20 mb-4"
              >
                <circle cx="100" cy="70" r="36" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M32 232C40 166 68 138 100 138C132 138 160 166 168 232"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
              <span className="text-xs font-medium text-[#505975]">
                Click to upload your portrait cutout
              </span>
            </div>
          )}
        </div>

        {/* LAYER 3 (Front): Outlined PORTFOLIO overlapping across the portrait */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
        >
          <span className="font-display font-bold uppercase text-editorial-outline text-[22vw] sm:text-[20vw] lg:text-[17.5rem] xl:text-[20.5rem] leading-[0.82] tracking-[-0.025em] whitespace-nowrap">
            {displayWord}
          </span>
        </div>

        {/* LAYER 4: Handwritten script ("My") over upper-left of PORTFOLIO */}
        {coverScript.trim() && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none"
          >
            <div className="w-full max-w-[1180px] flex items-center justify-start pl-4 sm:pl-12 lg:pl-16 -translate-y-16 sm:-translate-y-24 lg:-translate-y-32">
              <span className="font-script text-[4.5rem] sm:text-[7rem] lg:text-[9rem] xl:text-[10rem] text-[#202B4C] script-halo -rotate-3 leading-none">
                {coverScript}
              </span>
            </div>
          </div>
        )}

        <h1 className="sr-only">
          {coverScript} {displayWord} — {STUDIO_CONFIG.founderName},{' '}
          {STUDIO_CONFIG.roleTitle}
        </h1>
      </div>

      {/* Bottom corners: Leela Ankana / Video Editor on left, email on right */}
      <div className="absolute bottom-0 inset-x-0 z-40 pointer-events-none">
        <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 pb-6 sm:pb-9 flex items-end justify-between gap-6">
          <div className="text-left leading-snug pointer-events-auto">
            <p className="text-sm sm:text-base lg:text-lg font-normal text-[#202B4C]">
              {STUDIO_CONFIG.founderName}
            </p>
            <p className="text-sm sm:text-base lg:text-lg font-bold text-[#202B4C]">
              {STUDIO_CONFIG.roleTitle}
            </p>
          </div>

          <div className="text-right leading-snug pointer-events-auto">
            <a
              href={`mailto:${contactEmail}`}
              className="text-sm sm:text-base lg:text-lg font-normal text-[#202B4C] hover:underline underline-offset-4"
            >
              {contactEmail}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
