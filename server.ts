import dotenv from 'dotenv';
dotenv.config();

import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  claimFirstAdminPasscode,
  getAdminAuthStatus,
  loginAdmin,
  requireAdmin,
} from './server/auth.ts';
import {
  buildDynamicQrisPayload,
  calculateServerOrderLines,
} from './server/orderEngine.ts';
import {
  computeDayAvailability,
  DEFAULT_DURATION_MINUTES,
  evaluateReservationRequest,
  getBaliNow,
  ZONE_CONFIG,
} from './server/reservationEngine.ts';
import {
  confirmCustomerQris,
  createOrder,
  createReservation,
  deleteMenuItem,
  deleteSpace,
  getOrderByRef,
  listMenuItems,
  listOrders,
  listReservations,
  listSpaces,
  updateOrderStatus,
  updateReservationStatus,
  uploadMediaImage,
  upsertMenuItem,
  upsertSpace,
} from './server/store.ts';
import type {
  FulfillmentType,
  MenuCategory,
  MenuItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PreOrderItem,
  ReservationStatus,
  SeatingZoneId,
} from './server/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_CATEGORIES: MenuCategory[] = ['Coffee', 'Non-Coffee', 'Pastry', 'Eatery'];
const VALID_SERVINGS: MenuItemRecord['serving'][] = [
  'Hot / Iced',
  'Iced',
  'Hot',
  'Freshly Baked',
  'Made to Order',
];
const VALID_ZONES: SeatingZoneId[] = [
  'outdoor-lawn',
  'umbrella-terrace',
  'indoor-bar',
];
const VALID_STATUSES: ReservationStatus[] = [
  'confirmed',
  'seated',
  'completed',
  'cancelled',
];
const VALID_FULFILLMENT: FulfillmentType[] = ['dine-in', 'pickup'];
const VALID_PAYMENT_METHODS: PaymentMethod[] = ['qris', 'cashier'];
const VALID_ORDER_STATUSES: OrderStatus[] = [
  'awaiting_payment',
  'pending_verification',
  'pay_at_cashier',
  'preparing',
  'ready',
  'completed',
  'cancelled',
];

function toPublicOrderSummary(order: OrderRecord) {
  return {
    orderRef: order.orderRef,
    customerName: order.customerName,
    fulfillmentType: order.fulfillmentType,
    tableOrZone: order.tableOrZone,
    paymentMethod: order.paymentMethod,
    items: order.items,
    subtotalIdr: order.subtotalIdr,
    totalIdr: order.totalIdr,
    qrisPayload: order.qrisPayload,
    status: order.status,
    notes: order.notes,
    createdAt: order.createdAt,
  };
}

function isSafeImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
});

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Serve locally uploaded media files when Supabase Storage isn't configured yet
  app.use(
    '/uploads',
    express.static(path.resolve(__dirname, 'public', 'uploads'))
  );

  /* ---------------- PUBLIC CATALOG & AVAILABILITY ---------------- */

  app.get('/api/spaces', async (_req, res) => {
    try {
      const spaces = await listSpaces();
      res.json({ items: spaces });
    } catch (error) {
      console.error('GET /api/spaces failed:', error);
      res.status(500).json({ error: 'Unable to load spaces showcase.' });
    }
  });

  app.get('/api/menu', async (_req, res) => {
    try {
      const items = await listMenuItems();
      res.json({ items });
    } catch (error) {
      console.error('GET /api/menu failed:', error);
      res.status(500).json({ error: 'Unable to load menu items.' });
    }
  });

  app.get('/api/reservations/availability', async (req, res) => {
    try {
      const dateParam =
        typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
          ? req.query.date
          : getBaliNow().date;

      const guestsRaw = Number(req.query.guests ?? 2);
      const guestsCount = Number.isFinite(guestsRaw)
        ? Math.min(12, Math.max(1, Math.round(guestsRaw)))
        : 2;

      const existing = await listReservations(dateParam);
      const slots = computeDayAvailability(existing, dateParam, guestsCount);

      res.json({
        date: dateParam,
        guestsCount,
        zones: ZONE_CONFIG,
        slots,
      });
    } catch (error) {
      console.error('GET /api/reservations/availability failed:', error);
      res.status(500).json({ error: 'Unable to check table availability.' });
    }
  });

  app.post('/api/reservations', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : '';
      const guestPhone = typeof body.guestPhone === 'string' ? body.guestPhone.trim() : '';
      const date = typeof body.date === 'string' ? body.date.trim() : '';
      const time = typeof body.time === 'string' ? body.time.trim() : '';
      const seatingZone = body.seatingZone as SeatingZoneId;
      const guestsCount = Number(body.guestsCount);
      const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) : '';

      if (guestName.length < 2 || guestName.length > 80) {
        res.status(400).json({ error: 'Please enter a valid full name (2–80 characters).' });
        return;
      }
      if (!/^[+\d\s()-]{8,24}$/.test(guestPhone)) {
        res.status(400).json({ error: 'Please enter a valid WhatsApp or phone number.' });
        return;
      }
      if (!VALID_ZONES.includes(seatingZone)) {
        res.status(400).json({ error: 'Invalid seating zone selected.' });
        return;
      }
      if (!Number.isInteger(guestsCount) || guestsCount < 1 || guestsCount > 12) {
        res.status(400).json({ error: 'Guest count must be between 1 and 12.' });
        return;
      }

      const preOrderItems: PreOrderItem[] = [];
      if (Array.isArray(body.preOrderItems)) {
        for (const raw of body.preOrderItems.slice(0, 30)) {
          if (
            raw &&
            typeof raw === 'object' &&
            typeof (raw as PreOrderItem).itemId === 'string' &&
            typeof (raw as PreOrderItem).name === 'string' &&
            Number.isInteger((raw as PreOrderItem).qty) &&
            (raw as PreOrderItem).qty > 0 &&
            Number.isFinite((raw as PreOrderItem).priceIdr)
          ) {
            preOrderItems.push({
              itemId: (raw as PreOrderItem).itemId.slice(0, 60),
              name: (raw as PreOrderItem).name.slice(0, 100),
              qty: Math.min(20, (raw as PreOrderItem).qty),
              priceIdr: Math.max(0, Math.round((raw as PreOrderItem).priceIdr)),
            });
          }
        }
      }

      const dayReservations = await listReservations(date);
      const verdict = evaluateReservationRequest(dayReservations, {
        date,
        time,
        guestsCount,
        seatingZone,
      });

      if (!verdict.ok) {
        res.status(verdict.statusCode ?? 409).json({
          error: verdict.error,
          alternatives: verdict.alternatives,
        });
        return;
      }

      const created = await createReservation({
        guestName,
        guestPhone,
        date,
        time,
        durationMinutes: DEFAULT_DURATION_MINUTES,
        guestsCount,
        seatingZone,
        notes,
        preOrderItems,
        status: 'confirmed',
      });

      res.status(201).json({ reservation: created });
    } catch (error) {
      console.error('POST /api/reservations failed:', error);
      res.status(500).json({ error: 'Failed to create reservation.' });
    }
  });

  /* ---------------- PUBLIC DIRECT ORDERS & QRIS ---------------- */

  app.post('/api/orders', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const customerName =
        typeof body.customerName === 'string' ? body.customerName.trim() : '';
      const customerPhone =
        typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
      const fulfillmentType = body.fulfillmentType as FulfillmentType;
      const tableOrZone =
        typeof body.tableOrZone === 'string'
          ? body.tableOrZone.trim().slice(0, 60)
          : '';
      const paymentMethod = body.paymentMethod as PaymentMethod;
      const notes =
        typeof body.notes === 'string' ? body.notes.trim().slice(0, 300) : '';

      if (customerName.length < 2 || customerName.length > 80) {
        res
          .status(400)
          .json({ error: 'Masukkan nama lengkap (2–80 karakter).' });
        return;
      }
      if (!/^[+\d\s()-]{8,24}$/.test(customerPhone)) {
        res
          .status(400)
          .json({ error: 'Masukkan nomor WhatsApp atau telepon yang valid.' });
        return;
      }
      if (!VALID_FULFILLMENT.includes(fulfillmentType)) {
        res.status(400).json({ error: 'Pilih tipe pengambilan (Dine-In atau Self-Pickup).' });
        return;
      }
      if (fulfillmentType === 'dine-in' && !tableOrZone) {
        res.status(400).json({ error: 'Masukkan nomor meja atau zona duduk untuk Dine-In.' });
        return;
      }
      if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
        res.status(400).json({ error: 'Pilih metode pembayaran (QRIS atau Bayar di Kasir).' });
        return;
      }

      const rawItems = Array.isArray(body.items) ? body.items : [];
      const requestedItems = rawItems
        .filter((entry): entry is { itemId: string; qty: number } =>
          Boolean(entry && typeof entry === 'object' && typeof (entry as { itemId?: unknown }).itemId === 'string')
        )
        .map((entry) => ({
          itemId: entry.itemId,
          qty: Number(entry.qty),
        }));

      const catalog = await listMenuItems();
      const calc = calculateServerOrderLines(requestedItems, catalog);
      if (!calc.ok) {
        res.status(400).json({ error: calc.error || 'Keranjang pesanan tidak valid.' });
        return;
      }

      const orderRef = `ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const qrisPayload =
        paymentMethod === 'qris'
          ? buildDynamicQrisPayload(orderRef, calc.totalIdr)
          : null;
      const initialStatus: OrderStatus =
        paymentMethod === 'qris' ? 'awaiting_payment' : 'pay_at_cashier';

      const created = await createOrder({
        orderRef,
        customerName,
        customerPhone,
        fulfillmentType,
        tableOrZone: fulfillmentType === 'pickup' ? 'Pickup Bar' : tableOrZone,
        paymentMethod,
        items: calc.lines,
        subtotalIdr: calc.subtotalIdr,
        totalIdr: calc.totalIdr,
        qrisPayload,
        status: initialStatus,
        notes,
      });

      res.status(201).json({ order: toPublicOrderSummary(created) });
    } catch (error) {
      console.error('POST /api/orders failed:', error);
      res.status(500).json({ error: 'Gagal membuat pesanan.' });
    }
  });

  app.get('/api/orders/:orderRef', async (req, res) => {
    try {
      const orderRef = String(req.params.orderRef || '').trim();
      if (!/^ORD-[A-Z0-9]{4,12}$/i.test(orderRef)) {
        res.status(400).json({ error: 'Format kode pesanan tidak valid.' });
        return;
      }
      const order = await getOrderByRef(orderRef);
      if (!order) {
        res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
        return;
      }
      res.json({ order: toPublicOrderSummary(order) });
    } catch (error) {
      console.error('GET /api/orders/:orderRef failed:', error);
      res.status(500).json({ error: 'Gagal memuat status pesanan.' });
    }
  });

  app.post('/api/orders/:orderRef/confirm-qris', async (req, res) => {
    try {
      const orderRef = String(req.params.orderRef || '').trim();
      if (!/^ORD-[A-Z0-9]{4,12}$/i.test(orderRef)) {
        res.status(400).json({ error: 'Format kode pesanan tidak valid.' });
        return;
      }
      const updated = await confirmCustomerQris(orderRef);
      if (!updated) {
        res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
        return;
      }
      res.json({ order: toPublicOrderSummary(updated) });
    } catch (error) {
      console.error('POST /api/orders/:orderRef/confirm-qris failed:', error);
      res.status(500).json({ error: 'Gagal mengirim konfirmasi pembayaran QRIS.' });
    }
  });

  /* ---------------- ADMIN AUTH ROUTES ---------------- */

  app.get('/api/admin/auth-status', async (_req, res) => {
    try {
      const status = await getAdminAuthStatus();
      res.json(status);
    } catch (error) {
      console.error('GET /api/admin/auth-status failed:', error);
      res.status(500).json({ error: 'Unable to read auth configuration.' });
    }
  });

  app.post('/api/admin/claim', async (req, res) => {
    try {
      const passcode =
        typeof req.body?.passcode === 'string' ? req.body.passcode : '';
      const result = await claimFirstAdminPasscode(passcode);
      if (!result.ok) {
        res.status(400).json({ error: result.error });
        return;
      }
      res.status(201).json({ token: result.token });
    } catch (error) {
      console.error('POST /api/admin/claim failed:', error);
      res.status(500).json({ error: 'Failed to initialize staff passcode.' });
    }
  });

  app.post('/api/admin/login', async (req, res) => {
    try {
      const passcode =
        typeof req.body?.passcode === 'string' ? req.body.passcode : '';
      const result = await loginAdmin(passcode);
      if (!result.ok) {
        res.status(401).json({ error: result.error });
        return;
      }
      res.json({ token: result.token });
    } catch (error) {
      console.error('POST /api/admin/login failed:', error);
      res.status(500).json({ error: 'Login failed.' });
    }
  });

  /* ---------------- PROTECTED ADMIN ROUTES ---------------- */

  app.post(
    '/api/upload',
    requireAdmin,
    upload.single('image'),
    async (req, res) => {
      try {
        if (!req.file) {
          res.status(400).json({ error: 'Please select an image file to upload.' });
          return;
        }
        const imageUrl = await uploadMediaImage(
          req.file.buffer,
          req.file.mimetype
        );
        res.status(201).json({ imageUrl });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Image upload failed.';
        res.status(400).json({ error: message });
      }
    }
  );

  app.post('/api/spaces', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const category = body.category as MenuCategory;
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim() : '';
      const description =
        typeof body.description === 'string' ? body.description.trim() : '';
      const image = typeof body.image === 'string' ? body.image.trim() : '';
      const imageAlt =
        typeof body.imageAlt === 'string' ? body.imageAlt.trim() : title;
      const highlight =
        typeof body.highlight === 'string' ? body.highlight.trim() : '';
      const sortOrder = Number(body.sortOrder ?? 10);

      if (!VALID_CATEGORIES.includes(category)) {
        res.status(400).json({ error: 'Invalid category.' });
        return;
      }
      if (!title || !subtitle || !description || !highlight) {
        res.status(400).json({ error: 'All space card text fields are required.' });
        return;
      }
      if (!isSafeImageUrl(image)) {
        res.status(400).json({ error: 'A valid image URL or uploaded image is required.' });
        return;
      }

      const saved = await upsertSpace({
        category,
        title,
        subtitle,
        description,
        image,
        imageAlt,
        highlight,
        sortOrder: Number.isFinite(sortOrder) ? sortOrder : 10,
      });
      res.status(201).json({ item: saved });
    } catch (error) {
      console.error('POST /api/spaces failed:', error);
      res.status(500).json({ error: 'Failed to create space card.' });
    }
  });

  app.put('/api/spaces/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const body = req.body as Record<string, unknown>;
      const category = body.category as MenuCategory;
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim() : '';
      const description =
        typeof body.description === 'string' ? body.description.trim() : '';
      const image = typeof body.image === 'string' ? body.image.trim() : '';
      const imageAlt =
        typeof body.imageAlt === 'string' ? body.imageAlt.trim() : title;
      const highlight =
        typeof body.highlight === 'string' ? body.highlight.trim() : '';
      const sortOrder = Number(body.sortOrder ?? 10);

      if (!id) {
        res.status(400).json({ error: 'Missing space card ID.' });
        return;
      }
      if (!VALID_CATEGORIES.includes(category)) {
        res.status(400).json({ error: 'Invalid category.' });
        return;
      }
      if (!title || !subtitle || !description || !highlight) {
        res.status(400).json({ error: 'All space card text fields are required.' });
        return;
      }
      if (!isSafeImageUrl(image)) {
        res.status(400).json({ error: 'A valid image URL or uploaded image is required.' });
        return;
      }

      const updated = await upsertSpace({
        id,
        category,
        title,
        subtitle,
        description,
        image,
        imageAlt,
        highlight,
        sortOrder: Number.isFinite(sortOrder) ? sortOrder : 10,
      });
      res.json({ item: updated });
    } catch (error) {
      console.error('PUT /api/spaces/:id failed:', error);
      res.status(500).json({ error: 'Failed to update space card.' });
    }
  });

  app.delete('/api/spaces/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!id) {
        res.status(400).json({ error: 'Missing space card ID.' });
        return;
      }
      await deleteSpace(id);
      res.json({ ok: true });
    } catch (error) {
      console.error('DELETE /api/spaces/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete space card.' });
    }
  });

  app.post('/api/menu', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const category = body.category as MenuCategory;
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
      const serving = body.serving as MenuItemRecord['serving'];
      const priceIdr = Number(body.priceIdr);
      const signature = Boolean(body.signature);
      const origin = typeof body.origin === 'string' ? body.origin.trim() : undefined;
      const flavorProfile =
        typeof body.flavorProfile === 'string' ? body.flavorProfile.trim() : undefined;
      const imageUrl =
        typeof body.imageUrl === 'string' && body.imageUrl.trim()
          ? body.imageUrl.trim()
          : undefined;
      const isAvailable = body.isAvailable !== false;

      if (!VALID_CATEGORIES.includes(category)) {
        res.status(400).json({ error: 'Invalid menu category.' });
        return;
      }
      if (!name || !notes) {
        res.status(400).json({ error: 'Menu name and description are required.' });
        return;
      }
      if (!VALID_SERVINGS.includes(serving)) {
        res.status(400).json({ error: 'Invalid serving style.' });
        return;
      }
      if (!Number.isFinite(priceIdr) || priceIdr < 0) {
        res.status(400).json({ error: 'Price must be a valid positive number.' });
        return;
      }
      if (imageUrl && !isSafeImageUrl(imageUrl)) {
        res.status(400).json({ error: 'Invalid image URL.' });
        return;
      }

      const saved = await upsertMenuItem({
        name,
        category,
        priceIdr: Math.round(priceIdr),
        notes,
        serving,
        signature,
        origin,
        flavorProfile,
        imageUrl,
        isAvailable,
      });
      res.status(201).json({ item: saved });
    } catch (error) {
      console.error('POST /api/menu failed:', error);
      res.status(500).json({ error: 'Failed to create menu item.' });
    }
  });

  app.put('/api/menu/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const body = req.body as Record<string, unknown>;
      const category = body.category as MenuCategory;
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
      const serving = body.serving as MenuItemRecord['serving'];
      const priceIdr = Number(body.priceIdr);
      const signature = Boolean(body.signature);
      const origin = typeof body.origin === 'string' ? body.origin.trim() : undefined;
      const flavorProfile =
        typeof body.flavorProfile === 'string' ? body.flavorProfile.trim() : undefined;
      const imageUrl =
        typeof body.imageUrl === 'string' && body.imageUrl.trim()
          ? body.imageUrl.trim()
          : undefined;
      const isAvailable = body.isAvailable !== false;

      if (!id) {
        res.status(400).json({ error: 'Missing menu item ID.' });
        return;
      }
      if (!VALID_CATEGORIES.includes(category)) {
        res.status(400).json({ error: 'Invalid menu category.' });
        return;
      }
      if (!name || !notes) {
        res.status(400).json({ error: 'Menu name and description are required.' });
        return;
      }
      if (!VALID_SERVINGS.includes(serving)) {
        res.status(400).json({ error: 'Invalid serving style.' });
        return;
      }
      if (!Number.isFinite(priceIdr) || priceIdr < 0) {
        res.status(400).json({ error: 'Price must be a valid positive number.' });
        return;
      }
      if (imageUrl && !isSafeImageUrl(imageUrl)) {
        res.status(400).json({ error: 'Invalid image URL.' });
        return;
      }

      const updated = await upsertMenuItem({
        id,
        name,
        category,
        priceIdr: Math.round(priceIdr),
        notes,
        serving,
        signature,
        origin,
        flavorProfile,
        imageUrl,
        isAvailable,
      });
      res.json({ item: updated });
    } catch (error) {
      console.error('PUT /api/menu/:id failed:', error);
      res.status(500).json({ error: 'Failed to update menu item.' });
    }
  });

  app.delete('/api/menu/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!id) {
        res.status(400).json({ error: 'Missing menu item ID.' });
        return;
      }
      await deleteMenuItem(id);
      res.json({ ok: true });
    } catch (error) {
      console.error('DELETE /api/menu/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete menu item.' });
    }
  });

  app.get('/api/reservations', requireAdmin, async (req, res) => {
    try {
      const date =
        typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
          ? req.query.date
          : undefined;
      const items = await listReservations(date);
      res.json({ items });
    } catch (error) {
      console.error('GET /api/reservations failed:', error);
      res.status(500).json({ error: 'Failed to load reservations.' });
    }
  });

  app.patch('/api/reservations/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const status = req.body?.status as ReservationStatus;
      if (!id || !VALID_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Invalid reservation ID or status.' });
        return;
      }
      const updated = await updateReservationStatus(id, status);
      if (!updated) {
        res.status(404).json({ error: 'Reservation not found.' });
        return;
      }
      res.json({ reservation: updated });
    } catch (error) {
      console.error('PATCH /api/reservations/:id failed:', error);
      res.status(500).json({ error: 'Failed to update reservation.' });
    }
  });

  app.get('/api/orders', requireAdmin, async (req, res) => {
    try {
      const rawStatus =
        typeof req.query.status === 'string' ? req.query.status : undefined;
      const statusFilter =
        rawStatus && VALID_ORDER_STATUSES.includes(rawStatus as OrderStatus)
          ? (rawStatus as OrderStatus)
          : undefined;
      const items = await listOrders(statusFilter);
      res.json({ items });
    } catch (error) {
      console.error('GET /api/orders failed:', error);
      res.status(500).json({ error: 'Failed to load orders.' });
    }
  });

  app.patch('/api/orders/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const status = req.body?.status as OrderStatus;
      if (!id || !VALID_ORDER_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Invalid order ID or status.' });
        return;
      }
      const updated = await updateOrderStatus(id, status);
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      res.json({ order: updated });
    } catch (error) {
      console.error('PATCH /api/orders/:id failed:', error);
      res.status(500).json({ error: 'Failed to update order status.' });
    }
  });

  /* ---------------- VITE DEV MIDDLEWARE / PRODUCTION DIST ---------------- */

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Narung Coffee & Eatery server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
