import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Coffee,
  Copy,
  Instagram,
  MapPin,
  Phone,
  Store,
} from 'lucide-react';
import { SEATING_ZONES, VENUE_INFO } from '../data/narungData';

export const ReserveVisitSection: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [signErr, setSignErr] = useState(false);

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

  return (
    <section id="visit" className="bg-[#F8FAFC] py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Section Index Header */}
        <div className="border-t border-slate-200 pt-5 mb-10 flex items-center gap-3">
          <span className="w-7 h-7 rounded-full border border-slate-400 text-xs font-medium text-[#12151C] inline-flex items-center justify-center shrink-0">
            C
          </span>
          <span className="text-xs font-medium text-slate-500 tracking-wide">
            Visit &amp; Offline Ordering
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Iconic Yuk Ngopi Street Sign + Address & Hours */}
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
                  Drop By Anytime
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  No booking or online pre-order needed, walk in, pick your
                  favorite spot, and order fresh at our counter.
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-200 text-sm">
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

          {/* Right Column: Offline Ordering & Seating Atmosphere Showcase */}
          <div className="lg:col-span-7 bg-white border border-slate-200 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0038A8] mb-2">
                  Walk-In · Offline Counter Service
                </p>
                <h3 className="font-display font-bold uppercase text-3xl sm:text-4xl text-[#12151C] leading-[0.95] text-balance">
                  Order In-Store · Visit Our Café
                </h3>
                <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                  To preserve personal barista hospitality and freshly brewed
                  quality, all food and coffee orders are placed and paid
                  directly offline at our Narung Espresso &amp; Cashier Bar.
                </p>
              </div>

              <div className="border border-[#0038A8]/20 bg-[#F4F7FC] p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 bg-[#0038A8] text-white inline-flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4 text-[#AEEE3A]" />
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-[#12151C]">
                    Order &amp; Pay Directly at Our Cashier / Bar
                  </p>
                  <p className="mt-1 text-slate-600 leading-relaxed">
                    Browse our Curated Menu Board above to plan your picks, then
                    visit our Bali pavilion to order for dine-in or takeaway.
                  </p>
                </div>
              </div>

              {/* Seating Atmosphere Highlights */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Walk-In Seating Atmospheres
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SEATING_ZONES.map((zone, idx) => (
                    <div
                      key={zone.id}
                      className="border border-slate-200 bg-white p-4 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <span className="font-mono text-xs text-[#0038A8] tabular-nums">
                          0{idx + 1}
                        </span>
                        <h4 className="mt-1 text-sm font-semibold text-[#12151C]">
                          {zone.label}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {zone.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#12151C]">
                  <Phone className="w-3.5 h-3.5 text-[#0038A8]" />
                  <span className="font-mono tabular-nums">{VENUE_INFO.phone}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#12151C]">
                  <Instagram className="w-3.5 h-3.5 text-[#0038A8]" />
                  <span>{VENUE_INFO.instagram}</span>
                </span>
              </div>

              <a
                href="#menu"
                className="inline-flex items-center gap-3 bg-[#12151C] text-white pl-5 pr-2 py-2 text-xs font-semibold hover:bg-[#0038A8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038A8]"
              >
                <span>Browse Full Menu</span>
                <span className="w-6 h-6 bg-[#AEEE3A] text-[#12151C] inline-flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.25]" />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
