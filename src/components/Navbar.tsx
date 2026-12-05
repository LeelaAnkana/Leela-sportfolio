import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { STUDIO_CONFIG } from '../data/portfolio';

const NAV_ITEMS = [
  { label: 'Cover', href: '#cover' },
  { label: 'About', href: '#about' },
  { label: 'My Work', href: '#works' },
  { label: 'Contact', href: '#connect' },
];

interface NavbarProps {
  onOpenStudioEditor: () => void;
}

/**
 * Appears smoothly only after scrolling past Page 1 so the Cover remains
 * completely faithful to the clean Canva reference image.
 */
export const Navbar: React.FC<NavbarProps> = ({ onOpenStudioEditor }) => {
  const [visible, setVisible] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerHeight * 0.65;
      setVisible(window.scrollY > threshold);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-[#F5EFE5]/95 backdrop-blur-md border-b border-[#DAD2C5]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-14 flex items-center justify-between gap-8">
        <a
          href="#cover"
          className="font-display text-2xl font-bold tracking-tight text-[#202B4C] whitespace-nowrap shrink-0"
        >
          {STUDIO_CONFIG.brandName}
        </a>

        <nav
          aria-label="Page navigation"
          className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#505975]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-1 hover:text-[#202B4C] transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenStudioEditor}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wider uppercase bg-[#202B4C] text-[#F5EFE5] hover:bg-[#2E3C66] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Edit Portfolio
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#202B4C] hover:bg-[#ECE5D8] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#DAD2C5] bg-[#F5EFE5] px-6 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-sm font-semibold uppercase tracking-widest text-[#202B4C] border-b border-[#E4DDD0]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenStudioEditor();
              }}
              className="py-2 text-left text-sm font-semibold uppercase tracking-widest text-[#62598C]"
            >
              Edit Portfolio
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
