import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import path from 'node:path';
import {
  claimFirstAdminPasscode,
  getAdminAuthStatus,
  loginAdmin,
  requireAdmin,
} from './auth.ts';
import {
  deleteMenuItem,
  deleteSpace,
  getSupabaseFallbackWarning,
  listMenuItems,
  listSpaces,
  uploadMediaImage,
  upsertMenuItem,
  upsertSpace,
} from './store.ts';
import { isSupabaseConfigured } from './supabaseClient.ts';
import type { MenuCategory, MenuItemRecord } from './types.ts';

const VALID_CATEGORIES: MenuCategory[] = ['Coffee', 'Non-Coffee', 'Pastry', 'Eatery'];
const VALID_SERVINGS: MenuItemRecord['serving'][] = [
  'Hot / Iced',
  'Iced',
  'Hot',
  'Freshly Baked',
  'Made to Order',
];

function isSafeImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// Cap at 4 MB so uploads stay safely below Vercel Serverless 4.5 MB payload limit
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 4 * 1024 * 1024,
  },
});

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4.2mb' }));

  if (!process.env.VERCEL) {
    app.use(
      '/uploads',
      express.static(path.resolve(process.cwd(), 'public', 'uploads'))
    );
  }

  /* ---------------- HEALTH CHECK ---------------- */

  app.get('/api/health', (_req, res) => {
    const fallbackReason = getSupabaseFallbackWarning();
    res.json({
      ok: true,
      storage: isSupabaseConfigured()
        ? fallbackReason
          ? 'supabase-fallback-local'
          : 'supabase'
        : 'local-fallback',
      runtime: process.env.VERCEL ? 'vercel-serverless' : 'node',
      ...(fallbackReason ? { note: fallbackReason } : {}),
    });
  });

  /* ---------------- PUBLIC CATALOG ---------------- */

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

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Consistent JSON error handling for Multer upload limits
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({ error: 'Ukuran gambar maksimal 4 MB.' });
        return;
      }
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  });

  return app;
}
