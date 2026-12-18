import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Coffee,
  FolderOpen,
  Store,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  MENU_FOLDERS,
  MenuCategory,
  MenuItem,
  ShowcaseCard,
} from '../data/narungData';
import { MenuCategoryIcon } from './NarungMenuIcons';
import {
  getTicketSerial,
  MenuTicketArtwork,
  TicketBarcode,
} from './MenuTicketArt';

interface MenuShowcaseSectionProps {
  spaces: ShowcaseCard[];
  menuItems: MenuItem[];
}

function formatIdr(amount: number): string {
  return `IDR ${(amount / 1000).toFixed(0)}K`;
}

export const MenuShowcaseSection: React.FC<MenuShowcaseSectionProps> = ({
  spaces,
  menuItems,
}) => {
  const [carouselIdx, setCarouselIdx] = useState(1);
  // Start with Coffee folder open so visitors immediately see the stacked-folder experience
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('Coffee');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    'kopi-susu-narung'
  );
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const publicMenuItems = menuItems.filter((item) => item.isAvailable !== false);
  const safeSpacesLen = Math.max(1, spaces.length);
  const normalizedIdx = carouselIdx % safeSpacesLen;

  const visibleCards =
    spaces.length === 0
      ? []
      : [
          spaces[(normalizedIdx - 1 + safeSpacesLen) % safeSpacesLen],
          spaces[normalizedIdx],
          spaces[(normalizedIdx + 1) % safeSpacesLen],
        ];

  const filteredItems =
    activeCategory === 'All'
      ? publicMenuItems
      : publicMenuItems.filter((item) => item.category === activeCategory);

  const selectedItem =
    filteredItems.find((item) => item.id === selectedItemId) ?? filteredItems[0];

  const handleOpenFolder = (category: MenuCategory) => {
    setActiveCategory(category);
    const firstInCat =
      category === 'All'
        ? publicMenuItems[0]
        : publicMenuItems.find((m) => m.category === category);
    setSelectedItemId(firstInCat ? firstInCat.id : null);
  };

  const handlePrevCarousel = () => {
    setCarouselIdx((prev) => (prev - 1 + safeSpacesLen) % safeSpacesLen);
  };

  const handleNextCarousel = () => {
    setCarouselIdx((prev) => (prev + 1) % safeSpacesLen);
  };

  return (
    <section
      id="spaces"
      className="editorial-grid-bg bg-white py-16 lg:py-24 border-b border-slate-200"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Section Index Header */}
        <div className="border-t border-slate-200 pt-5 mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-full border border-slate-400 text-xs font-medium text-[#12151C] inline-flex items-center justify-center shrink-0">
              B
            </span>
            <span className="text-xs font-medium text-slate-500 tracking-wide">
              Spaces &amp; Signature Menu
            </span>
          </div>

          <span className="font-mono text-xs text-slate-500 tabular-nums">
            0{normalizedIdx + 1} / 0{safeSpacesLen}
          </span>
        </div>

        {/* 3-Card Asymmetric Carousel */}
        <div className="relative mb-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            {visibleCards.map((card, pos) => {
              const isCenter = pos === 1;
              return (
                <div
                  key={`${card.id}-${pos}`}
                  className={`${
                    isCenter ? 'md:col-span-6' : 'md:col-span-3 hidden md:block'
                  } flex flex-col`}
                >
                  <div className="relative bg-slate-100 overflow-hidden aspect-[4/3] md:aspect-auto md:h-[300px] lg:h-[340px]">
                    {!imgErrors[card.id] ? (
                      <img
                        src={card.image}
                        alt={card.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [card.id]: true }))
                        }
                        className={`w-full h-full object-cover transition-transform duration-500 ${
                          isCenter ? 'scale-100' : 'opacity-90 hover:opacity-100'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#0038A8] text-white">
                        <Coffee className="w-8 h-8 text-[#AEEE3A]" />
                      </div>
                    )}

                    {isCenter && (
                      <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none">
                        <button
                          type="button"
                          onClick={handlePrevCarousel}
                          aria-label="Previous showcase item"
                          className="pointer-events-auto w-10 h-10 bg-white text-[#12151C] shadow-md inline-flex items-center justify-center hover:bg-[#AEEE3A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038A8]"
                        >
                          <ArrowLeft className="w-4 h-4 stroke-[2]" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextCarousel}
                          aria-label="Next showcase item"
                          className="pointer-events-auto w-10 h-10 bg-white text-[#12151C] shadow-md inline-flex items-center justify-center hover:bg-[#AEEE3A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038A8]"
                        >
                          <ArrowRight className="w-4 h-4 stroke-[2]" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 flex items-baseline justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {card.subtitle}
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{card.highlight}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          handleOpenFolder(card.category);
                          document
                            .getElementById('menu')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="mt-0.5 text-left font-semibold text-[#12151C] hover:text-[#0038A8] transition-colors cursor-pointer text-base sm:text-lg"
                      >
                        {card.title}
                      </button>
                      {isCenter && (
                        <p className="mt-1 text-sm text-slate-600 max-w-xl leading-relaxed">
                          {card.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex md:hidden items-center justify-between">
            <span className="text-xs text-slate-500">
              Swipe or switch highlights
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevCarousel}
                aria-label="Previous highlight"
                className="w-10 h-10 border border-slate-300 bg-white text-[#12151C] inline-flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextCarousel}
                aria-label="Next highlight"
                className="w-10 h-10 border border-slate-300 bg-white text-[#12151C] inline-flex items-center justify-center cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Curated Menu Board with Interactive Stacked Blue File-Folder Icons */}
        <div id="menu" className="pt-4 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="font-display font-bold uppercase text-[#12151C] text-[clamp(2.25rem,3.8vw,3.15rem)] leading-[0.95] tracking-tight">
                Curated Menu Board
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-lg">
                Browse every category folder to inspect our drinks, pastries,
                and kitchen plates. All orders are placed directly in-store at
                our espresso &amp; cashier bar.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleOpenFolder('All')}
                className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeCategory === 'All'
                    ? 'bg-[#0038A8] text-white border-[#0038A8]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-[#0038A8]'
                }`}
              >
                All Menu ({publicMenuItems.length})
              </button>
            </div>
          </div>

          {/* 4 Stacked Blue File-Folder Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 lg:gap-7 mb-10 pt-3">
            {MENU_FOLDERS.map((folder) => {
              const isActive = activeCategory === folder.category;
              const folderItems = publicMenuItems.filter(
                (i) => i.category === folder.category
              );
              const count = folderItems.length;
              const minPrice =
                folderItems.length > 0
                  ? Math.min(...folderItems.map((i) => i.priceIdr))
                  : 0;

              return (
                <button
                  key={folder.category}
                  type="button"
                  onClick={() => handleOpenFolder(folder.category)}
                  aria-pressed={isActive}
                  className="group relative text-left pt-5 pr-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0038A8] cursor-pointer"
                >
                  {/* Back Folder Sheet 3 (deep cobalt) */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-0 right-0 left-6 bottom-5 transition-transform duration-200 ${
                      isActive
                        ? '-translate-y-1.5 translate-x-1'
                        : 'group-hover:-translate-y-1 group-hover:translate-x-0.5'
                    }`}
                  >
                    <svg
                      viewBox="0 0 280 200"
                      className="w-full h-full drop-shadow-sm"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M 14,0 L 106,0 C 118,0 124,20 138,20 L 266,20 C 274,20 280,26 280,34 L 280,186 C 280,194 274,200 266,200 L 14,200 C 6,200 0,194 0,186 L 0,14 C 0,6 6,0 14,0 Z"
                        fill={folder.backColor}
                      />
                    </svg>
                  </div>

                  {/* Middle Folder Sheet 2 (bright sky cyan) */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-2.5 right-1.5 left-3 bottom-2.5 transition-transform duration-200 ${
                      isActive
                        ? '-translate-y-1 translate-x-0.5'
                        : 'group-hover:-translate-y-0.5'
                    }`}
                  >
                    <svg
                      viewBox="0 0 280 200"
                      className="w-full h-full drop-shadow-sm"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M 14,0 L 106,0 C 118,0 124,20 138,20 L 266,20 C 274,20 280,26 280,34 L 280,186 C 280,194 274,200 266,200 L 14,200 C 6,200 0,194 0,186 L 0,14 C 0,6 6,0 14,0 Z"
                        fill={folder.midColor}
                        fillOpacity="0.92"
                      />
                    </svg>
                  </div>

                  {/* Front Translucent Folder Sheet 1 */}
                  <div
                    className={`relative w-full aspect-[1.42/1] transition-transform duration-200 ${
                      isActive
                        ? '-translate-y-1'
                        : 'group-hover:-translate-y-0.5'
                    }`}
                  >
                    <svg
                      viewBox="0 0 280 200"
                      className="w-full h-full drop-shadow-[0_12px_22px_rgba(0,56,168,0.18)]"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient
                          id={`folder-grad-${folder.category}`}
                          x1="0%"
                          y1="0%"
                          x2="100%"
                          y2="100%"
                        >
                          {isActive ? (
                            <>
                              <stop offset="0%" stopColor="#0038A8" />
                              <stop offset="55%" stopColor="#1D68DC" />
                              <stop offset="100%" stopColor="#60B8FA" />
                            </>
                          ) : (
                            <>
                              <stop offset="0%" stopColor="#60A5FA" />
                              <stop offset="55%" stopColor="#93C5FD" />
                              <stop offset="100%" stopColor="#E0F2FE" />
                            </>
                          )}
                        </linearGradient>
                      </defs>
                      <path
                        d="M 14,0 L 106,0 C 118,0 124,22 138,22 L 266,22 C 274,22 280,28 280,36 L 280,186 C 280,194 274,200 266,200 L 14,200 C 6,200 0,194 0,186 L 0,14 C 0,6 6,0 14,0 Z"
                        fill={`url(#folder-grad-${folder.category})`}
                        stroke={isActive ? '#AEEE3A' : '#FFFFFF'}
                        strokeOpacity={isActive ? 0.95 : 0.75}
                        strokeWidth={isActive ? '2.5' : '1.75'}
                      />
                    </svg>

                    {/* Folder Face Content Overlay */}
                    <div className="absolute inset-0 p-3 sm:p-5 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-1.5 sm:gap-2 pt-1 sm:pt-2">
                        <div
                          className={`w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center transition-all shrink-0 ${
                            isActive
                              ? 'bg-[#0B1936] text-white border border-white/25 shadow-[inset_0_2px_4px_rgba(255,255,255,0.16),0_6px_14px_rgba(0,18,64,0.35)]'
                              : 'bg-[#10234A] text-white border border-white/40 shadow-[inset_0_2px_4px_rgba(255,255,255,0.12),0_4px_10px_rgba(11,37,89,0.22)]'
                          }`}
                        >
                          <MenuCategoryIcon
                            category={folder.category}
                            className="w-5 h-5 sm:w-8 sm:h-8"
                            accentColor="#AEEE3A"
                          />
                        </div>

                        <div className="text-right pt-0.5 sm:pt-1.5">
                          <span
                            className={`font-display text-sm sm:text-xl font-bold tracking-wide uppercase border-b-2 pb-0.5 whitespace-nowrap ${
                              isActive
                                ? 'text-white border-[#AEEE3A]'
                                : 'text-[#0B2559] border-[#0B2559]/60'
                            }`}
                          >
                            {folder.label}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-end justify-between gap-1.5 sm:gap-2">
                        <div className="min-w-0">
                          <p
                            className={`text-[10px] sm:text-xs font-medium truncate ${
                              isActive ? 'text-white/85' : 'text-[#0B2559]/80'
                            }`}
                          >
                            {folder.tagline}
                          </p>
                          <p
                            className={`mt-0.5 font-mono text-[9px] sm:text-xs tabular-nums font-semibold truncate ${
                              isActive ? 'text-white' : 'text-[#0B2559]'
                            }`}
                          >
                            {count} Varieties · {formatIdr(minPrice)}+
                          </p>
                        </div>

                        <span
                          className={`text-[9px] sm:text-[11px] font-semibold whitespace-nowrap shrink-0 px-1.5 sm:px-2 py-0.5 ${
                            isActive
                              ? 'bg-[#AEEE3A] text-[#12151C]'
                              : 'bg-white/75 text-[#0038A8]'
                          }`}
                        >
                          {isActive ? 'Opened' : 'Open'}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Opened Folder Directory Panel */}
          <div className="border border-[#0038A8]/25 bg-white shadow-sm">
            {/* Folder Directory Header Bar */}
            <div className="bg-[#0038A8] text-white px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <FolderOpen className="w-4 h-4 text-[#AEEE3A] shrink-0" />
                <span className="font-display text-xl font-bold uppercase tracking-wide">
                  {activeCategory === 'All'
                    ? 'All Menu Folders'
                    : `${activeCategory} Folder`}
                </span>
                <span className="text-xs text-white/75 font-mono tabular-nums">
                  · {filteredItems.length} Varieties
                </span>
              </div>
              <span className="text-xs text-white/80">
                Select any item to view tasting &amp; origin details
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Left: Collectible Museum-Ticket Menu Cards inside Opened Folder */}
                <div className="lg:col-span-7 bg-[#0B0D12] p-3 sm:p-6 space-y-3 sm:space-y-4 border-b lg:border-b-0 lg:border-r border-slate-200">
                  {filteredItems.length === 0 ? (
                    <div className="border border-white/15 bg-white/5 p-8 text-center text-sm text-white/75">
                      No items are currently listed in this folder.
                    </div>
                  ) : (
                    filteredItems.map((item, idx) => {
                      const isSelected = selectedItem?.id === item.id;
                      const serial = getTicketSerial(item, idx);

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedItemId(item.id)}
                          aria-pressed={isSelected}
                          className={`group w-full flex flex-row items-stretch text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#AEEE3A] ${
                            isSelected
                              ? 'ring-2 ring-[#AEEE3A] -translate-y-0.5 shadow-[0_14px_30px_rgba(0,0,0,0.55)]'
                              : 'ring-1 ring-white/15 opacity-95 hover:opacity-100 hover:-translate-y-0.5 hover:ring-white/45'
                          }`}
                        >
                          {/* Ticket Left Panel: Python Artwork / Uploaded Photo (Consistent horizontal geometry on mobile & desktop) */}
                          <div className="w-[29%] sm:w-[35%] min-h-[122px] sm:min-h-[164px] shrink-0 overflow-hidden bg-[#14171F]">
                            <MenuTicketArtwork
                              item={item}
                              className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </div>

                          {/* Ticket Center Panel: Archival Paper Body */}
                          <div className="flex-1 min-w-0 bg-[#EAE8E1] p-2.5 sm:p-5 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                                <h3 className="font-display font-extrabold uppercase tracking-tight text-[15px] sm:text-[1.4rem] leading-[0.98] text-[#12151C]">
                                  {item.name}
                                </h3>
                                {isSelected && (
                                  <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-[#0038A8] shrink-0 pt-0.5">
                                    Active
                                  </span>
                                )}
                              </div>

                              <p className="mt-1 sm:mt-1.5 text-[9px] sm:text-[11px] font-medium text-[#4A4944] leading-tight">
                                {item.category}
                                <span aria-hidden="true"> · </span>
                                {item.serving}
                                {item.signature && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className="font-semibold text-[#0038A8]">
                                      House Signature
                                    </span>
                                  </>
                                )}
                              </p>

                              <p className="mt-1 sm:mt-2 text-[10px] sm:text-[13px] text-[#2B2A26] leading-snug line-clamp-2">
                                {item.notes}
                              </p>
                            </div>

                            <div className="mt-2 sm:mt-4 pt-1.5 sm:pt-2.5 border-t border-black/10 flex items-end justify-between gap-2 sm:gap-3">
                              <div className="min-w-0 text-[8px] sm:text-[10px] leading-tight text-[#4A4944]">
                                <p className="font-medium text-[#292824] truncate">
                                  Narung Coffee &amp; Eatery
                                </p>
                                <p className="truncate">
                                  {item.origin || 'Freshly Crafted Daily'}
                                </p>
                              </div>
                              <span className="font-display font-extrabold uppercase tracking-tight text-xs sm:text-lg leading-none text-[#12151C] shrink-0">
                                NARUNG
                              </span>
                            </div>
                          </div>

                          {/* Ticket Right Panel: Perforated Barcode Stub (Always vertical ticket stub on both mobile & desktop) */}
                          <div className="relative w-[68px] sm:w-[116px] shrink-0 bg-[#EAE8E1] border-l border-dashed border-black/25 px-1.5 py-2 sm:px-3 sm:py-4 flex flex-col items-stretch justify-between gap-2 sm:gap-3">
                            {/* Die-cut top & bottom perforation notches */}
                            <span
                              aria-hidden="true"
                              className="absolute -top-1.5 -left-1.5 sm:-top-2 sm:-left-2 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[#0B0D12]"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute -bottom-1.5 -left-1.5 sm:-bottom-2 sm:-left-2 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[#0B0D12]"
                            />

                            <div className="text-left">
                              <p className="font-mono text-[10px] sm:text-[13px] font-bold text-[#0038A8] tabular-nums leading-none">
                                {formatIdr(item.priceIdr)}
                              </p>
                              <p className="mt-0.5 sm:mt-1 font-mono text-[8px] sm:text-[10px] text-[#4A4944] tabular-nums leading-tight">
                                Pass No. {String(idx + 1).padStart(2, '0')}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-1 sm:gap-2">
                              <TicketBarcode
                                seed={`${item.id}-${serial}`}
                                className="w-7 h-16 sm:w-11 sm:h-24 shrink-0"
                              />
                              <span className="font-mono text-[7px] sm:text-[9px] tracking-[0.08em] sm:tracking-[0.12em] text-[#2B2A26] tabular-nums select-none [writing-mode:vertical-rl] rotate-180">
                                {serial}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Right: Selected Item Inspection Sheet inside the Folder */}
                <div className="lg:col-span-5 bg-[#F8FAFC] p-6 sm:p-8 flex flex-col justify-between">
                  {selectedItem && (
                    <div className="space-y-6">
                      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-[#0B1936] text-white border border-[#0038A8]/25 shadow-[inset_0_2px_4px_rgba(255,255,255,0.14),0_4px_10px_rgba(0,24,80,0.2)] inline-flex items-center justify-center shrink-0">
                            <MenuCategoryIcon
                              category={selectedItem.category}
                              className="w-8 h-8"
                              accentColor="#AEEE3A"
                            />
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-500">
                              {selectedItem.category}
                              <span aria-hidden="true"> · </span>
                              {selectedItem.serving}
                            </p>
                            <h4 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#12151C] leading-none mt-0.5">
                              {selectedItem.name}
                            </h4>
                          </div>
                        </div>

                        <span className="font-mono text-lg font-bold text-[#0038A8] tabular-nums shrink-0">
                          {formatIdr(selectedItem.priceIdr)}
                        </span>
                      </div>

                      <div className="space-y-4 text-sm">
                        <div className="aspect-[16/9] bg-[#0B0D12] overflow-hidden border border-slate-200">
                          <MenuTicketArtwork
                            item={selectedItem}
                            className="w-full h-full"
                          />
                        </div>

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                            Description
                          </p>
                          <p className="text-slate-700 leading-relaxed">
                            {selectedItem.notes}
                          </p>
                        </div>

                        {selectedItem.origin && (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                              Origin &amp; Craft
                            </p>
                            <p className="text-[#12151C] font-medium">
                              {selectedItem.origin}
                            </p>
                          </div>
                        )}

                        {selectedItem.flavorProfile && (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                              Tasting Profile
                            </p>
                            <p className="text-slate-700">
                              {selectedItem.flavorProfile}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <Store className="w-4 h-4 text-[#0038A8] shrink-0" />
                          <span>Order in-store at our Espresso &amp; Cashier Bar</span>
                        </div>
                        <a
                          href="#visit"
                          className="text-xs font-semibold text-[#0038A8] hover:text-[#12151C] whitespace-nowrap shrink-0 transition-colors"
                        >
                          Visit Us →
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
