import React, { useEffect, useState } from 'react';
import { getGoogleDriveVideoThumbnailUrl, ProjectCategory } from '../data/portfolio';
import { normalizeImageUrl } from '../utils/imageProcessor';

interface ThumbnailArtworkProps {
  title: string;
  category: ProjectCategory;
  format: string;
  thumbnailUrl?: string;
  driveFileIdOrUrl?: string;
  accentTone?: 'navy' | 'lavender' | 'cream';
}

export const ThumbnailArtwork: React.FC<ThumbnailArtworkProps> = ({
  title,
  category,
  format,
  thumbnailUrl,
  driveFileIdOrUrl,
  accentTone = 'navy',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const customThumbnail = normalizeImageUrl(thumbnailUrl);
  const autoVideoThumbnail = getGoogleDriveVideoThumbnailUrl(driveFileIdOrUrl) ?? '';
  const resolvedThumbnail = customThumbnail || autoVideoThumbnail;

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedThumbnail]);

  if (resolvedThumbnail && !imgFailed) {
    return (
      <img
        src={resolvedThumbnail}
        alt={`${title} thumbnail`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    );
  }

  const palette =
    accentTone === 'lavender'
      ? {
          bg: 'bg-[#E5E0F2]',
          ink: 'text-[#202B4C]',
          muted: 'text-[#505975]',
          stroke: '#202B4C',
          accent: '#8D84BA',
        }
      : accentTone === 'cream'
      ? {
          bg: 'bg-[#ECE5D8]',
          ink: 'text-[#202B4C]',
          muted: 'text-[#505975]',
          stroke: '#202B4C',
          accent: '#C3BBE0',
        }
      : {
          bg: 'bg-[#202B4C]',
          ink: 'text-[#F5EFE5]',
          muted: 'text-[#C3BBE0]',
          stroke: '#F5EFE5',
          accent: '#C3BBE0',
        };

  return (
    <div
      className={`relative w-full h-full ${palette.bg} ${palette.ink} overflow-hidden select-none flex flex-col justify-between p-5 sm:p-7 transition-transform duration-500 ease-out group-hover:scale-[1.02]`}
    >
      <svg
        viewBox="0 0 400 240"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-30"
        preserveAspectRatio="xMidYMid slice"
      >
        {category === 'Short-form' && (
          <>
            <rect x="150" y="20" width="100" height="200" stroke={palette.stroke} strokeWidth="1.2" />
            <circle cx="200" cy="112" r="28" stroke={palette.accent} strokeWidth="1.5" />
            <line x1="166" y1="184" x2="234" y2="184" stroke={palette.accent} strokeWidth="2" />
          </>
        )}

        {category === 'Talking-head' && (
          <>
            <circle cx="200" cy="108" r="54" stroke={palette.stroke} strokeWidth="1.2" />
            <path
              d="M124 224C136 180 166 164 200 164C234 164 264 180 276 224"
              stroke={palette.accent}
              strokeWidth="1.5"
            />
          </>
        )}

        {category === 'Podcast' && (
          <>
            {[80, 104, 128, 152, 176, 200, 224, 248, 272, 296, 320].map((x, idx) => {
              const heights = [28, 56, 92, 64, 118, 44, 108, 72, 86, 48, 30];
              const h = heights[idx % heights.length];
              return (
                <line
                  key={x}
                  x1={x}
                  y1={120 - h / 2}
                  x2={x}
                  y2={120 + h / 2}
                  stroke={idx % 2 === 0 ? palette.accent : palette.stroke}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              );
            })}
          </>
        )}

        {category === 'Promotional' && (
          <>
            <polygon points="0,0 52,0 0,52" fill={palette.accent} opacity="0.5" />
            <polygon points="400,240 348,240 400,188" fill={palette.accent} opacity="0.5" />
            <rect x="44" y="38" width="312" height="164" stroke={palette.stroke} strokeWidth="1.1" />
          </>
        )}

        {category === 'Motion graphics' && (
          <>
            <circle cx="148" cy="120" r="62" stroke={palette.stroke} strokeWidth="1.2" />
            <circle cx="232" cy="120" r="62" stroke={palette.accent} strokeWidth="1.5" />
            <polygon points="200,56 264,168 136,168" stroke={palette.stroke} strokeWidth="1" />
          </>
        )}
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em]">
        <span className={palette.muted}>{category}</span>
        <span className={`${palette.muted} tabular-nums`}>{format}</span>
      </div>

      <div className="relative z-10">
        <p className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-none">
          {title}
        </p>
      </div>
    </div>
  );
};
