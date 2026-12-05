import React from 'react';
import { STUDIO_CONFIG } from '../data/portfolio';
import { normalizeImageUrl } from '../utils/imageProcessor';
import { PinwheelMark } from './GeometricMark';

interface AboutProps {
  portraitSrc: string;
}

export const About: React.FC<AboutProps> = ({ portraitSrc }) => {
  const resolvedPortrait = normalizeImageUrl(portraitSrc);

  return (
    <section
      id="about"
      className="relative min-h-screen flex items-center py-20 lg:py-28 bg-[#FAF6EE] border-b border-[#DAD2C5]"
    >
      <div className="max-w-7xl w-full mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Editorial Small Portrait Frame */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <div className="relative w-full max-w-[360px]">
              <div
                aria-hidden="true"
                className="absolute -top-4 -left-4 w-full h-full bg-[#E5E0F2] border border-[#C3BBE0]/60"
              />

              <div className="relative bg-[#F5EFE5] border border-[#202B4C]/20 aspect-[4/5] overflow-hidden flex items-end justify-center">
                <PinwheelMark className="absolute top-0 right-0 w-10 h-10 text-[#202B4C] z-10 pointer-events-none" />

                {resolvedPortrait ? (
                  <img
                    src={resolvedPortrait}
                    alt={`${STUDIO_CONFIG.founderName} — Freelance Video Editor`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-between p-8 text-center bg-[#ECE5D8]">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#62598C] self-start">
                      02 · Profile
                    </span>
                    <svg
                      viewBox="0 0 180 210"
                      fill="none"
                      aria-hidden="true"
                      className="w-36 h-auto text-[#202B4C]/25"
                    >
                      <circle cx="90" cy="64" r="32" stroke="currentColor" strokeWidth="1.6" />
                      <path
                        d="M30 198C36 142 60 118 90 118C120 118 144 142 150 198"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                    </svg>
                    <div className="w-full border-t border-[#DAD2C5] pt-4 text-left">
                      <p className="font-script text-3xl text-[#202B4C] leading-none">
                        Leela Ankana
                      </p>
                      <p className="mt-1 text-xs text-[#505975]">
                        Founder · {STUDIO_CONFIG.brandName}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Heading, Exact Bio & 4 Core Craft Pillars */}
          <div className="lg:col-span-7">
            <p className="font-script text-4xl sm:text-5xl text-[#62598C] leading-none mb-2">
              Meet the editor
            </p>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight text-[#202B4C] leading-[0.92] text-balance">
              {STUDIO_CONFIG.aboutHeading}
            </h2>

            <div className="mt-7 space-y-4 text-base sm:text-[17px] text-[#353E5C] leading-relaxed max-w-2xl">
              {STUDIO_CONFIG.aboutParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-[#DAD2C5] grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {STUDIO_CONFIG.aboutCapabilities.map((item, idx) => (
                <div key={item.name} className="flex items-start gap-3.5">
                  <span className="font-display text-xl font-bold text-[#62598C] tabular-nums leading-none mt-0.5">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#202B4C]">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#505975] leading-relaxed">
                      {item.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
