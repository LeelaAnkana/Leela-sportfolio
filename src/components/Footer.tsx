import React from 'react';
import { STUDIO_CONFIG } from '../data/portfolio';

interface FooterProps {
  onOpenStudioEditor: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenStudioEditor }) => {
  return (
    <footer className="bg-[#F5EFE5] border-t border-[#DAD2C5] text-[#505975] py-7">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <p className="font-semibold tracking-wider text-[#202B4C]">
          {STUDIO_CONFIG.footerCopyright}
        </p>

        <div className="flex items-center gap-6">
          <p>{STUDIO_CONFIG.footerCredit}</p>
          <button
            type="button"
            onClick={onOpenStudioEditor}
            className="font-semibold text-[#202B4C] hover:text-[#62598C] underline underline-offset-4 cursor-pointer"
          >
            Owner Studio
          </button>
        </div>
      </div>
    </footer>
  );
};
