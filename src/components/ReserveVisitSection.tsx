import React, { useState, useEffect, useCallback } from 'react';
import { ArrowRight, Check, Copy, MapPin, Clock, Coffee } from 'lucide-react';
import {
  MenuItem,
  SEATING_ZONES,
  VENUE_INFO,
} from '../data/narungData';

interface ZoneAvailability {
  zoneId: string;
  label: string;
  capacity: number;
  usedSeats: number;
  remainingSeats: number;
  available: boolean;
}

interface SlotAvailability {
  time: string;
  zones: Record<string, ZoneAvailability>;
}

interface ReserveVisitSectionProps {
  menuItems: MenuItem[];
  tray: Record<string, number>;
  trayAttachCount: number;
}

function getTodayBaliDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export const ReserveVisitSection: React.FC<ReserveVisitSectionProps> = ({
  menuItems,
  tray,
  trayAttachCount,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(getTodayBaliDate);
  const [time, setTime] = useState('15:30');
  const [guests, setGuests] = useState('2');
  const [seating, setSeating] = useState<string>(SEATING_ZONES[0].id);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [alternatives, setAlternatives] = useState<{
    sameTimeZones: string[];
    sameZoneTimes: string[];
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingRef: string;
    guestName: string;
    guestsCount: number;
    seatingZone: string;
    date: string;
    time: string;
    notes: string;
  } | null>(null);
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [copied, setCopied] = useState(false);
  const [signErr, setSignErr] = useState(false);

  const guestsNumeric = guests === '8+' ? 8 : Number(guests) || 2;

  const fetchAvailability = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/reservations/availability?date=${encodeURIComponent(
          date
        )}&guests=${guestsNumeric}`
      );
      if (!res.ok) return;
      const data = (await res.json()) as { slots?: SlotAvailability[] };
      if (Array.isArray(data.slots)) {
        setSlots(data.slots);
        // Auto-pick first upcoming slot on initial today load if current time passed
        const currentSlot = data.slots.find((s) => s.time === time);
        const currentZoneAvail = currentSlot?.zones?.[seating]?.available;
        if (!currentZoneAvail) {
          const firstOpen = data.slots.find((s) =>
            Object.values(s.zones).some((z) => z.available)
          );
          if (firstOpen) {
            setTime(firstOpen.time);
          }
        }
      }
    } catch {
      // Keep default options if availability network call fails
    }
  }, [date, guestsNumeric]);

  useEffect(() => {
    void fetchAvailability();
  }, [fetchAvailability]);

  useEffect(() => {
    if (trayAttachCount === 0) return;
    const summary = Object.entries(tray)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = menuItems.find((m) => m.id === id);
        return item ? `${qty}x ${item.name}` : null;
      })
      .filter(Boolean)
      .join(', ');

    if (summary) {
      setNotes(`Pre-order tray: ${summary}`);
    }
  }, [trayAttachCount, tray, menuItems]);

  const activeSlot = slots.find((s) => s.time === time);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(VENUE_INFO.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAlternatives(null);

    if (name.trim().length < 2) {
      setError('Please enter your name for the table booking.');
      return;
    }
    if (!/^[+\d\s()-]{8,}$/.test(phone.trim())) {
      setError('Please enter a valid WhatsApp or phone number.');
      return;
    }

    const preOrderItems = Object.entries(tray)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = menuItems.find((m) => m.id === id);
        return item
          ? {
              itemId: item.id,
              name: item.name,
              qty,
              priceIdr: item.priceIdr,
            }
          : null;
      })
      .filter(Boolean);

    setSubmitting(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: name.trim(),
          guestPhone: phone.trim(),
          date,
          time,
          guestsCount: guestsNumeric,
          seatingZone: seating,
          notes: notes.trim(),
          preOrderItems,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        alternatives?: { sameTimeZones: string[]; sameZoneTimes: string[] };
        reservation?: {
          bookingRef: string;
          guestName: string;
          guestsCount: number;
          seatingZone: string;
          date: string;
          time: string;
          notes: string;
        };
      };

      if (!res.ok || !data.reservation) {
        setError(data.error || 'Could not complete reservation.');
        if (data.alternatives) {
          setAlternatives(data.alternatives);
        }
        return;
      }

      setConfirmedBooking(data.reservation);
      void fetchAvailability();
    } catch {
      setError('Network error submitting reservation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getZoneLabel = (zoneId: string) =>
    SEATING_ZONES.find((z) => z.id === zoneId)?.label ?? zoneId;

  return (
    <section id="visit" className="bg-[#F8FAFC] py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Section Index Header */}
        <div className="border-t border-slate-200 pt-5 mb-10 flex items-center gap-3">
          <span className="w-7 h-7 rounded-full border border-slate-400 text-xs font-medium text-[#12151C] inline-flex items-center justify-center shrink-0">
            C
          </span>
          <span className="text-xs font-medium text-slate-500 tracking-wide">
            Visit &amp; Table Reservation
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Iconic Yuk Ngopi Street Sign + Practical Visit Info */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="bg-[#0038A8] overflow-hidden aspect-[4/3] relative">
              {!signErr ? (
                <img
                  src="/assets/aistudio/image_23561912.png"
                  alt="Narung Coffee blue street sign reading Yuk Ngopi Take a Coffee Break"
                  referrerPolicy="no-referrer"
                  onError={() => setSignErr(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white p-8">
                  <Coffee className="w-10 h-10 text-[#AEEE3A] mb-2" />
                  <p className="font-display text-3xl uppercase">Yuk Ngopi</p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" />
              <p className="absolute bottom-4 left-5 text-xs font-medium text-white/95">
                Look for our cobalt blue corner sign along the rice fields.
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-6 space-y-5">
              <div>
                <h2 className="font-display font-bold uppercase text-3xl text-[#12151C] leading-none">
                  Find Your Table
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Each reservation secures a 90-minute table window in your
                  preferred zone, checked live against seating capacity.
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-200 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-2.5 text-slate-700">
                    <MapPin className="w-4 h-4 text-[#0038A8] mt-0.5 shrink-0" />
                    <span>{VENUE_INFO.address}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0038A8] hover:text-[#12151C] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2.5 text-slate-700">
                  <Clock className="w-4 h-4 text-[#0038A8] shrink-0" />
                  <span className="tabular-nums">{VENUE_INFO.hours}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Reservation Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            {confirmedBooking ? (
              <div className="my-auto py-8 space-y-5">
                <div className="w-11 h-11 bg-[#AEEE3A] text-[#12151C] inline-flex items-center justify-center">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#0038A8]">
                    Booking Reference · {confirmedBooking.bookingRef}
                  </p>
                  <h3 className="mt-1 font-display text-4xl font-bold uppercase text-[#12151C]">
                    Table Reserved for {confirmedBooking.guestName}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 max-w-md leading-relaxed">
                    We are holding space for{' '}
                    <strong className="font-semibold text-[#12151C]">
                      {confirmedBooking.guestsCount} guests
                    </strong>{' '}
                    in the{' '}
                    <strong className="font-semibold text-[#12151C]">
                      {getZoneLabel(confirmedBooking.seatingZone)}
                    </strong>{' '}
                    on{' '}
                    <span className="font-mono tabular-nums">
                      {confirmedBooking.date}
                    </span>{' '}
                    at{' '}
                    <span className="font-mono tabular-nums">
                      {confirmedBooking.time} WITA
                    </span>
                    .
                  </p>
                  {confirmedBooking.notes && (
                    <p className="mt-3 text-xs text-slate-500 border-t border-slate-200 pt-3">
                      Note: {confirmedBooking.notes}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="inline-flex items-center gap-2 border border-slate-300 px-4 py-2 text-xs font-semibold text-[#12151C] hover:border-[#0038A8] hover:text-[#0038A8] transition-colors cursor-pointer"
                >
                  Make Another Reservation
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div>
                  <h3 className="font-display font-bold uppercase text-3xl sm:text-4xl text-[#12151C] leading-none">
                    Reserve a Table
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Live availability updates automatically based on your date
                    and party size.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="res-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Made Pratama"
                      className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#12151C] placeholder:text-slate-400 focus:border-[#0038A8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      WhatsApp / Phone
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+62 812-3456-7890"
                      className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#12151C] placeholder:text-slate-400 focus:border-[#0038A8] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="res-date"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Date
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      min={getTodayBaliDate()}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#12151C] focus:border-[#0038A8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-time"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Time (WITA)
                    </label>
                    <select
                      id="res-time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#12151C] focus:border-[#0038A8] focus:outline-none"
                    >
                      {(slots.length > 0
                        ? slots.map((s) => s.time)
                        : ['08:30', '10:00', '12:30', '15:30', '17:30', '19:30']
                      ).map((slotTime) => {
                        const slotInfo = slots.find((s) => s.time === slotTime);
                        const zoneAvail = slotInfo?.zones?.[seating];
                        const statusLabel = zoneAvail
                          ? zoneAvail.available
                            ? `${zoneAvail.remainingSeats} seats`
                            : 'Unavailable'
                          : '';
                        return (
                          <option key={slotTime} value={slotTime}>
                            {slotTime}
                            {statusLabel ? ` · ${statusLabel}` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="res-guests"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Guests
                    </label>
                    <select
                      id="res-guests"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#12151C] focus:border-[#0038A8] focus:outline-none"
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="4">4 Guests</option>
                      <option value="6">6 Guests</option>
                      <option value="8+">8 Guests</option>
                    </select>
                  </div>
                </div>

                {/* Seating Zone Selector with Live Remaining Seat Counts */}
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-2">
                    Preferred Seating Zone
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {SEATING_ZONES.map((zone) => {
                      const active = seating === zone.id;
                      const zoneStat = activeSlot?.zones?.[zone.id];
                      const remaining = zoneStat?.remainingSeats;
                      const isAvailable = zoneStat ? zoneStat.available : true;

                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => setSeating(zone.id)}
                          className={`px-3.5 py-2.5 text-left border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0038A8] bg-[#0038A8] text-white'
                              : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                          }`}
                        >
                          <p className="text-xs font-semibold leading-snug">
                            {zone.label}
                          </p>
                          {typeof remaining === 'number' && (
                            <p
                              className={`mt-0.5 font-mono text-[11px] tabular-nums ${
                                active
                                  ? 'text-white/80'
                                  : isAvailable
                                  ? 'text-slate-500'
                                  : 'text-red-600'
                              }`}
                            >
                              {isAvailable
                                ? `${remaining} seats left`
                                : 'Slot full'}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="res-notes"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Order Selection or Special Request (Optional)
                  </label>
                  <textarea
                    id="res-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Oat milk substitution, shaded umbrella table, or pre-ordered items"
                    className="w-full border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#12151C] placeholder:text-slate-400 focus:border-[#0038A8] focus:outline-none"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 space-y-2"
                  >
                    <p className="font-medium">{error}</p>
                    {alternatives &&
                      (alternatives.sameTimeZones.length > 0 ||
                        alternatives.sameZoneTimes.length > 0) && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {alternatives.sameTimeZones.map((altZone) => (
                            <button
                              key={altZone}
                              type="button"
                              onClick={() => {
                                setSeating(altZone);
                                setError('');
                                setAlternatives(null);
                              }}
                              className="px-2.5 py-1 bg-white border border-red-300 text-[#12151C] font-semibold hover:border-[#0038A8] cursor-pointer"
                            >
                              Switch to {getZoneLabel(altZone)}
                            </button>
                          ))}
                          {alternatives.sameZoneTimes.slice(0, 3).map((altTime) => (
                            <button
                              key={altTime}
                              type="button"
                              onClick={() => {
                                setTime(altTime);
                                setError('');
                                setAlternatives(null);
                              }}
                              className="px-2.5 py-1 bg-white border border-red-300 text-[#12151C] font-mono font-semibold hover:border-[#0038A8] cursor-pointer"
                            >
                              Try {altTime}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">
                    90-min table window · Instant confirmation
                  </span>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-3 bg-[#12151C] text-white pl-5 pr-2 py-2 text-xs font-semibold hover:bg-[#0038A8] transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038A8]"
                  >
                    <span>
                      {submitting ? 'Confirming...' : 'Confirm Reservation'}
                    </span>
                    <span className="w-6 h-6 bg-[#AEEE3A] text-[#12151C] inline-flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.25]" />
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
