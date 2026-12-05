import React, { useState, useEffect } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { NarungLogo } from './NarungLogo';

interface NavbarProps {
  onReserveClick: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Menu', href: '#menu' },
  { label: 'Spaces', href: '#spaces' },
  { label: 'Visit', href: '#visit' },
];

export const Navbar: React.FC<NavbarProps> = ({ onReserveClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#0038A8]/95 backdrop-blur-md border-b border-white/15'
          : 'bg-transparent border-b border-white/20'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand lockup */}
        <a
          href="#home"
          className="inline-flex items-center gap-2.5 text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#AEEE3A]"
        >
          <NarungLogo className="w-6 h-7" color="#FFFFFF" innerColor="#0038A8" />
          <span className="font-display text-2xl font-bold tracking-wide uppercase leading-none">
            NARUNG
          </span>
        </a>

        {/* Zone 2: Clean text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-white/85"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-white transition-colors relative after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#AEEE3A] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA matching reference button + lime icon box */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onReserveClick}
            className="hidden sm:inline-flex items-center gap-2.5 bg-white text-[#12151C] pl-4 pr-2 py-1.5 text-xs font-semibold tracking-tight hover:bg-[#F1F5F9] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AEEE3A]"
          >
            <span>Reserve Table</span>
            <span className="w-6 h-6 bg-[#AEEE3A] text-[#12151C] inline-flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.25]" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden w-10 h-10 inline-flex items-center justify-center text-white border border-white/25 hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down panel */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0038A8] border-t border-white/15 px-6 py-5 space-y-4">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-base font-medium text-white/90 hover:text-white py-1.5"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onReserveClick();
            }}
            className="w-full inline-flex items-center justify-between bg-white text-[#12151C] px-4 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <span>Reserve Table</span>
            <span className="w-6 h-6 bg-[#AEEE3A] text-[#12151C] inline-flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}
    </header>
  );
};
