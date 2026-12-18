import React, { useEffect, useMemo, useState } from 'react';
import { MenuCategory, MenuItem } from '../data/narungData';

interface MenuTicketArtworkProps {
  item: MenuItem;
  className?: string;
}

interface TicketPalette {
  bg: string;
  secondary: string;
  accent: string;
  highlight: string;
  ink: string;
}

const ITEM_PALETTES: Record<string, TicketPalette> = {
  'kopi-susu-narung': {
    bg: '#13318F',
    secondary: '#E69F45',
    accent: '#D94B2B',
    highlight: '#F4DFC8',
    ink: '#0B132B',
  },
  'kintamani-v60': {
    bg: '#D95D24',
    secondary: '#1D5B4C',
    accent: '#F2C14E',
    highlight: '#F9EAE1',
    ink: '#18181B',
  },
  'narung-dirty-latte': {
    bg: '#0C2D78',
    secondary: '#2667C9',
    accent: '#AEEE3A',
    highlight: '#EFE7DA',
    ink: '#091124',
  },
  'flat-white': {
    bg: '#7A3E26',
    secondary: '#D9A066',
    accent: '#1E468C',
    highlight: '#F6EDE3',
    ink: '#1C110C',
  },
  'espresso-tonic-yuzu': {
    bg: '#1B4965',
    secondary: '#F4C93B',
    accent: '#E05A47',
    highlight: '#F4F7ED',
    ink: '#102433',
  },
  'uji-matcha-cloud': {
    bg: '#15543E',
    secondary: '#7CC348',
    accent: '#E85D44',
    highlight: '#F2EFE4',
    ink: '#0B241B',
  },
  'roasted-hojicha': {
    bg: '#8C3B2B',
    secondary: '#D99B4E',
    accent: '#2B5B84',
    highlight: '#F4E8D8',
    ink: '#22110C',
  },
  'lychee-breeze-tea': {
    bg: '#C83E4D',
    secondary: '#2A7F62',
    accent: '#F4B942',
    highlight: '#FCEFF1',
    ink: '#1D1215',
  },
  'almond-croissant': {
    bg: '#C46D27',
    secondary: '#1C4E80',
    accent: '#F3C65F',
    highlight: '#FBF0D9',
    ink: '#241409',
  },
  'butter-croissant': {
    bg: '#1E4E8C',
    secondary: '#E6A13C',
    accent: '#D85A3F',
    highlight: '#FAF2E1',
    ink: '#131D33',
  },
  'burnt-cheesecake': {
    bg: '#3B2314',
    secondary: '#E89C31',
    accent: '#4F8A6E',
    highlight: '#FFF3DC',
    ink: '#1A0F08',
  },
  'pain-au-chocolat': {
    bg: '#231B42',
    secondary: '#C95A3A',
    accent: '#E5B25D',
    highlight: '#F5E9DA',
    ink: '#120D24',
  },
  'narung-crispy-chicken-bowl': {
    bg: '#C93B2B',
    secondary: '#1B6B4D',
    accent: '#F4B942',
    highlight: '#F8EFE6',
    ink: '#1B110F',
  },
  'truffle-egg-brioche': {
    bg: '#205072',
    secondary: '#E2A336',
    accent: '#CF5C36',
    highlight: '#FBF3E4',
    ink: '#12202B',
  },
  'garlic-aglio-pasta': {
    bg: '#7D2E28',
    secondary: '#2D6A4F',
    accent: '#E6B655',
    highlight: '#F7EFE5',
    ink: '#1C0E0D',
  },
  'cassava-truffle-fries': {
    bg: '#266150',
    secondary: '#E07A38',
    accent: '#F2CC49',
    highlight: '#F5F1E3',
    ink: '#0F221C',
  },
};

const CATEGORY_FALLBACK_PALETTES: Record<Exclude<MenuCategory, 'All'>, TicketPalette[]> = {
  Coffee: [
    {
      bg: '#13318F',
      secondary: '#E69F45',
      accent: '#D94B2B',
      highlight: '#F4DFC8',
      ink: '#0B132B',
    },
    {
      bg: '#7A3E26',
      secondary: '#2667C9',
      accent: '#F2C14E',
      highlight: '#F6EDE3',
      ink: '#1C110C',
    },
  ],
  'Non-Coffee': [
    {
      bg: '#15543E',
      secondary: '#7CC348',
      accent: '#E85D44',
      highlight: '#F2EFE4',
      ink: '#0B241B',
    },
    {
      bg: '#C83E4D',
      secondary: '#2A7F62',
      accent: '#F4B942',
      highlight: '#FCEFF1',
      ink: '#1D1215',
    },
  ],
  Pastry: [
    {
      bg: '#C46D27',
      secondary: '#1C4E80',
      accent: '#F3C65F',
      highlight: '#FBF0D9',
      ink: '#241409',
    },
    {
      bg: '#231B42',
      secondary: '#C95A3A',
      accent: '#E5B25D',
      highlight: '#F5E9DA',
      ink: '#120D24',
    },
  ],
  Eatery: [
    {
      bg: '#C93B2B',
      secondary: '#1B6B4D',
      accent: '#F4B942',
      highlight: '#F8EFE6',
      ink: '#1B110F',
    },
    {
      bg: '#205072',
      secondary: '#E2A336',
      accent: '#CF5C36',
      highlight: '#FBF3E4',
      ink: '#12202B',
    },
  ],
};

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getPalette(item: MenuItem): TicketPalette {
  if (ITEM_PALETTES[item.id]) return ITEM_PALETTES[item.id];
  const list = CATEGORY_FALLBACK_PALETTES[item.category];
  return list[hashString(item.id) % list.length];
}

/**
 * Editorial exhibition-style print composition inspired by modernist museum tickets,
 * rendered with crisp vector geometry tailored per Narung menu category.
 */
const EditorialSvgPrint: React.FC<{ item: MenuItem }> = ({ item }) => {
  const palette = getPalette(item);
  const variant = hashString(item.id) % 3;

  return (
    <svg
      viewBox="0 0 220 220"
      className="w-full h-full block"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="220" height="220" fill={palette.bg} />

      {/* Background modernist color blocking */}
      {variant === 0 && (
        <>
          <path d="M0 0 H122 L88 220 H0 Z" fill={palette.secondary} />
          <circle cx="152" cy="64" r="56" fill={palette.accent} />
          <path d="M90 220 Q150 110 220 135 V220 Z" fill={palette.highlight} fillOpacity="0.92" />
        </>
      )}
      {variant === 1 && (
        <>
          <path d="M0 118 Q110 72 220 128 V220 H0 Z" fill={palette.secondary} />
          <rect x="24" y="20" width="98" height="128" fill={palette.accent} />
          <circle cx="154" cy="76" r="46" fill={palette.highlight} />
        </>
      )}
      {variant === 2 && (
        <>
          <path d="M110 0 H220 V220 H74 Z" fill={palette.secondary} />
          <circle cx="64" cy="82" r="58" fill={palette.accent} />
          <rect x="92" y="132" width="128" height="88" fill={palette.highlight} />
        </>
      )}

      {/* Category-native bold modernist motif */}
      {item.category === 'Coffee' && (
        <g>
          {/* Abstract espresso vessel & botanical leaf */}
          <path
            d="M66 94 H152 L140 166 C137 182 81 182 78 166 Z"
            fill={palette.ink}
          />
          <path
            d="M150 106 C172 106 174 142 146 144"
            fill="none"
            stroke={palette.ink}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <ellipse cx="109" cy="94" rx="43" ry="12" fill={palette.highlight} />
          <path
            d="M95 72 Q84 52 102 36 Q116 54 103 72 Z"
            fill={palette.highlight}
          />
          <path
            d="M126 76 Q142 54 128 34 Q112 52 122 76 Z"
            fill={palette.accent}
          />
          <circle cx="48" cy="176" r="14" fill={palette.highlight} />
        </g>
      )}

      {item.category === 'Non-Coffee' && (
        <g>
          {/* Tall botanical glass, sun orb & palm leaves */}
          <path
            d="M72 62 Q40 42 36 82 Q68 88 72 62 Z"
            fill={palette.highlight}
          />
          <path
            d="M148 54 Q182 34 186 76 Q152 84 148 54 Z"
            fill={palette.accent}
          />
          <rect x="78" y="68" width="64" height="114" rx="4" fill={palette.ink} />
          <rect x="86" y="96" width="48" height="78" fill={palette.secondary} />
          <circle cx="110" cy="118" r="18" fill={palette.highlight} />
          <line
            x1="126"
            y1="30"
            x2="106"
            y2="146"
            stroke={palette.highlight}
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
      )}

      {item.category === 'Pastry' && (
        <g>
          {/* Layered croissant arc & geometric cake slice */}
          <path
            d="M36 146 C46 92 174 92 184 146 C164 166 56 166 36 146 Z"
            fill={palette.ink}
          />
          <path
            d="M66 112 C86 84 134 84 154 112 L138 158 H82 Z"
            fill={palette.accent}
          />
          <path
            d="M84 102 L110 88 L136 102 L126 156 H94 Z"
            fill={palette.highlight}
          />
          <circle cx="58" cy="60" r="20" fill={palette.highlight} />
          <circle cx="168" cy="64" r="12" fill={palette.ink} />
        </g>
      )}

      {item.category === 'Eatery' && (
        <g>
          {/* Overhead dining plate, botanical herb leaf & utensils */}
          <circle cx="110" cy="114" r="62" fill={palette.ink} />
          <circle cx="110" cy="114" r="46" fill={palette.highlight} />
          <circle cx="102" cy="108" r="22" fill={palette.accent} />
          <circle cx="130" cy="126" r="14" fill={palette.secondary} />
          <path
            d="M88 134 Q112 114 134 142 Q108 152 88 134 Z"
            fill={palette.bg}
          />
          <rect x="28" y="42" width="10" height="128" rx="4" fill={palette.highlight} />
          <rect x="184" y="48" width="10" height="122" rx="4" fill={palette.accent} />
        </g>
      )}
    </svg>
  );
};

const GENERATED_MENU_IDS = new Set([
  'kopi-susu-narung',
  'kintamani-v60',
  'narung-dirty-latte',
  'flat-white',
  'espresso-tonic-yuzu',
  'uji-matcha-cloud',
  'roasted-hojicha',
  'lychee-breeze-tea',
  'almond-croissant',
  'butter-croissant',
  'burnt-cheesecake',
  'pain-au-chocolat',
  'narung-crispy-chicken-bowl',
  'truffle-egg-brioche',
  'garlic-aglio-pasta',
  'cassava-truffle-fries',
]);

export const MenuTicketArtwork: React.FC<MenuTicketArtworkProps> = ({
  item,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const imageSrc =
    item.imageUrl ||
    (GENERATED_MENU_IDS.has(item.id) ? `/assets/menu/${item.id}.png` : undefined);

  useEffect(() => {
    setImgFailed(false);
  }, [imageSrc]);

  if (imageSrc && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={imageSrc}
          alt={item.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <EditorialSvgPrint item={item} />
    </div>
  );
};

export function getTicketSerial(item: MenuItem, index: number): string {
  const catCode =
    item.category === 'Coffee'
      ? '01'
      : item.category === 'Non-Coffee'
        ? '02'
        : item.category === 'Pastry'
          ? '03'
          : '04';
  const num = String(index + 1).padStart(2, '0');
  const priceCode = String(Math.round(item.priceIdr / 1000)).padStart(3, '0');
  return `${catCode} 808 ${num} ${priceCode}`;
}

/**
 * Crisp vertical monochrome barcode matching museum admission tickets.
 */
export const TicketBarcode: React.FC<{ seed: string; className?: string }> = ({
  seed,
  className = '',
}) => {
  const bars = useMemo(() => {
    const h = hashString(seed);
    const result: Array<{ y: number; height: number }> = [];
    let y = 2;
    let i = 0;
    while (y < 146) {
      const bit = (h >> (i % 24)) ^ (seed.charCodeAt(i % seed.length) + i * 7);
      const thickness = (Math.abs(bit) % 3) + 1.5;
      const gap = ((Math.abs(bit >> 2) % 3) + 1) * 1.4;
      if (y + thickness <= 148) {
        result.push({ y, height: thickness });
      }
      y += thickness + gap;
      i += 1;
    }
    return result;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 44 150"
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bars.map((bar, idx) => (
        <rect
          key={idx}
          x="0"
          y={bar.y}
          width="44"
          height={bar.height}
          fill="#12151C"
        />
      ))}
    </svg>
  );
};
