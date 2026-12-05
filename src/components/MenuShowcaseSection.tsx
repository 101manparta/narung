import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Minus,
  ShoppingBag,
  Coffee,
  FolderOpen,
  QrCode,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  MENU_FOLDERS,
  MenuCategory,
  MenuItem,
  ShowcaseCard,
} from '../data/narungData';
import { MenuCategoryIcon } from './NarungMenuIcons';

interface MenuShowcaseSectionProps {
  spaces: ShowcaseCard[];
  menuItems: MenuItem[];
  tray: Record<string, number>;
  onUpdateQty: (itemId: string, delta: number) => void;
  onClearTray: () => void;
  onSendTrayToReservation: () => void;
  onOpenCheckout: () => void;
}

function formatIdr(amount: number): string {
  return `IDR ${(amount / 1000).toFixed(0)}K`;
}

export const MenuShowcaseSection: React.FC<MenuShowcaseSectionProps> = ({
  spaces,
  menuItems,
  tray,
  onUpdateQty,
  onClearTray,
  onSendTrayToReservation,
  onOpenCheckout,
}) => {
  const [carouselIdx, setCarouselIdx] = useState(1);
  // Start with Coffee folder open so visitors immediately see the stacked-folder experience
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('Coffee');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    'kopi-susu-narung'
  );
  const [trayOpen, setTrayOpen] = useState(false);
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

  const trayEntries = Object.entries(tray)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({
      item: publicMenuItems.find((m) => m.id === id) as MenuItem,
      qty,
    }))
    .filter((entry) => Boolean(entry.item));

  const totalCount = trayEntries.reduce((sum, e) => sum + e.qty, 0);
  const totalPrice = trayEntries.reduce(
    (sum, e) => sum + e.item.priceIdr * e.qty,
    0
  );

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
        {/* Section Index Header matching reference "(B)" */}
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
                Click any menu folder below to inspect every variety inside, view
                tasting notes, and add items to your visit tray.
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

              <button
                type="button"
                onClick={() => setTrayOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 border border-[#12151C] bg-white hover:bg-[#12151C] hover:text-white px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Visit Tray</span>
                <span className="font-mono tabular-nums bg-[#AEEE3A] text-[#12151C] px-1.5 py-0.5 text-[11px] font-bold">
                  {totalCount}
                </span>
              </button>

              {totalCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenCheckout}
                  className="inline-flex items-center gap-2 bg-[#0038A8] text-white px-3.5 py-2 text-xs font-semibold hover:bg-[#002B82] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#AEEE3A]" />
                  <span>Bayar QRIS</span>
                </button>
              )}
            </div>
          </div>

          {/* 4 Stacked Blue File-Folder Cards (inspired by layered blue folder visual) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7 mb-10 pt-3">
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
                    <div className="absolute inset-0 p-5 flex flex-col justify-between">
                      {/* Top row: Icon left (matching translucent icon silhouette) + Underlined Title right */}
                      <div className="flex items-start justify-between gap-2 pt-2">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                            isActive
                              ? 'bg-[#0B1936] text-white border border-white/25 shadow-[inset_0_2px_4px_rgba(255,255,255,0.16),0_6px_14px_rgba(0,18,64,0.35)]'
                              : 'bg-[#10234A] text-white border border-white/40 shadow-[inset_0_2px_4px_rgba(255,255,255,0.12),0_4px_10px_rgba(11,37,89,0.22)]'
                          }`}
                        >
                          <MenuCategoryIcon
                            category={folder.category}
                            className="w-8 h-8"
                            accentColor="#AEEE3A"
                          />
                        </div>

                        <div className="text-right pt-1.5">
                          <span
                            className={`font-display text-lg sm:text-xl font-bold tracking-wide uppercase border-b-2 pb-0.5 ${
                              isActive
                                ? 'text-white border-[#AEEE3A]'
                                : 'text-[#0B2559] border-[#0B2559]/60'
                            }`}
                          >
                            {folder.label}
                          </span>
                        </div>
                      </div>

                      {/* Bottom row: Folder details & open status */}
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <p
                            className={`text-xs font-medium ${
                              isActive ? 'text-white/85' : 'text-[#0B2559]/80'
                            }`}
                          >
                            {folder.tagline}
                          </p>
                          <p
                            className={`mt-0.5 font-mono text-xs tabular-nums font-semibold ${
                              isActive ? 'text-white' : 'text-[#0B2559]'
                            }`}
                          >
                            {count} Varieties · {formatIdr(minPrice)}+
                          </p>
                        </div>

                        <span
                          className={`text-[11px] font-semibold whitespace-nowrap shrink-0 px-2 py-0.5 ${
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

          {/* Expandable Visit Pre-Order Tray */}
          {trayOpen && (
            <div className="mb-8 border border-[#0038A8]/25 bg-[#F4F7FC] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h3 className="text-sm font-semibold text-[#12151C]">
                    Your Visit Selection
                  </h3>
                  <p className="text-xs text-slate-600">
                    Attach this selection to a table reservation so we prepare it
                    fresh upon arrival.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTrayOpen(false)}
                  aria-label="Close tray"
                  className="w-8 h-8 inline-flex items-center justify-center text-slate-500 hover:text-[#12151C] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {trayEntries.length === 0 ? (
                <p className="py-6 text-sm text-slate-500">
                  No items selected yet. Click Add next to any menu item below.
                </p>
              ) : (
                <div className="pt-4 space-y-3">
                  {trayEntries.map(({ item, qty }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#12151C] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatIdr(item.priceIdr)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-7 h-7 border border-slate-300 bg-white inline-flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-7 h-7 border border-slate-300 bg-white inline-flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-slate-500 mr-2">
                        Estimated Total:
                      </span>
                      <span className="font-mono text-base font-semibold text-[#12151C] tabular-nums">
                        IDR {totalPrice.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={onClearTray}
                        className="text-xs font-medium text-slate-600 hover:text-[#12151C] cursor-pointer mr-1"
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTrayOpen(false);
                          onSendTrayToReservation();
                        }}
                        className="inline-flex items-center gap-2 border border-[#12151C] bg-white text-[#12151C] px-3.5 py-2 text-xs font-semibold hover:bg-[#12151C] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Attach to Reservation</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTrayOpen(false);
                          onOpenCheckout();
                        }}
                        className="inline-flex items-center gap-2 bg-[#0038A8] text-white px-4 py-2 text-xs font-semibold hover:bg-[#002B82] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <QrCode className="w-3.5 h-3.5 text-[#AEEE3A]" />
                        <span>Bayar QRIS / Checkout</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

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
                {/* Left: Varieties List inside the Opened Folder */}
                <div className="lg:col-span-7 divide-y divide-slate-200 border-b lg:border-b-0 lg:border-r border-slate-200">
                  {filteredItems.map((item) => {
                    const qty = tray[item.id] || 0;
                    const isSelected = selectedItem?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`p-5 flex items-start justify-between gap-4 transition-colors ${
                          isSelected ? 'bg-[#F0F6FF]' : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedItemId(item.id)}
                          className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038A8]"
                        >
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <h3
                              className={`text-base font-semibold ${
                                isSelected ? 'text-[#0038A8]' : 'text-[#12151C]'
                              }`}
                            >
                              {item.name}
                            </h3>
                            {item.signature && (
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0038A8]">
                                · House Signature
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                            {item.notes}
                          </p>
                          <p className="mt-1.5 text-xs text-slate-400">
                            {item.category}
                            <span aria-hidden="true"> · </span>
                            {item.serving}
                          </p>
                        </button>

                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <span className="font-mono text-sm font-semibold text-[#12151C] tabular-nums">
                            {formatIdr(item.priceIdr)}
                          </span>

                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedItemId(item.id);
                                onUpdateQty(item.id, 1);
                              }}
                              className="inline-flex items-center gap-1 border border-slate-300 bg-white hover:border-[#0038A8] hover:text-[#0038A8] px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Add</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center border border-[#0038A8] bg-[#0038A8] text-white">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, -1)}
                                aria-label={`Remove one ${item.name}`}
                                className="w-7 h-7 inline-flex items-center justify-center hover:bg-white/15 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-6 text-center font-mono text-xs tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, 1)}
                                aria-label={`Add one more ${item.name}`}
                                className="w-7 h-7 inline-flex items-center justify-center hover:bg-white/15 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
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
                        {selectedItem.imageUrl && (
                          <div className="aspect-[16/10] bg-slate-200 overflow-hidden border border-slate-200">
                            <img
                              src={selectedItem.imageUrl}
                              alt={selectedItem.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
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
                        <button
                          type="button"
                          onClick={() => onUpdateQty(selectedItem.id, 1)}
                          className="inline-flex items-center gap-2.5 bg-[#12151C] text-white pl-4 pr-2 py-2 text-xs font-semibold hover:bg-[#0038A8] transition-colors cursor-pointer"
                        >
                          <span>Add to Visit Tray</span>
                          <span className="w-6 h-6 bg-[#AEEE3A] text-[#12151C] inline-flex items-center justify-center">
                            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                          </span>
                        </button>

                        {(tray[selectedItem.id] || 0) > 0 && (
                          <span className="font-mono text-xs font-semibold text-[#0038A8] tabular-nums">
                            {tray[selectedItem.id]} in tray
                          </span>
                        )}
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
