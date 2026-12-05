import type { MenuItemRecord, OrderLineItem } from './types.ts';

/**
 * Computes CRC16-CCITT (0xFFFF, polynomial 0x1021) required by EMVCo / QRIS Indonesia.
 */
function crc16Ccitt(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(tag: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${tag}${len}${value}`;
}

/**
 * Server-authoritative cart calculation: never trusts client prices or totals.
 */
export function calculateServerOrderLines(
  requestedItems: { itemId: string; qty: number }[],
  catalog: MenuItemRecord[]
): {
  ok: boolean;
  error?: string;
  lines: OrderLineItem[];
  subtotalIdr: number;
  totalIdr: number;
} {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return {
      ok: false,
      error: 'Your Visit Tray is empty.',
      lines: [],
      subtotalIdr: 0,
      totalIdr: 0,
    };
  }

  const catalogMap = new Map<string, MenuItemRecord>();
  for (const item of catalog) {
    catalogMap.set(item.id, item);
  }

  const merged = new Map<string, number>();
  for (const entry of requestedItems.slice(0, 30)) {
    if (!entry || typeof entry.itemId !== 'string') continue;
    const qty = Math.floor(Number(entry.qty));
    if (!Number.isFinite(qty) || qty <= 0) continue;
    const clamped = Math.min(20, (merged.get(entry.itemId) ?? 0) + qty);
    merged.set(entry.itemId, clamped);
  }

  if (merged.size === 0) {
    return {
      ok: false,
      error: 'Please select at least one available menu item.',
      lines: [],
      subtotalIdr: 0,
      totalIdr: 0,
    };
  }

  const lines: OrderLineItem[] = [];
  let subtotalIdr = 0;

  for (const [itemId, qty] of merged.entries()) {
    const product = catalogMap.get(itemId);
    if (!product || product.isAvailable === false) {
      return {
        ok: false,
        error: `Menu item "${itemId}" is currently unavailable.`,
        lines: [],
        subtotalIdr: 0,
        totalIdr: 0,
      };
    }
    const lineTotalIdr = product.priceIdr * qty;
    subtotalIdr += lineTotalIdr;
    lines.push({
      itemId: product.id,
      name: product.name,
      qty,
      unitPriceIdr: product.priceIdr,
      lineTotalIdr,
    });
  }

  return {
    ok: true,
    lines,
    subtotalIdr,
    totalIdr: subtotalIdr,
  };
}

/**
 * Generates an EMVCo/QRIS dynamic payload for the exact order total and reference.
 * If QRIS_BASE_STATIC is set in .env, converts the static merchant QRIS to dynamic
 * by replacing tag 01 (11 -> 12), injecting tag 54 (amount), and updating CRC16.
 */
export function buildDynamicQrisPayload(
  orderRef: string,
  amountIdr: number
): string {
  const staticBase = process.env.QRIS_BASE_STATIC?.trim();
  const amountStr = String(Math.max(0, Math.round(amountIdr)));

  if (staticBase && staticBase.length > 30 && staticBase.includes('5802ID')) {
    const withoutCrc = staticBase.slice(0, -4).replace(/^010211/, '010212');
    const splitIdx = withoutCrc.indexOf('5802ID');
    if (splitIdx > 0) {
      const head = withoutCrc.slice(0, splitIdx);
      const tail = withoutCrc.slice(splitIdx);
      const body = `${head}${tlv('54', amountStr)}${tail}${tlv('62', tlv('05', orderRef))}6304`;
      return `${body}${crc16Ccitt(body)}`;
    }
  }

  // Standard structured Narung Coffee & Eatery EMVCo/QRIS payload
  const merchantInfo = `${tlv('00', 'ID.CO.NARUNG.WWW')}${tlv('01', '936005030000088192')}${tlv('03', 'UMI')}`;
  const additionalInfo = tlv('05', orderRef);
  const rawBody = [
    tlv('00', '01'),
    tlv('01', '12'), // 12 = Dynamic QRIS
    tlv('26', merchantInfo),
    tlv('52', '5814'), // Fast Food / Cafe MCC
    tlv('53', '360'), // IDR currency code
    tlv('54', amountStr),
    tlv('58', 'ID'),
    tlv('59', 'NARUNG COFFEE & EATERY'),
    tlv('60', 'BALI'),
    tlv('61', '80361'),
    tlv('62', additionalInfo),
    '6304',
  ].join('');

  return `${rawBody}${crc16Ccitt(rawBody)}`;
}
