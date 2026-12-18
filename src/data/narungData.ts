export type MenuCategory = 'All' | 'Coffee' | 'Non-Coffee' | 'Pastry' | 'Eatery';

export interface HeroSlide {
  id: string;
  headline: string;
  eyebrow: string;
  caption: string;
  image: string;
  imageAlt: string;
  focusLabel: string;
}

export interface ShowcaseCard {
  id: string;
  category: Exclude<MenuCategory, 'All'>;
  subtitle: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  highlight: string;
  sortOrder?: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  priceIdr: number;
  notes: string;
  serving: 'Hot / Iced' | 'Iced' | 'Hot' | 'Freshly Baked' | 'Made to Order';
  signature?: boolean;
  origin?: string;
  flavorProfile?: string;
  imageUrl?: string;
  isAvailable?: boolean;
}

export interface FolderMeta {
  category: Exclude<MenuCategory, 'All'>;
  label: string;
  tagline: string;
  backColor: string;
  midColor: string;
}

export const MENU_FOLDERS: FolderMeta[] = [
  {
    category: 'Coffee',
    label: 'COFFEE',
    tagline: 'Espresso, Kopi Susu & Filter',
    backColor: '#0038A8',
    midColor: '#38BDF8',
  },
  {
    category: 'Non-Coffee',
    label: 'NON-COFFEE',
    tagline: 'Uji Matcha, Hojicha & Tea',
    backColor: '#1D4ED8',
    midColor: '#67E8F9',
  },
  {
    category: 'Pastry',
    label: 'PASTRY',
    tagline: 'Croissants & Cheesecake',
    backColor: '#0369A1',
    midColor: '#7DD3FC',
  },
  {
    category: 'Eatery',
    label: 'EATERY',
    tagline: 'Rice Bowls, Toast & Pasta',
    backColor: '#1E40AF',
    midColor: '#60A5FA',
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'pavilion',
    headline: 'YUK NGOPI.',
    eyebrow: 'Take a Coffee Break',
    caption:
      'Open-air concrete pavilion nestled beside coconut palms and rice paddies, brewed daily from 08:00.',
    image: '/assets/aistudio/image_9820e9a8.png',
    imageAlt: 'Narung Coffee & Eatery concrete pavilion and palm-lined lawn seating',
    focusLabel: 'Outdoor Lawn & Pavilion',
  },
  {
    id: 'bar',
    headline: 'CRAFT DAILY.',
    eyebrow: 'Espresso & Pastry Bar',
    caption:
      'Precision-ground single-origin espresso paired with warm almond croissants and burnt cheesecake.',
    image: '/assets/aistudio/image_5c7b9808.png',
    imageAlt: 'Narung Coffee espresso bar, Maquinos grinder, and warm pastry display',
    focusLabel: 'Cashier & Viennoiserie',
  },
  {
    id: 'sign',
    headline: 'SLOW DOWN.',
    eyebrow: 'Bali Coffee & Eatery',
    caption:
      'Follow the cobalt blue corner sign where morning light meets good company and unhurried plates.',
    image: '/assets/aistudio/image_23561912.png',
    imageAlt: 'Narung Coffee blue street sign reading Yuk Ngopi Take a Coffee Break',
    focusLabel: 'Roadside Welcome Sign',
  },
];

export const SHOWCASE_CARDS: ShowcaseCard[] = [
  {
    id: 'espresso-program',
    category: 'Coffee',
    subtitle: 'Barista Roast',
    title: 'Signature Coffee & Espresso',
    description:
      'Dialed-in daily on our Maquinos grinder: Kopi Susu Narung, velvety flat whites, and Bali Kintamani pour-overs.',
    image: '/assets/aistudio/image_5c7b9808.png',
    imageAlt: 'Espresso bar counter and coffee grinder at Narung Coffee',
    highlight: 'From IDR 28K',
  },
  {
    id: 'lawn-lounge',
    category: 'Eatery',
    subtitle: 'Open-Air Dining',
    title: 'Palm Garden & Terrace',
    description:
      'Relaxed camp chairs, shaded concrete tables, and warm rice-bowl plates served under tropical umbrellas.',
    image: '/assets/aistudio/image_9820e9a8.png',
    imageAlt: 'Guests relaxing under patio umbrellas at Narung Coffee & Eatery',
    highlight: '40+ Seats',
  },
  {
    id: 'pastry-vitrine',
    category: 'Pastry',
    subtitle: 'Morning Bake',
    title: 'Artisan Croissants & Cakes',
    description:
      'Flaky almond croissants, pain au chocolat, and Basque burnt cheesecake stocked warm in our wooden vitrine.',
    image: '/assets/aistudio/image_5c7b9808.png',
    imageAlt: 'Warm pastry vitrine filled with croissants and cheesecake',
    highlight: 'Baked 07:30',
  },
  {
    id: 'street-welcome',
    category: 'Non-Coffee',
    subtitle: 'Afternoon Breeze',
    title: 'Matcha & Botanical Coolers',
    description:
      'Ceremonial Uji matcha lattes, yuzu espresso tonics, and spiced tropical teas made for humid afternoons.',
    image: '/assets/aistudio/image_23561912.png',
    imageAlt: 'Blue Narung Coffee roadside sign framed against open rice fields',
    highlight: 'From IDR 28K',
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'kopi-susu-narung',
    name: 'Kopi Susu Narung',
    category: 'Coffee',
    priceIdr: 28000,
    notes: 'House double ristretto, organic palm sugar, creamy milk',
    serving: 'Iced',
    signature: true,
    origin: 'Bali & Aceh Gayo Blend',
    flavorProfile: 'Brown butter, caramelized gula aren, velvety body',
  },
  {
    id: 'kintamani-v60',
    name: 'Bali Kintamani V60',
    category: 'Coffee',
    priceIdr: 32000,
    notes: 'Washed highland Arabica, bright citrus & caramel finish',
    serving: 'Hot / Iced',
    signature: true,
    origin: 'Kintamani Highlands, 1.350 masl',
    flavorProfile: 'Tangerine zest, jasmine tea, clean cane sweetness',
  },
  {
    id: 'narung-dirty-latte',
    name: 'Cobalt Dirty Latte',
    category: 'Coffee',
    priceIdr: 34000,
    notes: 'Chilled oat or dairy milk topped with slow-pulled espresso',
    serving: 'Iced',
    origin: 'Double House Espresso',
    flavorProfile: 'Dark cocoa crema layered over silky cold milk',
  },
  {
    id: 'flat-white',
    name: 'Artisan Flat White',
    category: 'Coffee',
    priceIdr: 30000,
    notes: '18g double shot, silky microfoam, roasted hazelnut aroma',
    serving: 'Hot',
    origin: 'Medium-Dark House Roast',
    flavorProfile: 'Toasted hazelnut, milk chocolate, balanced finish',
  },
  {
    id: 'espresso-tonic-yuzu',
    name: 'Yuzu Espresso Tonic',
    category: 'Coffee',
    priceIdr: 35000,
    notes: 'Sparkling botanical tonic, yuzu zest, bright espresso float',
    serving: 'Iced',
    origin: 'Single-Origin Filter Shot',
    flavorProfile: 'Crisp effervescence, bright citrus peel, floral lift',
  },
  {
    id: 'uji-matcha-cloud',
    name: 'Uji Matcha Latte',
    category: 'Non-Coffee',
    priceIdr: 36000,
    notes: 'First-harvest ceremonial matcha whisked over milk & vanilla',
    serving: 'Hot / Iced',
    signature: true,
    origin: 'Uji, Kyoto Prefecture',
    flavorProfile: 'Umami green tea, sweet cream, clean finish',
  },
  {
    id: 'roasted-hojicha',
    name: 'Roasted Hojicha Oat',
    category: 'Non-Coffee',
    priceIdr: 34000,
    notes: 'Toasted Japanese green tea with creamy oat milk & brown sugar',
    serving: 'Hot / Iced',
    origin: 'Slow-Roasted Tea Leaves',
    flavorProfile: 'Smoky roasted cacao, low caffeine, nutty oat warmth',
  },
  {
    id: 'lychee-breeze-tea',
    name: 'Tropical Lychee Iced Tea',
    category: 'Non-Coffee',
    priceIdr: 28000,
    notes: 'Cold-brewed jasmine tea, whole lychee, fresh mint leaf',
    serving: 'Iced',
    origin: '12-Hour Jasmine Cold Brew',
    flavorProfile: 'Aromatic lychee, cool garden mint, light floral snap',
  },
  {
    id: 'almond-croissant',
    name: 'Twice-Baked Almond Croissant',
    category: 'Pastry',
    priceIdr: 34000,
    notes: 'Laminated French butter dough, frangipane & toasted almonds',
    serving: 'Freshly Baked',
    signature: true,
    origin: 'In-House Morning Bake · 07:30',
    flavorProfile: 'Crisp caramelized crust, rich almond cream center',
  },
  {
    id: 'butter-croissant',
    name: 'Classic Butter Croissant',
    category: 'Pastry',
    priceIdr: 26000,
    notes: 'Crisp honeycomb layers, cultured butter, sea salt touch',
    serving: 'Freshly Baked',
    origin: '27-Layer Cultured Butter Dough',
    flavorProfile: 'Flaky shatter, warm cultured dairy, light sea salt',
  },
  {
    id: 'burnt-cheesecake',
    name: 'San Sebastian Cheesecake',
    category: 'Pastry',
    priceIdr: 42000,
    notes: 'Caramelized crust with a velvety vanilla bean cream center',
    serving: 'Freshly Baked',
    signature: true,
    origin: 'Small-Batch Daily Bake',
    flavorProfile: 'Toasted caramel edge, custard-soft cream cheese core',
  },
  {
    id: 'pain-au-chocolat',
    name: 'Dark Pain au Chocolat',
    category: 'Pastry',
    priceIdr: 32000,
    notes: '70% single-origin dark chocolate batons in crisp pastry',
    serving: 'Freshly Baked',
    origin: 'Tabanan 70% Cacao',
    flavorProfile: 'Bittersweet dark cacao folded in golden butter pastry',
  },
  {
    id: 'narung-crispy-chicken-bowl',
    name: 'Narung Sambal Matah Bowl',
    category: 'Eatery',
    priceIdr: 52000,
    notes: 'Crispy buttermilk chicken, steamed jasmine rice, Balinese shallots & lemongrass',
    serving: 'Made to Order',
    signature: true,
    origin: 'Narung Kitchen Signature',
    flavorProfile: 'Savory crunch, fresh citrus-chili sambal, aromatic rice',
  },
  {
    id: 'truffle-egg-brioche',
    name: 'Soft-Scrambled Brioche Toast',
    category: 'Eatery',
    priceIdr: 48000,
    notes: 'Toasted milk brioche, aged cheddar, chives & roasted mushrooms',
    serving: 'Made to Order',
    origin: 'All-Day Brunch Plate',
    flavorProfile: 'Buttery brioche, creamy soft egg, earthy mushroom',
  },
  {
    id: 'garlic-aglio-pasta',
    name: 'Smoked Beef Aglio Olio',
    category: 'Eatery',
    priceIdr: 56000,
    notes: 'Al dente spaghetti, confit garlic, chili flakes & smoked brisket',
    serving: 'Made to Order',
    origin: 'Slow-Smoked Beef Brisket',
    flavorProfile: 'Savory confit garlic, tender smoky beef, gentle chili',
  },
  {
    id: 'cassava-truffle-fries',
    name: 'Spiced Cassava & Aioli',
    category: 'Eatery',
    priceIdr: 32000,
    notes: 'Crispy hand-cut cassava wedges, lime leaf salt & roasted garlic dip',
    serving: 'Made to Order',
    origin: 'Shareable Garden Side',
    flavorProfile: 'Crisp exterior, fluffy cassava, zesty kaffir lime finish',
  },
];

export const SEATING_ZONES = [
  {
    id: 'outdoor-lawn',
    label: 'Outdoor Palm Lawn',
    description: 'Open-air camp chairs surrounded by coconut palms & rice field breeze.',
  },
  {
    id: 'umbrella-terrace',
    label: 'Shaded Concrete Terrace',
    description: 'Parasol-shaded concrete tables ideal for relaxed brunch & afternoon coffee.',
  },
  {
    id: 'indoor-bar',
    label: 'Indoor Espresso Bar',
    description: 'Front-row Maquinos espresso bar, pastry vitrine, and direct cashier counter.',
  },
] as const;

export const VENUE_INFO = {
  brand: 'Narung Coffee & Eatery',
  tagline: 'Yuk Ngopi · Take a Coffee Break',
  address: 'Jl. Subak Narung No. 18, Bali',
  hours: 'Open Daily · 08:00 – 22:00 WITA',
  instagram: '@narung.coffee',
  phone: '+62 812-3890-4412',
  email: 'hello@narungcoffee.com',
};
