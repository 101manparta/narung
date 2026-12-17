import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getAdminPasscodeHash, saveAdminPasscodeHash } from './store.ts';

// Derive a deterministic signing key across serverless cold starts whenever
// SESSION_SECRET, ADMIN_PASSCODE, or SUPABASE_SERVICE_ROLE_KEY is configured.
const EPHEMERAL_FALLBACK = crypto.randomBytes(32).toString('hex');

function getSessionSigningKey(): string {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) {
    return explicit;
  }
  const seed = [
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '',
    process.env.ADMIN_PASSCODE?.trim() ?? '',
  ]
    .filter(Boolean)
    .join(':');

  if (seed) {
    return crypto
      .createHmac('sha256', 'narung-coffee-session-signing')
      .update(seed)
      .digest('hex');
  }
  return EPHEMERAL_FALLBACK;
}

const SESSION_SIGNING_KEY = getSessionSigningKey();

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasscodeHash(passcode: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function issueAdminToken(): string {
  const payload = JSON.stringify({
    role: 'staff',
    exp: Date.now() + TOKEN_TTL_MS,
  });
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');
  if (!timingSafeStringMatch(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    return parsed.role === 'staff' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function getAdminAuthStatus(): Promise<{
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}> {
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return { configured: true, mode: 'env' };
  }
  const existingHash = await getAdminPasscodeHash();
  if (existingHash) {
    return { configured: true, mode: 'claimed' };
  }
  return { configured: false, mode: 'unclaimed' };
}

export async function claimFirstAdminPasscode(
  passcode: string
): Promise<{ ok: boolean; token?: string; error?: string }> {
  const status = await getAdminAuthStatus();
  if (status.configured) {
    return {
      ok: false,
      error: 'Staff passcode is already configured. Please sign in.',
    };
  }
  if (passcode.trim().length < 6) {
    return {
      ok: false,
      error: 'Passcode must be at least 6 characters.',
    };
  }
  const hashed = hashPasscode(passcode.trim());
  await saveAdminPasscodeHash(hashed);
  return { ok: true, token: issueAdminToken() };
}

export async function loginAdmin(
  passcode: string
): Promise<{ ok: boolean; token?: string; error?: string }> {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    if (timingSafeStringMatch(passcode.trim(), envPasscode)) {
      return { ok: true, token: issueAdminToken() };
    }
    return { ok: false, error: 'Incorrect staff passcode.' };
  }

  const storedHash = await getAdminPasscodeHash();
  if (!storedHash) {
    return {
      ok: false,
      error: 'No staff passcode set yet. Create one first.',
    };
  }
  if (verifyPasscodeHash(passcode.trim(), storedHash)) {
    return { ok: true, token: issueAdminToken() };
  }
  return { ok: false, error: 'Incorrect staff passcode.' };
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired staff session.' });
    return;
  }
  next();
}
