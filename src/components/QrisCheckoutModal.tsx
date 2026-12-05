import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  CheckCircle2,
  Clock,
  Coffee,
  QrCode,
  RefreshCw,
  Store,
  Utensils,
  X,
} from 'lucide-react';
import type { MenuItem } from '../data/narungData';
import { NarungLogo } from './NarungLogo';

export type OrderStatus =
  | 'awaiting_payment'
  | 'pending_verification'
  | 'pay_at_cashier'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export interface PublicOrderSummary {
  orderRef: string;
  customerName: string;
  fulfillmentType: 'dine-in' | 'pickup';
  tableOrZone: string;
  paymentMethod: 'qris' | 'cashier';
  items: {
    itemId: string;
    name: string;
    qty: number;
    unitPriceIdr: number;
    lineTotalIdr: number;
  }[];
  subtotalIdr: number;
  totalIdr: number;
  qrisPayload: string | null;
  status: OrderStatus;
  notes: string;
  createdAt: string;
}

interface QrisCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  menuItems: MenuItem[];
  tray: Record<string, number>;
  onOrderCreated: () => void;
}

const STATUS_LABELS: Record<
  OrderStatus,
  { title: string; detail: string; tone: string }
> = {
  awaiting_payment: {
    title: 'Menunggu Pembayaran QRIS',
    detail:
      'Scan QRIS di bawah menggunakan m-Banking atau e-Wallet (GoPay, OVO, DANA, ShopeePay, BCA, Mandiri). Nominal sudah terisi otomatis.',
    tone: 'bg-amber-50 border-amber-200 text-amber-900',
  },
  pending_verification: {
    title: 'Konfirmasi Terkirim · Verifikasi Kasir',
    detail:
      'Barista / kasir sedang mengecek mutasi QRIS masuk. Tunjukkan kode pesanan jika Anda sudah di lokasi.',
    tone: 'bg-[#EEF4FF] border-[#0038A8]/30 text-[#0038A8]',
  },
  pay_at_cashier: {
    title: 'Bayar di Kasir Narung',
    detail:
      'Tunjukkan kode pesanan di bawah ke kasir Narung untuk menyelesaikan pembayaran dan memproses pesanan Anda.',
    tone: 'bg-slate-100 border-slate-300 text-[#12151C]',
  },
  preparing: {
    title: 'Pesanan Sedang Disiapkan',
    detail:
      'Pembayaran terverifikasi. Barista dan dapur kami sedang meracik pesanan Anda.',
    tone: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  },
  ready: {
    title: 'Pesanan Siap Diambil / Diantar',
    detail:
      'Pesanan Anda sudah siap. Silakan ambil di Pickup Bar atau tunggu pengantaran ke meja.',
    tone: 'bg-[#AEEE3A]/25 border-[#0038A8]/30 text-[#12151C]',
  },
  completed: {
    title: 'Pesanan Selesai',
    detail: 'Terima kasih telah menikmati kopi dan hidangan di Narung Coffee & Eatery.',
    tone: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  },
  cancelled: {
    title: 'Pesanan Dibatalkan',
    detail: 'Silakan hubungi kasir Narung jika Anda memerlukan bantuan lebih lanjut.',
    tone: 'bg-red-50 border-red-200 text-red-800',
  },
};

export const QrisCheckoutModal: React.FC<QrisCheckoutModalProps> = ({
  open,
  onClose,
  menuItems,
  tray,
  onOrderCreated,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'dine-in' | 'pickup'>(
    'dine-in'
  );
  const [tableOrZone, setTableOrZone] = useState('Outdoor Lawn');
  const [paymentMethod, setPaymentMethod] = useState<'qris' | 'cashier'>('qris');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [activeOrder, setActiveOrder] = useState<PublicOrderSummary | null>(
    null
  );
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const trayEntries = Object.entries(tray)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({
      item: menuItems.find((m) => m.id === id),
      qty,
    }))
    .filter((entry): entry is { item: MenuItem; qty: number } =>
      Boolean(entry.item)
    );

  const estimatedTotal = trayEntries.reduce(
    (sum, entry) => sum + entry.item.priceIdr * entry.qty,
    0
  );

  useEffect(() => {
    let cancelled = false;
    if (!activeOrder?.qrisPayload) {
      setQrDataUrl(null);
      return;
    }

    QRCode.toDataURL(activeOrder.qrisPayload, {
      errorCorrectionLevel: 'H',
      width: 280,
      margin: 2,
      color: {
        dark: '#0038A8',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [activeOrder?.qrisPayload]);

  if (!open) return null;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trayEntries.length === 0) {
      setErrorMsg('Keranjang masih kosong. Tambahkan menu terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          fulfillmentType,
          tableOrZone: fulfillmentType === 'dine-in' ? tableOrZone : 'Pickup Bar',
          paymentMethod,
          notes,
          items: trayEntries.map((entry) => ({
            itemId: entry.item.id,
            qty: entry.qty,
          })),
        }),
      });

      const data = (await res.json()) as {
        order?: PublicOrderSummary;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setErrorMsg(data.error || 'Gagal membuat pesanan.');
        return;
      }

      setActiveOrder(data.order);
      onOrderCreated();
    } catch {
      setErrorMsg('Koneksi ke server gagal. Pastikan server berjalan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmQrisPaid = async () => {
    if (!activeOrder) return;
    setConfirming(true);
    setErrorMsg('');
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(activeOrder.orderRef)}/confirm-qris`,
        { method: 'POST' }
      );
      const data = (await res.json()) as {
        order?: PublicOrderSummary;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error || 'Gagal mengirim konfirmasi.');
        return;
      }
      setActiveOrder(data.order);
    } catch {
      setErrorMsg('Gagal menghubungi server.');
    } finally {
      setConfirming(false);
    }
  };

  const handleRefreshStatus = async () => {
    if (!activeOrder) return;
    setRefreshing(true);
    setErrorMsg('');
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(activeOrder.orderRef)}`
      );
      const data = (await res.json()) as {
        order?: PublicOrderSummary;
        error?: string;
      };
      if (res.ok && data.order) {
        setActiveOrder(data.order);
      }
    } catch {
      setErrorMsg('Gagal memperbarui status pesanan.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleClose = () => {
    setActiveOrder(null);
    setErrorMsg('');
    onClose();
  };

  const statusMeta = activeOrder ? STATUS_LABELS[activeOrder.status] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Checkout dan Pembayaran QRIS Narung"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-300 w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl">
        <div className="bg-[#0038A8] text-white px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <QrCode className="w-4 h-4 text-[#AEEE3A]" />
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide">
              {activeOrder ? 'Tiket Pesanan & QRIS' : 'Checkout Pesanan'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup checkout"
            className="w-8 h-8 inline-flex items-center justify-center hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6">
          {!activeOrder ? (
            <form onSubmit={handleSubmitOrder} className="space-y-5">
              {/* Ringkasan Item Visit Tray */}
              <div className="border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Rincian Menu ({trayEntries.length} Item)
                  </span>
                  <span className="font-mono text-sm font-bold text-[#0038A8] tabular-nums">
                    IDR {estimatedTotal.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {trayEntries.map(({ item, qty }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs text-slate-700"
                    >
                      <span>
                        <span className="font-mono font-semibold text-[#12151C]">
                          {qty}x
                        </span>{' '}
                        {item.name}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600">
                        IDR {(item.priceIdr * qty).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Data Pemesan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Pemesan
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Bima Pratama"
                    className="w-full border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0038A8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+62 812 3456 7890"
                    className="w-full border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0038A8] focus:outline-none"
                  />
                </div>
              </div>

              {/* Tipe Pengambilan */}
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Cara Penyajian
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('dine-in')}
                    className={`p-3 border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                      fulfillmentType === 'dine-in'
                        ? 'border-[#0038A8] bg-[#EEF4FF] text-[#0038A8]'
                        : 'border-slate-200 hover:border-slate-400 text-slate-700'
                    }`}
                  >
                    <Utensils className="w-4 h-4 shrink-0" />
                    <div>
                      <p className="text-xs font-bold">Dine-In</p>
                      <p className="text-[11px] opacity-80">Antar ke meja</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('pickup')}
                    className={`p-3 border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                      fulfillmentType === 'pickup'
                        ? 'border-[#0038A8] bg-[#EEF4FF] text-[#0038A8]'
                        : 'border-slate-200 hover:border-slate-400 text-slate-700'
                    }`}
                  >
                    <Store className="w-4 h-4 shrink-0" />
                    <div>
                      <p className="text-xs font-bold">Self-Pickup</p>
                      <p className="text-[11px] opacity-80">Ambil di bar</p>
                    </div>
                  </button>
                </div>

                {fulfillmentType === 'dine-in' && (
                  <div className="mt-3">
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Nomor Meja / Area Duduk
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {[
                        'Outdoor Lawn',
                        'Umbrella Terrace',
                        'Indoor Bar',
                        'Meja 04',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setTableOrZone(preset)}
                          className={`px-2.5 py-1 text-[11px] font-medium border cursor-pointer ${
                            tableOrZone === preset
                              ? 'bg-[#0038A8] text-white border-[#0038A8]'
                              : 'bg-white text-slate-600 border-slate-300'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      required
                      value={tableOrZone}
                      onChange={(e) => setTableOrZone(e.target.value)}
                      placeholder="Contoh: Meja 04 / Outdoor Lawn"
                      className="w-full border border-slate-300 px-3.5 py-2 text-xs focus:border-[#0038A8] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Metode Pembayaran */}
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Metode Pembayaran
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('qris')}
                    className={`p-3.5 border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'qris'
                        ? 'border-[#0038A8] bg-[#EEF4FF]'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#12151C] inline-flex items-center gap-1.5">
                        <QrCode className="w-4 h-4 text-[#0038A8]" />
                        QRIS Langsung
                      </span>
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#AEEE3A] text-[#12151C]">
                        Instan
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Barcode QRIS dinamis berlogo Narung, nominal otomatis terisi.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cashier')}
                    className={`p-3.5 border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'cashier'
                        ? 'border-[#0038A8] bg-[#EEF4FF]'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <span className="text-xs font-bold text-[#12151C] inline-flex items-center gap-1.5">
                      <Coffee className="w-4 h-4 text-[#0038A8]" />
                      Bayar di Kasir
                    </span>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Tunai atau debit EDC langsung di counter kasir Narung.
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Less ice, oat milk, atau alergi bahan"
                  className="w-full border border-slate-300 px-3.5 py-2 text-xs focus:border-[#0038A8] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || trayEntries.length === 0}
                className="w-full bg-[#0038A8] text-white py-3 text-xs font-semibold uppercase tracking-wider hover:bg-[#002B82] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? 'Memproses Pesanan...'
                  : paymentMethod === 'qris'
                  ? `Buat Pesanan & Tampilkan QRIS · IDR ${estimatedTotal.toLocaleString('id-ID')}`
                  : `Buat Pesanan Kasir · IDR ${estimatedTotal.toLocaleString('id-ID')}`}
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Header Referensi & Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">
                    Kode Pesanan
                  </p>
                  <p className="font-mono text-2xl font-bold text-[#0038A8] tabular-nums">
                    {activeOrder.orderRef}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">
                    Total Tagihan
                  </p>
                  <p className="font-mono text-xl font-bold text-[#12151C] tabular-nums">
                    IDR {activeOrder.totalIdr.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>

              {statusMeta && (
                <div className={`border p-4 text-xs space-y-1 ${statusMeta.tone}`}>
                  <p className="font-bold flex items-center gap-1.5 text-sm">
                    {activeOrder.status === 'preparing' ||
                    activeOrder.status === 'ready' ||
                    activeOrder.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 shrink-0" />
                    )}
                    {statusMeta.title}
                  </p>
                  <p className="leading-relaxed opacity-90">{statusMeta.detail}</p>
                </div>
              )}

              {/* Barcode QRIS dengan Logo Narung di Tengah */}
              {activeOrder.paymentMethod === 'qris' && activeOrder.qrisPayload && (
                <div className="border-2 border-[#0038A8] bg-white p-5 flex flex-col items-center text-center">
                  <div className="w-full flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <NarungLogo variant="badge" className="w-6 h-6" />
                      <span className="font-display text-lg font-bold uppercase text-[#12151C]">
                        NARUNG COFFEE &amp; EATERY
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#0038A8]">
                      QRIS DINAMIS
                    </span>
                  </div>

                  {qrDataUrl ? (
                    <div className="relative inline-block p-2 bg-white border border-slate-200">
                      <img
                        src={qrDataUrl}
                        alt={`QRIS pembayaran Narung ${activeOrder.orderRef}`}
                        className="w-60 h-60 block"
                      />
                      {/* Centered Narung Brand Emblem inside high-ECC QRIS */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-12 h-12 bg-white p-1 border-2 border-[#0038A8] shadow-md flex items-center justify-center">
                          <NarungLogo variant="badge" className="w-full h-full" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-60 h-60 bg-slate-100 flex items-center justify-center text-xs text-slate-500">
                      Membuat QRIS...
                    </div>
                  )}

                  <p className="mt-3 font-mono text-xs text-slate-600 tabular-nums">
                    REF: {activeOrder.orderRef} · IDR{' '}
                    {activeOrder.totalIdr.toLocaleString('id-ID')}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {activeOrder.fulfillmentType === 'dine-in'
                      ? `Dine-In (${activeOrder.tableOrZone})`
                      : 'Self-Pickup · Pickup Bar'}
                  </p>
                </div>
              )}

              {/* Rincian Item */}
              <div className="border border-slate-200 bg-[#F8FAFC] p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Item Dipesan · {activeOrder.customerName}
                </p>
                {activeOrder.items.map((line) => (
                  <div
                    key={line.itemId}
                    className="flex items-center justify-between text-xs text-slate-700"
                  >
                    <span>
                      <span className="font-mono font-semibold">{line.qty}x</span>{' '}
                      {line.name}
                    </span>
                    <span className="font-mono tabular-nums">
                      IDR {line.lineTotalIdr.toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {errorMsg}
                </p>
              )}

              {/* Aksi Konfirmasi & Cek Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {activeOrder.status === 'awaiting_payment' ? (
                  <button
                    type="button"
                    disabled={confirming}
                    onClick={() => void handleConfirmQrisPaid()}
                    className="flex-1 bg-[#0038A8] text-white px-4 py-3 text-xs font-semibold hover:bg-[#002B82] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {confirming
                      ? 'Mengirim Konfirmasi...'
                      : 'Saya Sudah Bayar (Konfirmasi QRIS)'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleRefreshStatus()}
                    disabled={refreshing}
                    className="inline-flex items-center gap-2 border border-[#0038A8] text-[#0038A8] px-4 py-2.5 text-xs font-semibold hover:bg-[#EEF4FF] transition-colors cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                    />
                    <span>Cek Status Pesanan</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClose}
                  className="border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Selesai &amp; Tutup
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
