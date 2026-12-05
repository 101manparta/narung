import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Coffee } from 'lucide-react';

interface AboutSectionProps {
  onExploreMenu: () => void;
  onExploreSpaces: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  onExploreMenu,
  onExploreSpaces,
}) => {
  const [pavilionErr, setPavilionErr] = useState(false);
  const [barErr, setBarErr] = useState(false);

  return (
    <section
      id="about"
      className="editorial-grid-bg bg-white py-16 lg:py-24 border-b border-slate-200"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Section Index Header matching reference "(A) About" */}
        <div className="border-t border-slate-200 pt-5 mb-10 flex items-center gap-3">
          <span className="w-7 h-7 rounded-full border border-slate-400 text-xs font-medium text-[#12151C] inline-flex items-center justify-center shrink-0">
            A
          </span>
          <span className="text-xs font-medium text-slate-500 tracking-wide">
            About Narung
          </span>
        </div>

        {/* 2-Column Editorial Intro Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 mb-12 lg:mb-14 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display font-bold uppercase text-[#12151C] text-[clamp(2.35rem,4.2vw,3.5rem)] leading-[0.94] tracking-tight text-balance">
              Crafted for slow mornings and good company
            </h2>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              Surrounded by coconut palms and quiet rice fields, Narung Coffee &amp;
              Eatery blends raw industrial concrete architecture with warm tropical
              hospitality. Every cup is dialed in fresh to order.
            </p>
            <div className="flex flex-col justify-between items-start gap-5">
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                From signature palm-sugar Kopi Susu and ceremonial Uji matcha to
                twice-baked almond croissants and hearty comfort bowls, our kitchen
                runs from morning light into evening.
              </p>
              <button
                type="button"
                onClick={onExploreMenu}
                className="inline-flex items-center gap-3 bg-[#12151C] text-white pl-4 pr-2 py-2 text-xs font-semibold tracking-tight hover:bg-[#0038A8] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038A8]"
              >
                <span>Explore Full Menu</span>
                <span className="w-6 h-6 bg-[#AEEE3A] text-[#12151C] inline-flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.25]" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Asymmetric 12-Column Visual Bento matching reference */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Large Venue Card with Bottom Frosted Metric Blocks */}
          <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[480px] lg:min-h-[540px] bg-slate-100 overflow-hidden group">
            {!pavilionErr ? (
              <img
                src="/assets/aistudio/image_9820e9a8.png"
                alt="Narung Coffee & Eatery outdoor concrete pavilion, umbrellas, and lawn seating"
                referrerPolicy="no-referrer"
                onError={() => setPavilionErr(true)}
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#0038A8] text-white p-8">
                <Coffee className="w-10 h-10 mb-2 text-[#AEEE3A]" />
                <p className="font-display text-2xl uppercase">Narung Pavilion</p>
              </div>
            )}

            {/* Measured contrast scrim */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

            {/* Bottom Stat Strip + Arrow Button mirroring reference */}
            <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 grid grid-cols-12 gap-2.5 sm:gap-3 items-stretch">
              <div className="col-span-5 bg-white/14 backdrop-blur-md border border-white/25 px-4 py-3 text-white">
                <p className="font-display text-3xl sm:text-4xl font-bold leading-none tabular-nums">
                  16+
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-white/90 leading-snug">
                  Craft Brews &amp; Plates
                </p>
              </div>

              <div className="col-span-5 bg-white/14 backdrop-blur-md border border-white/25 px-4 py-3 text-white">
                <p className="font-display text-3xl sm:text-4xl font-bold leading-none tabular-nums">
                  40+
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-white/90 leading-snug">
                  Garden &amp; Bar Seats
                </p>
              </div>

              <button
                type="button"
                onClick={onExploreSpaces}
                aria-label="Jump to spaces showcase"
                className="col-span-2 bg-white/14 backdrop-blur-md border border-white/25 text-white hover:bg-[#AEEE3A] hover:text-[#12151C] hover:border-[#AEEE3A] transition-colors inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AEEE3A]"
              >
                <ArrowUpRight className="w-5 h-5 stroke-[2]" />
              </button>
            </div>
          </div>

          {/* Right Stacked Column: Top Espresso Bar Photo + Giant Lime Metric */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="bg-slate-100 overflow-hidden aspect-[4/3]">
              {!barErr ? (
                <img
                  src="/assets/aistudio/image_5c7b9808.png"
                  alt="Narung Coffee espresso bar, Maquinos coffee grinder, and warm pastry case"
                  referrerPolicy="no-referrer"
                  onError={() => setBarErr(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#0038A8] text-white p-6">
                  <Coffee className="w-8 h-8 mb-2 text-[#AEEE3A]" />
                  <p className="font-display text-xl uppercase">Espresso &amp; Pastry Bar</p>
                </div>
              )}
            </div>

            {/* Oversized Editorial Metric matching reference "15 Years of Excellence" */}
            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-end gap-4">
                <span className="font-display font-bold text-[#82CC16] text-[5.25rem] sm:text-[6.25rem] leading-[0.82] tracking-tight tabular-nums select-none">
                  14
                </span>
                <div className="pb-1.5">
                  <p className="text-base sm:text-lg font-semibold text-[#12151C] leading-tight">
                    Hours Daily
                  </p>
                  <p className="text-sm text-slate-500 tabular-nums">
                    08:00 – 22:00 WITA
                  </p>
                </div>
              </div>

              <ul className="mt-6 space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="text-[#0038A8] font-semibold">
                    —
                  </span>
                  <span>Single-origin Indonesian Arabica &amp; custom espresso roast</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="text-[#0038A8] font-semibold">
                    —
                  </span>
                  <span>Warm laminated pastries &amp; San Sebastian cheesecake</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="text-[#0038A8] font-semibold">
                    —
                  </span>
                  <span>Shaded outdoor lawn, umbrellas &amp; workspace-ready Wi-Fi</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
