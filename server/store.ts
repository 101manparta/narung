import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getSupabaseClient } from './supabaseClient.ts';
import type { MenuItemRecord, SpaceShowcaseRecord } from './types.ts';

const IS_VERCEL = Boolean(process.env.VERCEL);
const LOCAL_DATA_DIR = IS_VERCEL
  ? path.resolve('/tmp', 'narung-data')
  : path.resolve(process.cwd(), 'data');
const LOCAL_STORE_FILE = path.resolve(LOCAL_DATA_DIR, 'local-store.json');
const LOCAL_UPLOAD_DIR = IS_VERCEL
  ? path.resolve('/tmp', 'narung-uploads')
  : path.resolve(process.cwd(), 'public', 'uploads');

let warnedFallbackReason: string | null = null;

function describeSupabaseError(err: unknown): { code: string; message: string } {
  if (err && typeof err === 'object') {
    const rec = err as { code?: unknown; message?: unknown };
    return {
      code: typeof rec.code === 'string' ? rec.code : '',
      message: typeof rec.message === 'string' ? rec.message : String(err),
    };
  }
  return { code: '', message: String(err ?? 'Unknown error') };
}

function isRecoverableSupabaseError(err: unknown): boolean {
  const { code, message } = describeSupabaseError(err);
  if (code === '42P01' || code === 'PGRST205' || code === 'PGRST301') {
    return true;
  }
  return /does not exist|schema cache|could not find the table|fetch failed|enotfound|econnrefused|invalid api key|jwt/i.test(
    message
  );
}

function noteSupabaseFallback(context: string, err: unknown): void {
  const { code, message } = describeSupabaseError(err);
  const summary = code ? `${code}: ${message}` : message;
  if (warnedFallbackReason !== summary) {
    warnedFallbackReason = summary;
    console.warn(`[Narung Store] Using local fallback (${context}) -> ${summary}`);
  }
}

export function getSupabaseFallbackWarning(): string | null {
  return warnedFallbackReason;
}

interface LocalStoreState {
  spaces: SpaceShowcaseRecord[];
  menuItems: MenuItemRecord[];
  adminPasscodeHash: string | null;
  localSessionSecret?: string | null;
}

const DEFAULT_SPACES: SpaceShowcaseRecord[] = [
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
        adminPasscodeHash: null,
        localSessionSecret: crypto.randomBytes(32).toString('hex'),
      };
      fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(LOCAL_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
    return {
      spaces: Array.isArray(parsed.spaces) ? parsed.spaces : DEFAULT_SPACES,
      menuItems: Array.isArray(parsed.menuItems) ? parsed.menuItems : DEFAULT_MENU_ITEMS,
      adminPasscodeHash: parsed.adminPasscodeHash ?? null,
      localSessionSecret: parsed.localSessionSecret ?? null,
    };
  } catch (error) {
    console.error('Failed to read local store:', error);
    return {
      spaces: DEFAULT_SPACES,
      menuItems: DEFAULT_MENU_ITEMS,
      adminPasscodeHash: null,
      localSessionSecret: null,
    };
  }
}

function writeLocalStore(state: LocalStoreState): void {
  if (!fs.existsSync(LOCAL_DATA_DIR)) {
    fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

export function getOrCreateLocalSessionSecret(): string {
  const state = readLocalStore();
  if (state.localSessionSecret && state.localSessionSecret.length >= 32) {
    return state.localSessionSecret;
  }
  const secret = crypto.randomBytes(32).toString('hex');
  state.localSessionSecret = secret;
  try {
    writeLocalStore(state);
  } catch {
    // Use generated secret in memory if filesystem is unavailable
  }
  return secret;
}

/* ---------------- ADMIN CONFIG ---------------- */

export async function getAdminPasscodeHash(): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('admin_config')
        .select('passcode_hash')
        .eq('id', 'primary')
        .maybeSingle();
      if (!error) {
        return data?.passcode_hash ?? null;
      }
      if (!isRecoverableSupabaseError(error)) {
        throw new Error('Failed to check admin configuration.', { cause: error });
      }
      noteSupabaseFallback('admin_config', error);
    } catch (err) {
      if (!isRecoverableSupabaseError(err)) throw err;
      noteSupabaseFallback('admin_config', err);
    }
  }
  return readLocalStore().adminPasscodeHash;
}

export async function saveAdminPasscodeHash(hash: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase
        .from('admin_config')
        .upsert({ id: 'primary', passcode_hash: hash, updated_at: new Date().toISOString() });
      if (!error) return;
      if (!isRecoverableSupabaseError(error)) {
        throw new Error('Failed to save admin passcode.', { cause: error });
      }
      noteSupabaseFallback('saveAdminPasscodeHash', error);
    } catch (err) {
      if (!isRecoverableSupabaseError(err)) throw err;
      noteSupabaseFallback('saveAdminPasscodeHash', err);
    }
  }
  const state = readLocalStore();
  state.adminPasscodeHash = hash;
  writeLocalStore(state);
}

/* ---------------- SPACES SHOWCASE ---------------- */

export async function listSpaces(): Promise<SpaceShowcaseRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('spaces_showcase')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (error) {
        if (!isRecoverableSupabaseError(error)) {
          throw new Error('Failed to load spaces showcase.', { cause: error });
        }
        noteSupabaseFallback('spaces_showcase', error);
      } else {
        if (!data || data.length === 0) {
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
    } catch (err) {
      if (!isRecoverableSupabaseError(err)) throw err;
      noteSupabaseFallback('spaces_showcase', err);
    }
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
    try {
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
      if (!error) return record;
      if (!isRecoverableSupabaseError(error)) {
        throw new Error('Failed to save space showcase item.', { cause: error });
      }
      noteSupabaseFallback('upsertSpace', error);
    } catch (err) {
      if (!isRecoverableSupabaseError(err)) throw err;
      noteSupabaseFallback('upsertSpace', err);
    }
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
    try {
      const { error } = await supabase.from('spaces_showcase').delete().eq('id', id);
      if (!error) return;
      if (!isRecoverableSupabaseError(error)) {
        throw new Error('Failed to delete space card.', { cause: error });
      }
      noteSupabaseFallback('deleteSpace', error);
    } catch (err) {
      if (!isRecoverableSupabaseError(err)) throw err;
      noteSupabaseFallback('deleteSpace', err);
    }
  }
  const state = readLocalStore();
  state.spaces = state.spaces.filter((s) => s.id !== id);
  writeLocalStore(state);
}

/* ---------------- MENU ITEMS ---------------- */

export async function listMenuItems(): Promise<MenuItemRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        if (!isRecoverableSupabaseError(error)) {
          throw new Error('Failed to load menu items.', { cause: error });
        }
        noteSupabaseFallback('menu_items', error);
      } else {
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
    } catch (err) {
      if (!isRecoverableSupabaseError(err)) throw err;
      noteSupabaseFallback('menu_items', err);
    }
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
    try {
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
      if (!error) return record;
      if (!isRecoverableSupabaseError(error)) {
        throw new Error('Failed to save menu item.', { cause: error });
      }
      noteSupabaseFallback('upsertMenuItem', error);
    } catch (err) {
      if (!isRecoverableSupabaseError(err)) throw err;
      noteSupabaseFallback('upsertMenuItem', err);
    }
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
    try {
      const { error } = await supabase.from('menu_items').delete().eq('id', id);
      if (!error) return;
      if (!isRecoverableSupabaseError(error)) {
        throw new Error('Failed to delete menu item.', { cause: error });
      }
      noteSupabaseFallback('deleteMenuItem', error);
    } catch (err) {
      if (!isRecoverableSupabaseError(err)) throw err;
      noteSupabaseFallback('deleteMenuItem', err);
    }
  }
  const state = readLocalStore();
  state.menuItems = state.menuItems.filter((m) => m.id !== id);
  writeLocalStore(state);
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

  if (IS_VERCEL) {
    if (buffer.length > 2.8 * 1024 * 1024) {
      throw new Error(
        'Ukuran gambar maksimal 2,8 MB saat berjalan di Vercel tanpa Supabase Storage.'
      );
    }
    return `data:${contentType};base64,${buffer.toString('base64')}`;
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
