import React from 'react';
import { VENUE_INFO } from '../data/narungData';
import { NarungLogo } from './NarungLogo';

interface FooterProps {
  onOpenStaffPortal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenStaffPortal }) => {
  return (
    <footer className="bg-[#0038A8] text-white py-12 lg:py-14">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-10 border-b border-white/15">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 border border-white/25 overflow-hidden shrink-0">
              <NarungLogo variant="badge" className="w-full h-full" />
            </div>
            <div>
              <p className="font-display text-2xl font-bold uppercase tracking-wide leading-none">
                Narung Coffee &amp; Eatery
              </p>
              <p className="mt-1 text-xs text-white/75">{VENUE_INFO.tagline}</p>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-sm text-white/85"
          >
            <a href="#home" className="hover:text-[#AEEE3A] transition-colors">
              Home
            </a>
            <a href="#about" className="hover:text-[#AEEE3A] transition-colors">
              About
            </a>
            <a href="#spaces" className="hover:text-[#AEEE3A] transition-colors">
              Spaces
            </a>
            <a href="#menu" className="hover:text-[#AEEE3A] transition-colors">
              Menu
            </a>
            <a href="#visit" className="hover:text-[#AEEE3A] transition-colors">
              Reserve
            </a>
            <button
              type="button"
              onClick={onOpenStaffPortal}
              className="text-white/85 hover:text-[#AEEE3A] transition-colors cursor-pointer"
            >
              Staff Portal
            </button>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-white/70">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{VENUE_INFO.address}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{VENUE_INFO.hours}</span>
            <span aria-hidden="true">·</span>
            <span>{VENUE_INFO.instagram}</span>
          </div>
          <p>© {new Date().getFullYear()} Narung Coffee &amp; Eatery</p>
        </div>
      </div>
    </footer>
  );
};
