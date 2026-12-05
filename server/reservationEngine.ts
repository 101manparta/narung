import type {
  ReservationRecord,
  SeatingZoneId,
  SlotAvailability,
  ZoneAvailability,
} from './types.ts';

export const DEFAULT_DURATION_MINUTES = 90;

export const ZONE_CONFIG: Record<
  SeatingZoneId,
  { label: string; capacity: number }
> = {
  'outdoor-lawn': { label: 'Outdoor Palm Lawn', capacity: 24 },
  'umbrella-terrace': { label: 'Shaded Concrete Terrace', capacity: 16 },
  'indoor-bar': { label: 'Indoor Espresso Bar', capacity: 10 },
};

export const STANDARD_TIME_SLOTS = [
  '08:30',
  '10:00',
  '12:30',
  '15:30',
  '17:30',
  '19:30',
] as const;

export function parseTimeToMinutes(hhmm: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function intervalsOverlap(
  startA: number,
  durA: number,
  startB: number,
  durB: number
): boolean {
  return startA < startB + durB && startB < startA + durA;
}

export function getBaliNow(): { date: string; minutes: number } {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(new Date());
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);
  return {
    date: `${map.year}-${map.month}-${map.day}`,
    minutes: hour * 60 + minute,
  };
}

export function computeZoneUsage(
  reservations: ReservationRecord[],
  date: string,
  timeMinutes: number,
  durationMinutes: number,
  zoneId: SeatingZoneId
): ZoneAvailability {
  const config = ZONE_CONFIG[zoneId];
  let usedSeats = 0;

  for (const res of reservations) {
    if (res.date !== date || res.seatingZone !== zoneId) continue;
    if (res.status !== 'confirmed' && res.status !== 'seated') continue;

    const existingStart = parseTimeToMinutes(res.time);
    if (existingStart === null) continue;

    if (
      intervalsOverlap(
        timeMinutes,
        durationMinutes,
        existingStart,
        res.durationMinutes || DEFAULT_DURATION_MINUTES
      )
    ) {
      usedSeats += res.guestsCount;
    }
  }

  const remainingSeats = Math.max(0, config.capacity - usedSeats);
  return {
    zoneId,
    label: config.label,
    capacity: config.capacity,
    usedSeats,
    remainingSeats,
    available: remainingSeats > 0,
  };
}

export function computeDayAvailability(
  reservations: ReservationRecord[],
  date: string,
  requestedGuests = 2
): SlotAvailability[] {
  const now = getBaliNow();
  const isToday = date === now.date;
  const isPastDay = date < now.date;

  return STANDARD_TIME_SLOTS.map((slot) => {
    const startMin = parseTimeToMinutes(slot)!;
    const slotPassed = isPastDay || (isToday && startMin <= now.minutes + 15);

    const zones = {} as Record<SeatingZoneId, ZoneAvailability>;
    for (const zoneId of Object.keys(ZONE_CONFIG) as SeatingZoneId[]) {
      const usage = computeZoneUsage(
        reservations,
        date,
        startMin,
        DEFAULT_DURATION_MINUTES,
        zoneId
      );
      zones[zoneId] = {
        ...usage,
        available: !slotPassed && usage.remainingSeats >= requestedGuests,
      };
    }

    return { time: slot, zones };
  });
}

export interface BookingValidationResult {
  ok: boolean;
  statusCode?: number;
  error?: string;
  alternatives?: {
    sameTimeZones: SeatingZoneId[];
    sameZoneTimes: string[];
  };
}

export function evaluateReservationRequest(
  reservations: ReservationRecord[],
  input: {
    date: string;
    time: string;
    guestsCount: number;
    seatingZone: SeatingZoneId;
  }
): BookingValidationResult {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    return { ok: false, statusCode: 400, error: 'Invalid reservation date format.' };
  }

  const startMin = parseTimeToMinutes(input.time);
  if (startMin === null) {
    return { ok: false, statusCode: 400, error: 'Invalid reservation time format.' };
  }

  // Opening hours: 08:00 - 22:00 WITA (last 90-min reservation starts at 20:30)
  if (startMin < 8 * 60 || startMin > 20 * 60 + 30) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Reservations are available between 08:00 and 20:30 WITA.',
    };
  }

  const now = getBaliNow();
  if (input.date < now.date || (input.date === now.date && startMin <= now.minutes)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Please choose an upcoming date and time slot.',
    };
  }

  if (input.guestsCount < 1 || input.guestsCount > 12) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Online bookings support 1 to 12 guests per reservation.',
    };
  }

  const targetZone = computeZoneUsage(
    reservations,
    input.date,
    startMin,
    DEFAULT_DURATION_MINUTES,
    input.seatingZone
  );

  if (targetZone.remainingSeats < input.guestsCount) {
    const sameTimeZones: SeatingZoneId[] = [];
    for (const zoneId of Object.keys(ZONE_CONFIG) as SeatingZoneId[]) {
      if (zoneId === input.seatingZone) continue;
      const alt = computeZoneUsage(
        reservations,
        input.date,
        startMin,
        DEFAULT_DURATION_MINUTES,
        zoneId
      );
      if (alt.remainingSeats >= input.guestsCount) {
        sameTimeZones.push(zoneId);
      }
    }

    const sameZoneTimes: string[] = [];
    for (const slot of STANDARD_TIME_SLOTS) {
      const slotMin = parseTimeToMinutes(slot)!;
      if (input.date === now.date && slotMin <= now.minutes + 15) continue;
      const alt = computeZoneUsage(
        reservations,
        input.date,
        slotMin,
        DEFAULT_DURATION_MINUTES,
        input.seatingZone
      );
      if (alt.remainingSeats >= input.guestsCount) {
        sameZoneTimes.push(slot);
      }
    }

    return {
      ok: false,
      statusCode: 409,
      error: `${targetZone.label} only has ${targetZone.remainingSeats} seats remaining for ${input.time} WITA.`,
      alternatives: {
        sameTimeZones,
        sameZoneTimes,
      },
    };
  }

  return { ok: true };
}
