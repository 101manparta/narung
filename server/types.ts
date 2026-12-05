export type MenuCategory = 'Coffee' | 'Non-Coffee' | 'Pastry' | 'Eatery';

export type SeatingZoneId = 'outdoor-lawn' | 'umbrella-terrace' | 'indoor-bar';

export type ReservationStatus = 'confirmed' | 'seated' | 'completed' | 'cancelled';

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

export interface PreOrderItem {
  itemId: string;
  name: string;
  qty: number;
  priceIdr: number;
}

export interface ReservationRecord {
  id: string;
  bookingRef: string;
  guestName: string;
  guestPhone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number;
  guestsCount: number;
  seatingZone: SeatingZoneId;
  notes: string;
  preOrderItems: PreOrderItem[];
  status: ReservationStatus;
  createdAt: string;
}

export interface ZoneAvailability {
  zoneId: SeatingZoneId;
  label: string;
  capacity: number;
  usedSeats: number;
  remainingSeats: number;
  available: boolean;
}

export interface SlotAvailability {
  time: string;
  zones: Record<SeatingZoneId, ZoneAvailability>;
}

export type FulfillmentType = 'dine-in' | 'pickup';
export type PaymentMethod = 'qris' | 'cashier';
export type OrderStatus =
  | 'awaiting_payment'
  | 'pending_verification'
  | 'pay_at_cashier'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export interface OrderLineItem {
  itemId: string;
  name: string;
  qty: number;
  unitPriceIdr: number;
  lineTotalIdr: number;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  tableOrZone: string;
  paymentMethod: PaymentMethod;
  items: OrderLineItem[];
  subtotalIdr: number;
  totalIdr: number;
  qrisPayload: string | null;
  status: OrderStatus;
  notes: string;
  createdAt: string;
}
