import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Coffee } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { HERO_SLIDES } from '../data/narungData';
import { NarungLogo } from './NarungLogo';

interface HeroSectionProps {
  onExploreMenu: () => void;
}

// Organic hand-torn paper edge path in normalized [0..1] objectBoundingBox coordinates
const OUTER_PAPER_PATH =
  'M 0.014,0.022 L 0.048,0.008 L 0.088,0.024 L 0.132,0.006 L 0.184,0.019 L 0.236,0.004 L 0.289,0.021 L 0.342,0.007 L 0.398,0.018 L 0.452,0.005 L 0.506,0.020 L 0.562,0.006 L 0.618,0.022 L 0.674,0.004 L 0.728,0.017 L 0.785,0.006 L 0.841,0.021 L 0.896,0.007 L 0.948,0.018 L 0.988,0.009 L 0.996,0.068 L 0.985,0.134 L 0.997,0.205 L 0.986,0.278 L 0.996,0.352 L 0.984,0.428 L 0.995,0.506 L 0.986,0.584 L 0.997,0.662 L 0.985,0.741 L 0.996,0.818 L 0.987,0.894 L 0.995,0.968 L 0.962,0.992 L 0.912,0.978 L 0.858,0.994 L 0.802,0.979 L 0.746,0.995 L 0.688,0.981 L 0.632,0.994 L 0.576,0.977 L 0.518,0.993 L 0.462,0.980 L 0.405,0.995 L 0.348,0.978 L 0.292,0.993 L 0.235,0.981 L 0.179,0.995 L 0.124,0.979 L 0.069,0.992 L 0.016,0.980 L 0.006,0.918 L 0.017,0.846 L 0.005,0.772 L 0.016,0.695 L 0.004,0.618 L 0.015,0.541 L 0.006,0.464 L 0.017,0.386 L 0.005,0.308 L 0.016,0.231 L 0.006,0.154 L 0.018,0.082 Z';

const INNER_PHOTO_PATH =
  'M 0.025,0.036 L 0.056,0.022 L 0.095,0.038 L 0.139,0.021 L 0.190,0.034 L 0.242,0.019 L 0.294,0.035 L 0.347,0.022 L 0.403,0.033 L 0.457,0.020 L 0.511,0.034 L 0.567,0.021 L 0.622,0.036 L 0.678,0.019 L 0.732,0.032 L 0.788,0.021 L 0.843,0.035 L 0.897,0.022 L 0.946,0.033 L 0.976,0.025 L 0.983,0.080 L 0.972,0.145 L 0.984,0.214 L 0.973,0.286 L 0.983,0.358 L 0.971,0.433 L 0.982,0.510 L 0.973,0.586 L 0.984,0.662 L 0.972,0.739 L 0.983,0.814 L 0.974,0.886 L 0.981,0.953 L 0.952,0.976 L 0.905,0.963 L 0.852,0.978 L 0.797,0.964 L 0.741,0.979 L 0.684,0.966 L 0.628,0.978 L 0.573,0.962 L 0.515,0.977 L 0.460,0.965 L 0.403,0.979 L 0.347,0.963 L 0.291,0.977 L 0.235,0.966 L 0.180,0.979 L 0.126,0.964 L 0.072,0.976 L 0.027,0.964 L 0.018,0.906 L 0.029,0.836 L 0.017,0.764 L 0.028,0.689 L 0.016,0.614 L 0.027,0.538 L 0.018,0.462 L 0.029,0.386 L 0.017,0.310 L 0.028,0.235 L 0.018,0.160 L 0.029,0.090 Z';

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreMenu }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  const slide = HERO_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#0038A8] via-[#1353C0] to-[#3B7FE0] text-white pt-22 pb-14 lg:pt-24 lg:pb-20"
    >
      {/* Hidden SVG clipPath definitions for crisp torn paper edges */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="narung-paper-outer" clipPathUnits="objectBoundingBox">
            <path d={OUTER_PAPER_PATH} />
          </clipPath>
          <clipPath id="narung-paper-inner" clipPathUnits="objectBoundingBox">
            <path d={INNER_PHOTO_PATH} />
          </clipPath>
        </defs>
      </svg>

      {/* Atmospheric subtle cobalt sky radial highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 72% 28%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 52%), radial-gradient(circle at 18% 85%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 45%)',
        }}
      />

      <div className="relative max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Giant Condensed Display Headline — 100% clear & unobstructed */}
        <div className="pt-1 pb-5 lg:pb-7">
          <AnimatePresence mode="wait">
            <motion.h1
              key={slide.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-extrabold uppercase tracking-[-0.02em] leading-[0.88] text-white text-[clamp(3.75rem,10.5vw,8.5rem)] text-center lg:text-left select-none"
            >
              {slide.headline}
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* Clean Aligned Split Stage (No Overlap Covering the Title) */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Bottom-Left Frosted Caption Box + Arrow Controls */}
          <div className="lg:col-span-4 order-2 lg:order-1 z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white/14 backdrop-blur-md border border-white/25 p-5 sm:p-6 max-w-sm"
              >
                <p className="text-xs font-medium text-white/80 tracking-wide mb-2">
                  — {slide.eyebrow}
                </p>
                <p className="text-base sm:text-lg font-medium leading-snug text-white">
                  {slide.caption}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-4 flex items-center justify-between max-w-sm">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous hero slide"
                  className="w-10 h-10 bg-white text-[#12151C] inline-flex items-center justify-center hover:bg-[#AEEE3A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AEEE3A]"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2]" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next hero slide"
                  className="w-10 h-10 bg-white text-[#12151C] inline-flex items-center justify-center hover:bg-[#AEEE3A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AEEE3A]"
                >
                  <ArrowRight className="w-4 h-4 stroke-[2]" />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono text-xs tabular-nums text-white/85">
                  0{activeIndex + 1} / 0{HERO_SLIDES.length}
                </span>
                <button
                  type="button"
                  onClick={onExploreMenu}
                  className="text-xs font-semibold text-white underline underline-offset-4 hover:text-[#AEEE3A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  View Menu
                </button>
              </div>
            </div>
          </div>

          {/* Center-Right Torn-Paper Edge Collage Photo Stage */}
          <div className="lg:col-span-8 order-1 lg:order-2 relative z-10">
            <div className="relative aspect-[16/10] drop-shadow-[0_22px_40px_rgba(0,18,64,0.45)]">
              {/* Outer hand-torn warm white paper deckle layer */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#F8FAFC]"
                style={{ clipPath: 'url(#narung-paper-outer)' }}
              />

              {/* Inner clipped photograph layer with smooth slide crossfade */}
              <div
                className="absolute inset-0 bg-[#002B82] overflow-hidden"
                style={{ clipPath: 'url(#narung-paper-inner)' }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slide.id}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-full h-full"
                  >
                    {!imgError[slide.id] ? (
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImgError((prev) => ({ ...prev, [slide.id]: true }))
                        }
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0038A8] text-white p-8">
                        <Coffee className="w-10 h-10 mb-3 text-[#AEEE3A]" />
                        <p className="font-display text-2xl uppercase">
                          {slide.eyebrow}
                        </p>
                      </div>
                    )}

                    {/* Measured scrim kept cleanly inside torn paper safe zone */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

                    <div className="absolute bottom-6 sm:bottom-7 left-6 sm:left-8 right-6 sm:right-8 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-white/80">
                          Narung Coffee &amp; Eatery
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-white">
                          {slide.focusLabel}
                        </p>
                      </div>

                      <div className="w-10 h-10 sm:w-12 sm:h-12 border border-white/30 bg-[#0038A8] shrink-0 overflow-hidden shadow-md">
                        <NarungLogo variant="badge" className="w-full h-full" />
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

