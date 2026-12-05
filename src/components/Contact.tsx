import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Instagram,
  Linkedin,
  Mail,
} from 'lucide-react';
import { STUDIO_CONFIG } from '../data/portfolio';
import { LiveContactConfig } from '../services/portfolioService';
import { PinwheelMark } from './GeometricMark';

interface ContactProps {
  contactConfig: LiveContactConfig;
}

export const Contact: React.FC<ContactProps> = ({ contactConfig }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactConfig.publicContactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${contactConfig.publicContactEmail}`;
    }
  };

  const instagramHandle = contactConfig.instagramHandle || '_.leeelaaaa._';
  const instagramUrl =
    contactConfig.instagramUrl ||
    `https://www.instagram.com/${instagramHandle.replace(/^@/, '')}/`;

  return (
    <section
      id="connect"
      className="relative min-h-[85vh] flex items-center py-24 lg:py-32 bg-[#FAF6EE] text-[#202B4C] overflow-hidden"
    >
      <PinwheelMark className="absolute top-0 left-0 w-16 h-16 sm:w-20 sm:h-20 text-[#202B4C] pointer-events-none" />
      <PinwheelMark
        flip
        className="absolute top-0 right-0 w-16 h-16 sm:w-20 sm:h-20 text-[#202B4C] pointer-events-none"
      />

      <div className="max-w-7xl w-full mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-end">
          <div className="lg:col-span-7">
            <p className="font-script text-4xl sm:text-5xl text-[#62598C] leading-none mb-2">
              Let&apos;s connect
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#505975]">
              {STUDIO_CONFIG.connectEyebrow}
            </p>

            <h2 className="mt-4 font-display text-6xl sm:text-7xl lg:text-[6.25rem] font-bold uppercase tracking-tight leading-[0.88] text-[#202B4C] text-balance">
              {STUDIO_CONFIG.connectHeadline}
            </h2>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${contactConfig.publicContactEmail}?subject=Video%20Editing%20Inquiry`}
                className="inline-flex items-center gap-2.5 px-7 py-4 text-xs sm:text-sm font-semibold uppercase tracking-wider bg-[#202B4C] text-[#F5EFE5] hover:bg-[#2E3C66] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#202B4C]"
              >
                <span>LET&apos;S WORK TOGETHER</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 px-5 py-4 text-xs sm:text-sm font-semibold uppercase tracking-wider border border-[#202B4C]/30 text-[#202B4C] hover:border-[#202B4C] hover:bg-[#E5E0F2]/50 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#202B4C]"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#62598C]" />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2 border-t lg:border-t-0 lg:border-l border-[#DAD2C5] pt-8 lg:pt-0 lg:pl-12">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 py-4 border-b border-[#DAD2C5] hover:border-[#202B4C] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Instagram className="w-4 h-4 text-[#62598C] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#62598C]">
                    Instagram
                  </p>
                  <p className="text-sm sm:text-base font-medium text-[#202B4C] truncate">
                    {instagramHandle}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#202B4C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </a>

            <a
              href={contactConfig.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 py-4 border-b border-[#DAD2C5] hover:border-[#202B4C] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Linkedin className="w-4 h-4 text-[#62598C] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#62598C]">
                    LinkedIn
                  </p>
                  <p className="text-sm sm:text-base font-medium text-[#202B4C] truncate">
                    {contactConfig.linkedinHandle}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#202B4C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </a>

            <a
              href={`mailto:${contactConfig.publicContactEmail}`}
              className="group flex items-center justify-between gap-4 py-4 border-b border-[#DAD2C5] hover:border-[#202B4C] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Mail className="w-4 h-4 text-[#62598C] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#62598C]">
                    Email
                  </p>
                  <p className="text-sm sm:text-base font-medium text-[#202B4C] truncate">
                    {contactConfig.publicContactEmail}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#202B4C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
