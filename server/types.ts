export type MenuCategory = 'Coffee' | 'Non-Coffee' | 'Pastry' | 'Eatery';

export interface SpaceShowcaseRecord {
  id: string;
  category: MenuCategory;
  subtitle: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  highlight: string;
  sortOrder: number;
}

export interface MenuItemRecord {
  id: string;
  name: string;
  category: MenuCategory;
  priceIdr: number;
  notes: string;
  serving: 'Hot / Iced' | 'Iced' | 'Hot' | 'Freshly Baked' | 'Made to Order';
  signature: boolean;
  origin?: string;
  flavorProfile?: string;
  imageUrl?: string;
  isAvailable: boolean;
}
