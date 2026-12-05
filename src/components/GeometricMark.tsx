import React from 'react';

interface PinwheelMarkProps {
  className?: string;
  flip?: boolean;
}

/**
 * Exact 3-triangle geometric corner motif from the Canva reference image:
 * top-left corner has 1 triangle above-left-center and 2 triangles below-center.
 * Pass `flip` for the mirrored top-right corner.
 */
export const PinwheelMark: React.FC<PinwheelMarkProps> = ({
  className = 'w-20 h-20 text-[#202B4C]',
  flip = false,
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="currentColor"
    aria-hidden="true"
    className={`${className} ${flip ? '-scale-x-100' : ''}`}
  >
    <polygon points="32,0 32,32 0,32" />
    <polygon points="0,32 32,32 0,64" />
    <polygon points="32,32 64,32 32,64" />
  </svg>
);
