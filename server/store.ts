import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getSupabaseClient } from './supabaseClient.ts';
import type {
  FulfillmentType,
  MenuItemRecord,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PreOrderItem,
  ReservationRecord,
  ReservationStatus,
  SeatingZoneId,
  SpaceShowcaseRecord,
} from './types.ts';

const LOCAL_DATA_DIR = path.resolve(process.cwd(), 'data');
const LOCAL_STORE_FILE = path.resolve(LOCAL_DATA_DIR, 'local-store.json');
const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'public', 'uploads');

interface LocalStoreState {
  spaces: SpaceShowcaseRecord[];
  menuItems: MenuItemRecord[];
  reservations: ReservationRecord[];
  orders: OrderRecord[];
  adminPasscodeHash: string | null;
}

const DEFAULT_SPACES: SpaceShowcaseRecord[] = [
  {
    id: 'espresso-program',
    category: 'Coffee',
    subtitle: 'Barista Roast',
    title: 'Signature Coffee & Espresso',
    description:
      'Dialed-in daily on our Maquinos grinder—Kopi Susu Narung, velvety flat whites, and Bali Kintamani pour-overs.',
    image: '/assets/aistudio/image_5c7b9808.png',
    imageAlt: 'Espresso bar counter and coffee grinder at Narung Coffee',
    highlight: 'From IDR 28K',
    sortOrder: 1,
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
    sortOrder: 2,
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
    sortOrder: 3,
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
    sortOrder: 4,
  },
];

const DEFAULT_MENU_ITEMS: MenuItemRecord[] = [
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
    isAvailable: true,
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
    isAvailable: true,
  },
  {
    id: 'narung-dirty-latte',
    name: 'Cobalt Dirty Latte',
    category: 'Coffee',
    priceIdr: 34000,
    notes: 'Chilled oat or dairy milk topped with slow-pulled espresso',
    serving: 'Iced',
    signature: false,
    origin: 'Double House Espresso',
    flavorProfile: 'Dark cocoa crema layered over silky cold milk',
    isAvailable: true,
  },
  {
    id: 'flat-white',
    name: 'Artisan Flat White',
    category: 'Coffee',
    priceIdr: 30000,
    notes: '18g double shot, silky microfoam, roasted hazelnut aroma',
    serving: 'Hot',
    signature: false,
    origin: 'Medium-Dark House Roast',
    flavorProfile: 'Toasted hazelnut, milk chocolate, balanced finish',
    isAvailable: true,
  },
  {
    id: 'espresso-tonic-yuzu',
    name: 'Yuzu Espresso Tonic',
    category: 'Coffee',
    priceIdr: 35000,
    notes: 'Sparkling botanical tonic, yuzu zest, bright espresso float',
    serving: 'Iced',
    signature: false,
    origin: 'Single-Origin Filter Shot',
    flavorProfile: 'Crisp effervescence, bright citrus peel, floral lift',
    isAvailable: true,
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
    isAvailable: true,
  },
  {
    id: 'roasted-hojicha',
    name: 'Roasted Hojicha Oat',
    category: 'Non-Coffee',
    priceIdr: 34000,
    notes: 'Toasted Japanese green tea with creamy oat milk & brown sugar',
    serving: 'Hot / Iced',
    signature: false,
    origin: 'Slow-Roasted Tea Leaves',
    flavorProfile: 'Smoky roasted cacao, low caffeine, nutty oat warmth',
    isAvailable: true,
  },
  {
    id: 'lychee-breeze-tea',
    name: 'Tropical Lychee Iced Tea',
    category: 'Non-Coffee',
    priceIdr: 28000,
    notes: 'Cold-brewed jasmine tea, whole lychee, fresh mint leaf',
    serving: 'Iced',
    signature: false,
    origin: '12-Hour Jasmine Cold Brew',
    flavorProfile: 'Aromatic lychee, cool garden mint, light floral snap',
    isAvailable: true,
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
    isAvailable: true,
  },
  {
    id: 'butter-croissant',
    name: 'Classic Butter Croissant',
    category: 'Pastry',
    priceIdr: 26000,
    notes: 'Crisp honeycomb layers, cultured butter, sea salt touch',
    serving: 'Freshly Baked',
    signature: false,
    origin: '27-Layer Cultured Butter Dough',
    flavorProfile: 'Flaky shatter, warm cultured dairy, light sea salt',
    isAvailable: true,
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
    isAvailable: true,
  },
  {
    id: 'pain-au-chocolat',
    name: 'Dark Pain au Chocolat',
    category: 'Pastry',
    priceIdr: 32000,
    notes: '70% single-origin dark chocolate batons in crisp pastry',
    serving: 'Freshly Baked',
    signature: false,
    origin: 'Tabanan 70% Cacao',
    flavorProfile: 'Bittersweet dark cacao folded in golden butter pastry',
    isAvailable: true,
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
    isAvailable: true,
  },
  {
    id: 'truffle-egg-brioche',
    name: 'Soft-Scrambled Brioche Toast',
    category: 'Eatery',
    priceIdr: 48000,
    notes: 'Toasted milk brioche, aged cheddar, chives & roasted mushrooms',
    serving: 'Made to Order',
    signature: false,
    origin: 'All-Day Brunch Plate',
    flavorProfile: 'Buttery brioche, creamy soft egg, earthy mushroom',
    isAvailable: true,
  },
  {
    id: 'garlic-aglio-pasta',
    name: 'Smoked Beef Aglio Olio',
    category: 'Eatery',
    priceIdr: 56000,
    notes: 'Al dente spaghetti, confit garlic, chili flakes & smoked brisket',
    serving: 'Made to Order',
    signature: false,
    origin: 'Slow-Smoked Beef Brisket',
    flavorProfile: 'Savory confit garlic, tender smoky beef, gentle chili',
    isAvailable: true,
  },
  {
    id: 'cassava-truffle-fries',
    name: 'Spiced Cassava & Aioli',
    category: 'Eatery',
    priceIdr: 32000,
    notes: 'Crispy hand-cut cassava wedges, lime leaf salt & roasted garlic dip',
    serving: 'Made to Order',
    signature: false,
    origin: 'Shareable Garden Side',
    flavorProfile: 'Crisp exterior, fluffy cassava, zesty kaffir lime finish',
    isAvailable: true,
  },
];

function readLocalStore(): LocalStoreState {
  try {
    if (!fs.existsSync(LOCAL_DATA_DIR)) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(LOCAL_STORE_FILE)) {
      const initial: LocalStoreState = {
        spaces: DEFAULT_SPACES,
        menuItems: DEFAULT_MENU_ITEMS,
        reservations: [],
        orders: [],
        adminPasscodeHash: null,
      };
      fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(LOCAL_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
    return {
      spaces: Array.isArray(parsed.spaces) ? parsed.spaces : DEFAULT_SPACES,
      menuItems: Array.isArray(parsed.menuItems) ? parsed.menuItems : DEFAULT_MENU_ITEMS,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      adminPasscodeHash: parsed.adminPasscodeHash ?? null,
    };
  } catch (error) {
    console.error('Failed to read local store:', error);
    return {
      spaces: DEFAULT_SPACES,
      menuItems: DEFAULT_MENU_ITEMS,
      reservations: [],
      orders: [],
      adminPasscodeHash: null,
    };
  }
}

function writeLocalStore(state: LocalStoreState): void {
  if (!fs.existsSync(LOCAL_DATA_DIR)) {
    fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

/* ---------------- ADMIN CONFIG ---------------- */

export async function getAdminPasscodeHash(): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('admin_config')
      .select('passcode_hash')
      .eq('id', 'primary')
      .maybeSingle();
    if (error) {
      throw new Error('Failed to check admin configuration.', { cause: error });
    }
    return data?.passcode_hash ?? null;
  }
  return readLocalStore().adminPasscodeHash;
}

export async function saveAdminPasscodeHash(hash: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from('admin_config')
      .upsert({ id: 'primary', passcode_hash: hash, updated_at: new Date().toISOString() });
    if (error) {
      throw new Error('Failed to save admin passcode.', { cause: error });
    }
    return;
  }
  const state = readLocalStore();
  state.adminPasscodeHash = hash;
  writeLocalStore(state);
}

/* ---------------- SPACES SHOWCASE ---------------- */

export async function listSpaces(): Promise<SpaceShowcaseRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('spaces_showcase')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error('Failed to load spaces showcase.', { cause: error });
    }

    if (!data || data.length === 0) {
      // Seed defaults once when Supabase table is freshly created
      const rows = DEFAULT_SPACES.map((s) => ({
        id: s.id,
        category: s.category,
        subtitle: s.subtitle,
        title: s.title,
        description: s.description,
        image_url: s.image,
        image_alt: s.imageAlt,
        highlight: s.highlight,
        sort_order: s.sortOrder,
      }));
      await supabase.from('spaces_showcase').upsert(rows);
      return DEFAULT_SPACES;
    }

    return data.map((row) => ({
      id: row.id,
      category: row.category,
      subtitle: row.subtitle,
      title: row.title,
      description: row.description,
      image: row.image_url,
      imageAlt: row.image_alt,
      highlight: row.highlight,
      sortOrder: row.sort_order ?? 0,
    }));
  }

  return [...readLocalStore().spaces].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function upsertSpace(
  payload: Omit<SpaceShowcaseRecord, 'id' | 'sortOrder'> & { id?: string; sortOrder?: number }
): Promise<SpaceShowcaseRecord> {
  const id = payload.id?.trim() || `space-${crypto.randomUUID().slice(0, 8)}`;
  const record: SpaceShowcaseRecord = {
    id,
    category: payload.category,
    subtitle: payload.subtitle,
    title: payload.title,
    description: payload.description,
    image: payload.image,
    imageAlt: payload.imageAlt || payload.title,
    highlight: payload.highlight,
    sortOrder: payload.sortOrder ?? 10,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('spaces_showcase').upsert({
      id: record.id,
      category: record.category,
      subtitle: record.subtitle,
      title: record.title,
      description: record.description,
      image_url: record.image,
      image_alt: record.imageAlt,
      highlight: record.highlight,
      sort_order: record.sortOrder,
    });
    if (error) {
      throw new Error('Failed to save space showcase item.', { cause: error });
    }
    return record;
  }

  const state = readLocalStore();
  const idx = state.spaces.findIndex((s) => s.id === id);
  if (idx >= 0) {
    state.spaces[idx] = record;
  } else {
    state.spaces.push(record);
  }
  writeLocalStore(state);
  return record;
}

export async function deleteSpace(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('spaces_showcase').delete().eq('id', id);
    if (error) {
      throw new Error('Failed to delete space card.', { cause: error });
    }
    return;
  }
  const state = readLocalStore();
  state.spaces = state.spaces.filter((s) => s.id !== id);
  writeLocalStore(state);
}

/* ---------------- MENU ITEMS ---------------- */

export async function listMenuItems(): Promise<MenuItemRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error('Failed to load menu items.', { cause: error });
    }

    if (!data || data.length === 0) {
      const rows = DEFAULT_MENU_ITEMS.map((m) => ({
        id: m.id,
        name: m.name,
        category: m.category,
        price_idr: m.priceIdr,
        notes: m.notes,
        serving: m.serving,
        signature: m.signature,
        origin: m.origin ?? null,
        flavor_profile: m.flavorProfile ?? null,
        image_url: m.imageUrl ?? null,
        is_available: m.isAvailable,
      }));
      await supabase.from('menu_items').upsert(rows);
      return DEFAULT_MENU_ITEMS;
    }

    return data.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      priceIdr: row.price_idr,
      notes: row.notes,
      serving: row.serving,
      signature: Boolean(row.signature),
      origin: row.origin ?? undefined,
      flavorProfile: row.flavor_profile ?? undefined,
      imageUrl: row.image_url ?? undefined,
      isAvailable: row.is_available !== false,
    }));
  }

  return readLocalStore().menuItems;
}

export async function upsertMenuItem(
  payload: Omit<MenuItemRecord, 'id'> & { id?: string }
): Promise<MenuItemRecord> {
  const id = payload.id?.trim() || `item-${crypto.randomUUID().slice(0, 8)}`;
  const record: MenuItemRecord = {
    id,
    name: payload.name,
    category: payload.category,
    priceIdr: payload.priceIdr,
    notes: payload.notes,
    serving: payload.serving,
    signature: Boolean(payload.signature),
    origin: payload.origin?.trim() || undefined,
    flavorProfile: payload.flavorProfile?.trim() || undefined,
    imageUrl: payload.imageUrl?.trim() || undefined,
    isAvailable: payload.isAvailable !== false,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('menu_items').upsert({
      id: record.id,
      name: record.name,
      category: record.category,
      price_idr: record.priceIdr,
      notes: record.notes,
      serving: record.serving,
      signature: record.signature,
      origin: record.origin ?? null,
      flavor_profile: record.flavorProfile ?? null,
      image_url: record.imageUrl ?? null,
      is_available: record.isAvailable,
    });
    if (error) {
      throw new Error('Failed to save menu item.', { cause: error });
    }
    return record;
  }

  const state = readLocalStore();
  const idx = state.menuItems.findIndex((m) => m.id === id);
  if (idx >= 0) {
    state.menuItems[idx] = record;
  } else {
    state.menuItems.push(record);
  }
  writeLocalStore(state);
  return record;
}

export async function deleteMenuItem(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (error) {
      throw new Error('Failed to delete menu item.', { cause: error });
    }
    return;
  }
  const state = readLocalStore();
  state.menuItems = state.menuItems.filter((m) => m.id !== id);
  writeLocalStore(state);
}

/* ---------------- RESERVATIONS ---------------- */

export async function listReservations(date?: string): Promise<ReservationRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    let query = supabase
      .from('reservations')
      .select('*')
      .order('reservation_date', { ascending: true })
      .order('reservation_time', { ascending: true });

    if (date) {
      query = query.eq('reservation_date', date);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error('Failed to load reservations.', { cause: error });
    }
    return (data ?? []).map((row) => ({
      id: row.id,
      bookingRef: row.booking_ref,
      guestName: row.guest_name,
      guestPhone: row.guest_phone,
      date: row.reservation_date,
      time: row.reservation_time,
      durationMinutes: row.duration_minutes ?? 90,
      guestsCount: row.guests_count,
      seatingZone: row.seating_zone as SeatingZoneId,
      notes: row.notes ?? '',
      preOrderItems: Array.isArray(row.pre_order_items)
        ? (row.pre_order_items as PreOrderItem[])
        : [],
      status: row.status as ReservationStatus,
      createdAt: row.created_at,
    }));
  }

  const list = readLocalStore().reservations;
  return date ? list.filter((r) => r.date === date) : list;
}

export async function createReservation(
  record: Omit<ReservationRecord, 'id' | 'bookingRef' | 'createdAt'>
): Promise<ReservationRecord> {
  const bookingRef = `NRG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const createdAt = new Date().toISOString();

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('reservations')
      .insert({
        booking_ref: bookingRef,
        guest_name: record.guestName,
        guest_phone: record.guestPhone,
        reservation_date: record.date,
        reservation_time: record.time,
        duration_minutes: record.durationMinutes,
        guests_count: record.guestsCount,
        seating_zone: record.seatingZone,
        notes: record.notes || null,
        pre_order_items: record.preOrderItems,
        status: record.status,
      })
      .select()
      .single();

    if (error || !data) {
      throw new Error('Failed to create reservation.', { cause: error });
    }
    return {
      ...record,
      id: data.id,
      bookingRef: data.booking_ref,
      createdAt: data.created_at,
    };
  }

  const full: ReservationRecord = {
    ...record,
    id: crypto.randomUUID(),
    bookingRef,
    createdAt,
  };
  const state = readLocalStore();
  state.reservations.push(full);
  writeLocalStore(state);
  return full;
}

export async function updateReservationStatus(
  id: string,
  status: ReservationStatus
): Promise<ReservationRecord | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('reservations')
      .update({ status })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      throw new Error('Failed to update reservation status.', { cause: error });
    }
    if (!data) return null;
    return {
      id: data.id,
      bookingRef: data.booking_ref,
      guestName: data.guest_name,
      guestPhone: data.guest_phone,
      date: data.reservation_date,
      time: data.reservation_time,
      durationMinutes: data.duration_minutes ?? 90,
      guestsCount: data.guests_count,
      seatingZone: data.seating_zone as SeatingZoneId,
      notes: data.notes ?? '',
      preOrderItems: Array.isArray(data.pre_order_items)
        ? (data.pre_order_items as PreOrderItem[])
        : [],
      status: data.status as ReservationStatus,
      createdAt: data.created_at,
    };
  }

  const state = readLocalStore();
  const target = state.reservations.find((r) => r.id === id);
  if (!target) return null;
  target.status = status;
  writeLocalStore(state);
  return target;
}

/* ---------------- DIRECT ORDERS & QRIS ---------------- */

function mapOrderRow(row: Record<string, unknown>): OrderRecord {
  return {
    id: String(row.id),
    orderRef: String(row.order_ref),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    fulfillmentType: row.fulfillment_type as FulfillmentType,
    tableOrZone: String(row.table_or_zone ?? ''),
    paymentMethod: row.payment_method as PaymentMethod,
    items: Array.isArray(row.items) ? (row.items as OrderLineItem[]) : [],
    subtotalIdr: Number(row.subtotal_idr ?? 0),
    totalIdr: Number(row.total_idr ?? 0),
    qrisPayload: row.qris_payload ? String(row.qris_payload) : null,
    status: row.status as OrderStatus,
    notes: String(row.notes ?? ''),
    createdAt: String(row.created_at),
  };
}

export async function listOrders(status?: OrderStatus): Promise<OrderRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    let query = supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error('Failed to load orders.', { cause: error });
    }
    return (data ?? []).map((row) => mapOrderRow(row as Record<string, unknown>));
  }

  const list = [...readLocalStore().orders].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  return status ? list.filter((o) => o.status === status) : list;
}

export async function getOrderByRef(orderRef: string): Promise<OrderRecord | null> {
  const normalized = orderRef.trim().toUpperCase();
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('order_ref', normalized)
      .maybeSingle();

    if (error) {
      throw new Error('Failed to load order.', { cause: error });
    }
    return data ? mapOrderRow(data as Record<string, unknown>) : null;
  }

  return readLocalStore().orders.find((o) => o.orderRef === normalized) ?? null;
}

export async function createOrder(
  record: Omit<OrderRecord, 'id' | 'createdAt'>
): Promise<OrderRecord> {
  const createdAt = new Date().toISOString();
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .insert({
        order_ref: record.orderRef,
        customer_name: record.customerName,
        customer_phone: record.customerPhone,
        fulfillment_type: record.fulfillmentType,
        table_or_zone: record.tableOrZone || null,
        payment_method: record.paymentMethod,
        items: record.items,
        subtotal_idr: record.subtotalIdr,
        total_idr: record.totalIdr,
        qris_payload: record.qrisPayload,
        status: record.status,
        notes: record.notes || null,
      })
      .select()
      .single();

    if (error || !data) {
      throw new Error('Failed to create order.', { cause: error });
    }
    return mapOrderRow(data as Record<string, unknown>);
  }

  const full: OrderRecord = {
    ...record,
    id: crypto.randomUUID(),
    createdAt,
  };
  const state = readLocalStore();
  state.orders.push(full);
  writeLocalStore(state);
  return full;
}

export async function confirmCustomerQris(orderRef: string): Promise<OrderRecord | null> {
  const normalized = orderRef.trim().toUpperCase();
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data: existing, error: fetchErr } = await supabase
      .from('orders')
      .select('*')
      .eq('order_ref', normalized)
      .maybeSingle();

    if (fetchErr) {
      throw new Error('Failed to confirm QRIS payment.', { cause: fetchErr });
    }
    if (!existing) return null;

    if (existing.status !== 'awaiting_payment') {
      return mapOrderRow(existing as Record<string, unknown>);
    }

    const { data, error } = await supabase
      .from('orders')
      .update({ status: 'pending_verification' })
      .eq('id', existing.id)
      .eq('status', 'awaiting_payment')
      .select()
      .maybeSingle();

    if (error) {
      throw new Error('Failed to update QRIS confirmation status.', { cause: error });
    }
    return data
      ? mapOrderRow(data as Record<string, unknown>)
      : mapOrderRow(existing as Record<string, unknown>);
  }

  const state = readLocalStore();
  const target = state.orders.find((o) => o.orderRef === normalized);
  if (!target) return null;
  if (target.status === 'awaiting_payment') {
    target.status = 'pending_verification';
    writeLocalStore(state);
  }
  return target;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<OrderRecord | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      throw new Error('Failed to update order status.', { cause: error });
    }
    return data ? mapOrderRow(data as Record<string, unknown>) : null;
  }

  const state = readLocalStore();
  const target = state.orders.find((o) => o.id === id);
  if (!target) return null;
  target.status = status;
  writeLocalStore(state);
  return target;
}

/* ---------------- SECURE IMAGE UPLOAD ---------------- */

function detectImageExtension(buffer: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

export async function uploadMediaImage(
  buffer: Buffer,
  declaredMime: string
): Promise<string> {
  const ext = detectImageExtension(buffer);
  if (!ext) {
    throw new Error('Invalid image file. Only JPG, PNG, and WebP are accepted.');
  }

  const mimeMap = {
    jpg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
  } as const;

  const contentType = mimeMap[ext];
  if (
    declaredMime &&
    !['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(declaredMime)
  ) {
    throw new Error('Unsupported image MIME type.');
  }

  const fileName = `narung-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const supabase = getSupabaseClient();
  if (supabase) {
    const storagePath = `gallery/${fileName}`;
    const { error } = await supabase.storage
      .from('narung-media')
      .upload(storagePath, buffer, {
        contentType,
        upsert: false,
      });

    if (error) {
      throw new Error('Supabase Storage upload failed.', { cause: error });
    }

    const { data } = supabase.storage
      .from('narung-media')
      .getPublicUrl(storagePath);

    return data.publicUrl;
  }

  // Local fallback with strict path confinement
  if (!fs.existsSync(LOCAL_UPLOAD_DIR)) {
    fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
  }
  const resolvedPath = path.resolve(LOCAL_UPLOAD_DIR, fileName);
  if (!resolvedPath.startsWith(LOCAL_UPLOAD_DIR + path.sep)) {
    throw new Error('Invalid upload target path.');
  }
  fs.writeFileSync(resolvedPath, buffer);
  return `/uploads/${fileName}`;
}
