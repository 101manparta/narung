import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  Plus,
  Pencil,
  Trash2,
  Check,
  LogOut,
  Lock,
} from 'lucide-react';
import type { MenuCategory, MenuItem, ShowcaseCard } from '../data/narungData';
import type { OrderStatus } from './QrisCheckoutModal';

interface AdminOrder {
  id: string;
  orderRef: string;
  customerName: string;
  customerPhone: string;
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
  status: OrderStatus;
  notes: string;
  createdAt: string;
}

interface AdminReservation {
  id: string;
  bookingRef: string;
  guestName: string;
  guestPhone: string;
  date: string;
  time: string;
  guestsCount: number;
  seatingZone: string;
  notes: string;
  preOrderItems: { itemId: string; name: string; qty: number; priceIdr: number }[];
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled';
}

interface AdminPortalModalProps {
  open: boolean;
  onClose: () => void;
  spaces: ShowcaseCard[];
  menuItems: MenuItem[];
  onRefreshCatalog: () => Promise<void>;
}

type AdminTab = 'spaces' | 'menu' | 'reservations' | 'orders';

const CATEGORIES: Exclude<MenuCategory, 'All'>[] = [
  'Coffee',
  'Non-Coffee',
  'Pastry',
  'Eatery',
];

const SERVINGS: MenuItem['serving'][] = [
  'Hot / Iced',
  'Iced',
  'Hot',
  'Freshly Baked',
  'Made to Order',
];

export const AdminPortalModal: React.FC<AdminPortalModalProps> = ({
  open,
  onClose,
  spaces,
  menuItems,
  onRefreshCatalog,
}) => {
  // Token kept strictly in React memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'loading' | 'unclaimed' | 'configured'>('loading');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('spaces');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [uploading, setUploading] = useState(false);

  // Space Editor state
  const [editingSpaceId, setEditingSpaceId] = useState<string | null>(null);
  const [spaceTitle, setSpaceTitle] = useState('');
  const [spaceSubtitle, setSpaceSubtitle] = useState('');
  const [spaceCategory, setSpaceCategory] = useState<Exclude<MenuCategory, 'All'>>('Coffee');
  const [spaceHighlight, setSpaceHighlight] = useState('');
  const [spaceDesc, setSpaceDesc] = useState('');
  const [spaceImage, setSpaceImage] = useState('');
  const [spaceSortOrder, setSpaceSortOrder] = useState('1');

  // Menu Editor state
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [menuName, setMenuName] = useState('');
  const [menuCategory, setMenuCategory] = useState<Exclude<MenuCategory, 'All'>>('Coffee');
  const [menuPrice, setMenuPrice] = useState('30000');
  const [menuServing, setMenuServing] = useState<MenuItem['serving']>('Iced');
  const [menuNotes, setMenuNotes] = useState('');
  const [menuOrigin, setMenuOrigin] = useState('');
  const [menuFlavor, setMenuFlavor] = useState('');
  const [menuImageUrl, setMenuImageUrl] = useState('');
  const [menuSignature, setMenuSignature] = useState(false);
  const [menuAvailable, setMenuAvailable] = useState(true);

  // Reservations state
  const [reservations, setReservations] = useState<AdminReservation[]>([]);
  const [filterDate, setFilterDate] = useState('');

  // Orders & QRIS state
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setAuthError('');
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((data: { configured?: boolean }) => {
        setAuthMode(data.configured ? 'configured' : 'unclaimed');
      })
      .catch(() => {
        setAuthMode('configured');
      });
  }, [open]);

  const loadReservations = async (activeToken: string, date?: string) => {
    try {
      const qs = date ? `?date=${encodeURIComponent(date)}` : '';
      const res = await fetch(`/api/reservations${qs}`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as { items?: AdminReservation[] };
      setReservations(data.items ?? []);
    } catch {
      // handled cleanly in UI
    }
  };

  const loadOrders = async (activeToken: string, status?: string) => {
    try {
      const qs = status ? `?status=${encodeURIComponent(status)}` : '';
      const res = await fetch(`/api/orders${qs}`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as { items?: AdminOrder[] };
      setOrders(data.items ?? []);
    } catch {
      // handled cleanly in UI
    }
  };

  useEffect(() => {
    if (open && token && tab === 'reservations') {
      void loadReservations(token, filterDate || undefined);
    }
  }, [open, token, tab, filterDate]);

  useEffect(() => {
    if (open && token && tab === 'orders') {
      void loadOrders(token, orderStatusFilter || undefined);
    }
  }, [open, token, tab, orderStatusFilter]);

  if (!open) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const endpoint =
        authMode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setPasscode('');
      setAuthMode('configured');
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleImageUpload = async (
    file: File,
    onDone: (url: string) => void
  ) => {
    if (!token) return;
    setUploading(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = (await res.json()) as { imageUrl?: string; error?: string };
      if (!res.ok || !data.imageUrl) {
        setErrorMsg(data.error || 'Upload failed.');
        return;
      }
      onDone(data.imageUrl);
      setStatusMsg('Image uploaded successfully.');
    } catch {
      setErrorMsg('Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const resetSpaceForm = () => {
    setEditingSpaceId(null);
    setSpaceTitle('');
    setSpaceSubtitle('');
    setSpaceCategory('Coffee');
    setSpaceHighlight('');
    setSpaceDesc('');
    setSpaceImage('');
    setSpaceSortOrder('10');
  };

  const handleEditSpace = (card: ShowcaseCard) => {
    setEditingSpaceId(card.id);
    setSpaceTitle(card.title);
    setSpaceSubtitle(card.subtitle);
    setSpaceCategory(card.category);
    setSpaceHighlight(card.highlight);
    setSpaceDesc(card.description);
    setSpaceImage(card.image);
    setSpaceSortOrder(String(card.sortOrder ?? 10));
    setErrorMsg('');
    setStatusMsg('');
  };

  const handleSaveSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setErrorMsg('');
    setStatusMsg('');

    const payload = {
      title: spaceTitle,
      subtitle: spaceSubtitle,
      category: spaceCategory,
      highlight: spaceHighlight,
      description: spaceDesc,
      image: spaceImage,
      imageAlt: spaceTitle,
      sortOrder: Number(spaceSortOrder) || 10,
    };

    const url = editingSpaceId ? `/api/spaces/${editingSpaceId}` : '/api/spaces';
    const method = editingSpaceId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErrorMsg(data.error || 'Failed to save space card.');
      return;
    }
    await onRefreshCatalog();
    resetSpaceForm();
    setStatusMsg(editingSpaceId ? 'Space card updated.' : 'Space card added.');
  };

  const handleDeleteSpace = async (id: string) => {
    if (!token) return;
    setErrorMsg('');
    const res = await fetch(`/api/spaces/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setErrorMsg('Failed to delete space card.');
      return;
    }
    if (editingSpaceId === id) resetSpaceForm();
    await onRefreshCatalog();
    setStatusMsg('Space card deleted.');
  };

  const resetMenuForm = () => {
    setEditingMenuId(null);
    setMenuName('');
    setMenuCategory('Coffee');
    setMenuPrice('30000');
    setMenuServing('Iced');
    setMenuNotes('');
    setMenuOrigin('');
    setMenuFlavor('');
    setMenuImageUrl('');
    setMenuSignature(false);
    setMenuAvailable(true);
  };

  const handleEditMenu = (item: MenuItem) => {
    setEditingMenuId(item.id);
    setMenuName(item.name);
    setMenuCategory(item.category);
    setMenuPrice(String(item.priceIdr));
    setMenuServing(item.serving);
    setMenuNotes(item.notes);
    setMenuOrigin(item.origin ?? '');
    setMenuFlavor(item.flavorProfile ?? '');
    setMenuImageUrl(item.imageUrl ?? '');
    setMenuSignature(Boolean(item.signature));
    setMenuAvailable(item.isAvailable !== false);
    setErrorMsg('');
    setStatusMsg('');
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setErrorMsg('');
    setStatusMsg('');

    const payload = {
      name: menuName,
      category: menuCategory,
      priceIdr: Number(menuPrice),
      serving: menuServing,
      notes: menuNotes,
      origin: menuOrigin,
      flavorProfile: menuFlavor,
      imageUrl: menuImageUrl,
      signature: menuSignature,
      isAvailable: menuAvailable,
    };

    const url = editingMenuId ? `/api/menu/${editingMenuId}` : '/api/menu';
    const method = editingMenuId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErrorMsg(data.error || 'Failed to save menu item.');
      return;
    }
    await onRefreshCatalog();
    resetMenuForm();
    setStatusMsg(editingMenuId ? 'Menu item updated.' : 'Menu item created.');
  };

  const handleDeleteMenu = async (id: string) => {
    if (!token) return;
    setErrorMsg('');
    const res = await fetch(`/api/menu/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setErrorMsg('Failed to delete menu item.');
      return;
    }
    if (editingMenuId === id) resetMenuForm();
    await onRefreshCatalog();
    setStatusMsg('Menu item deleted.');
  };

  const handleReservationStatus = async (
    id: string,
    status: AdminReservation['status']
  ) => {
    if (!token) return;
    const res = await fetch(`/api/reservations/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadReservations(token, filterDate || undefined);
    }
  };

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    if (!token) return;
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadOrders(token, orderStatusFilter || undefined);
      setStatusMsg('Order status updated.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Narung Staff Portal"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-300 w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-[#0038A8] text-white px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Lock className="w-4 h-4 text-[#AEEE3A]" />
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide">
              Narung Staff Portal
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {token && (
              <button
                type="button"
                onClick={() => {
                  setToken(null);
                  setStatusMsg('');
                  setErrorMsg('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85 hover:text-[#AEEE3A] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Staff Portal"
              className="w-8 h-8 inline-flex items-center justify-center hover:bg-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate or Management Workspace */}
        {!token ? (
          <div className="p-6 sm:p-10 max-w-md mx-auto w-full">
            <h3 className="font-display text-3xl font-bold uppercase text-[#12151C]">
              {authMode === 'unclaimed'
                ? 'Set Initial Staff Passcode'
                : 'Staff Sign In'}
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {authMode === 'unclaimed'
                ? 'Create a passcode (minimum 6 characters) to unlock Spaces image uploads, Menu Board editing, and Reservation management.'
                : 'Enter your staff passcode to manage Spaces, Menu Board items, and Table Reservations.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="staff-passcode"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Staff Passcode
                </label>
                <input
                  id="staff-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0038A8] focus:outline-none"
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full bg-[#0038A8] text-white py-2.5 text-xs font-semibold hover:bg-[#002B82] transition-colors cursor-pointer disabled:opacity-60"
              >
                {authBusy
                  ? 'Verifying...'
                  : authMode === 'unclaimed'
                  ? 'Save Passcode & Enter'
                  : 'Unlock Staff Portal'}
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto flex flex-col">
            {/* Sub-navigation Tabs */}
            <div className="border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-4 bg-slate-50">
              <div className="inline-flex items-center gap-1 bg-white border border-slate-200 p-1">
                {(
                  [
                    { id: 'spaces', label: 'Spaces & Signature' },
                    { id: 'menu', label: 'Curated Menu Board' },
                    { id: 'reservations', label: 'Reservations' },
                    { id: 'orders', label: 'Orders & QRIS' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setErrorMsg('');
                      setStatusMsg('');
                    }}
                    className={`px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      tab === item.id
                        ? 'bg-[#0038A8] text-white'
                        : 'text-slate-600 hover:text-[#12151C]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="text-xs">
                {statusMsg && (
                  <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    {statusMsg}
                  </span>
                )}
                {errorMsg && (
                  <span className="text-red-600 font-medium">{errorMsg}</span>
                )}
              </div>
            </div>

            <div className="p-6 flex-1">
              {/* TAB 1: SPACES & CAROUSEL */}
              {tab === 'spaces' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <form
                    onSubmit={handleSaveSpace}
                    className="lg:col-span-5 space-y-4 border border-slate-200 p-5 bg-[#F8FAFC]"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold uppercase tracking-wide text-[#12151C]">
                        {editingSpaceId ? 'Edit Space Card' : 'Add Space Card'}
                      </h3>
                      {editingSpaceId && (
                        <button
                          type="button"
                          onClick={resetSpaceForm}
                          className="text-xs text-[#0038A8] underline cursor-pointer"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Category
                        </label>
                        <select
                          value={spaceCategory}
                          onChange={(e) =>
                            setSpaceCategory(
                              e.target.value as Exclude<MenuCategory, 'All'>
                            )
                          }
                          className="w-full border border-slate-300 bg-white px-2.5 py-2 text-xs"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Sort Order
                        </label>
                        <input
                          type="number"
                          value={spaceSortOrder}
                          onChange={(e) => setSpaceSortOrder(e.target.value)}
                          className="w-full border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        value={spaceTitle}
                        onChange={(e) => setSpaceTitle(e.target.value)}
                        placeholder="e.g. Garden Pavilion"
                        className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Subtitle
                        </label>
                        <input
                          type="text"
                          required
                          value={spaceSubtitle}
                          onChange={(e) => setSpaceSubtitle(e.target.value)}
                          placeholder="Open-Air Dining"
                          className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Highlight
                        </label>
                        <input
                          type="text"
                          required
                          value={spaceHighlight}
                          onChange={(e) => setSpaceHighlight(e.target.value)}
                          placeholder="From IDR 28K"
                          className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={spaceDesc}
                        onChange={(e) => setSpaceDesc(e.target.value)}
                        className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Photo Upload (JPG / PNG / WebP) or URL
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          required
                          value={spaceImage}
                          onChange={(e) => setSpaceImage(e.target.value)}
                          placeholder="/assets/... or https://..."
                          className="flex-1 border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                        <label className="inline-flex items-center gap-1.5 bg-[#0038A8] text-white px-3 py-2 text-xs font-semibold cursor-pointer hover:bg-[#002B82] shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploading ? '...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                void handleImageUpload(file, setSpaceImage);
                              }
                            }}
                          />
                        </label>
                      </div>
                      {spaceImage && (
                        <img
                          src={spaceImage}
                          alt="Preview"
                          referrerPolicy="no-referrer"
                          className="mt-2 w-full h-28 object-cover border border-slate-200"
                        />
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#12151C] text-white py-2.5 text-xs font-semibold hover:bg-[#0038A8] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {editingSpaceId ? 'Update Space Card' : 'Add Space Card'}
                      </span>
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {spaces.map((card) => (
                      <div
                        key={card.id}
                        className="border border-slate-200 p-4 flex items-center justify-between gap-4 bg-white"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <img
                            src={card.image}
                            alt={card.imageAlt}
                            referrerPolicy="no-referrer"
                            className="w-20 h-14 object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-500">
                              {card.category} · {card.subtitle} · {card.highlight}
                            </p>
                            <h4 className="text-sm font-semibold text-[#12151C] truncate">
                              {card.title}
                            </h4>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditSpace(card)}
                            aria-label={`Edit ${card.title}`}
                            className="p-2 border border-slate-200 hover:border-[#0038A8] text-slate-700 hover:text-[#0038A8] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteSpace(card.id)}
                            aria-label={`Delete ${card.title}`}
                            className="p-2 border border-slate-200 hover:border-red-600 text-slate-700 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: CURATED MENU BOARD */}
              {tab === 'menu' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <form
                    onSubmit={handleSaveMenu}
                    className="lg:col-span-5 space-y-3.5 border border-slate-200 p-5 bg-[#F8FAFC]"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold uppercase tracking-wide text-[#12151C]">
                        {editingMenuId ? 'Edit Menu Item' : 'Add Menu Item'}
                      </h3>
                      {editingMenuId && (
                        <button
                          type="button"
                          onClick={resetMenuForm}
                          className="text-xs text-[#0038A8] underline cursor-pointer"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Item Name
                      </label>
                      <input
                        type="text"
                        required
                        value={menuName}
                        onChange={(e) => setMenuName(e.target.value)}
                        placeholder="e.g. Kopi Susu Narung"
                        className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Folder
                        </label>
                        <select
                          value={menuCategory}
                          onChange={(e) =>
                            setMenuCategory(
                              e.target.value as Exclude<MenuCategory, 'All'>
                            )
                          }
                          className="w-full border border-slate-300 bg-white px-2 py-2 text-xs"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Price (IDR)
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          step={1000}
                          value={menuPrice}
                          onChange={(e) => setMenuPrice(e.target.value)}
                          className="w-full border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Serving
                        </label>
                        <select
                          value={menuServing}
                          onChange={(e) =>
                            setMenuServing(e.target.value as MenuItem['serving'])
                          }
                          className="w-full border border-slate-300 bg-white px-2 py-2 text-xs"
                        >
                          {SERVINGS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={menuNotes}
                        onChange={(e) => setMenuNotes(e.target.value)}
                        className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Origin / Craft
                        </label>
                        <input
                          type="text"
                          value={menuOrigin}
                          onChange={(e) => setMenuOrigin(e.target.value)}
                          placeholder="Kintamani Highlands"
                          className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Tasting Profile
                        </label>
                        <input
                          type="text"
                          value={menuFlavor}
                          onChange={(e) => setMenuFlavor(e.target.value)}
                          placeholder="Citrus, caramel"
                          className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Optional Item Photo
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={menuImageUrl}
                          onChange={(e) => setMenuImageUrl(e.target.value)}
                          placeholder="Upload or paste image URL"
                          className="flex-1 border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                        <label className="inline-flex items-center gap-1.5 bg-[#0038A8] text-white px-3 py-2 text-xs font-semibold cursor-pointer hover:bg-[#002B82] shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploading ? '...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                void handleImageUpload(file, setMenuImageUrl);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 pt-1 text-xs">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={menuSignature}
                          onChange={(e) => setMenuSignature(e.target.checked)}
                        />
                        <span>House Signature</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={menuAvailable}
                          onChange={(e) => setMenuAvailable(e.target.checked)}
                        />
                        <span>Available on Menu</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#12151C] text-white py-2.5 text-xs font-semibold hover:bg-[#0038A8] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {editingMenuId ? 'Update Menu Item' : 'Add Menu Item'}
                      </span>
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                    {menuItems.map((item) => (
                      <div
                        key={item.id}
                        className="border border-slate-200 p-3.5 flex items-center justify-between gap-4 bg-white"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] text-slate-500">
                            {item.category} · {item.serving}
                            {item.signature ? ' · House Signature' : ''}
                            {item.isAvailable === false ? ' · Hidden' : ''}
                          </p>
                          <h4 className="text-sm font-semibold text-[#12151C] truncate">
                            {item.name}
                          </h4>
                          <p className="font-mono text-xs text-[#0038A8] tabular-nums">
                            IDR {item.priceIdr.toLocaleString('id-ID')}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditMenu(item)}
                            aria-label={`Edit ${item.name}`}
                            className="p-2 border border-slate-200 hover:border-[#0038A8] text-slate-700 hover:text-[#0038A8] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteMenu(item.id)}
                            aria-label={`Delete ${item.name}`}
                            className="p-2 border border-slate-200 hover:border-red-600 text-slate-700 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: RESERVATIONS */}
              {tab === 'reservations' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600">
                      Manage table bookings, inspect pre-ordered items, and update
                      seating status to free capacity in real time.
                    </p>

                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="border border-slate-300 px-3 py-1.5 text-xs font-mono"
                      />
                      {filterDate && (
                        <button
                          type="button"
                          onClick={() => setFilterDate('')}
                          className="text-xs text-[#0038A8] underline cursor-pointer"
                        >
                          All Dates
                        </button>
                      )}
                    </div>
                  </div>

                  {reservations.length === 0 ? (
                    <div className="border border-slate-200 p-8 text-center text-sm text-slate-500">
                      No reservations found for this filter.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 border border-slate-200">
                      {reservations.map((r) => (
                        <div
                          key={r.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
                        >
                          <div className="space-y-1">
                            <p className="font-mono text-xs text-[#0038A8] font-semibold">
                              {r.bookingRef} · {r.date} {r.time} WITA ·{' '}
                              {r.guestsCount} guests · {r.seatingZone}
                            </p>
                            <h4 className="text-sm font-semibold text-[#12151C]">
                              {r.guestName}{' '}
                              <span className="font-normal text-slate-500">
                                ({r.guestPhone})
                              </span>
                            </h4>
                            {r.notes && (
                              <p className="text-xs text-slate-600">{r.notes}</p>
                            )}
                            {r.preOrderItems.length > 0 && (
                              <p className="text-xs text-slate-500">
                                Pre-order:{' '}
                                {r.preOrderItems
                                  .map((p) => `${p.qty}x ${p.name}`)
                                  .join(', ')}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span className="text-xs font-mono uppercase px-2 py-1 bg-slate-100 text-slate-800">
                              {r.status}
                            </span>
                            {r.status === 'confirmed' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleReservationStatus(r.id, 'seated')
                                }
                                className="px-2.5 py-1 text-xs font-semibold bg-[#0038A8] text-white cursor-pointer"
                              >
                                Mark Seated
                              </button>
                            )}
                            {(r.status === 'confirmed' || r.status === 'seated') && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleReservationStatus(r.id, 'completed')
                                  }
                                  className="px-2.5 py-1 text-xs font-semibold border border-slate-300 hover:border-[#12151C] cursor-pointer"
                                >
                                  Complete
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleReservationStatus(r.id, 'cancelled')
                                  }
                                  className="px-2.5 py-1 text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: DIRECT ORDERS & QRIS VERIFICATION */}
              {tab === 'orders' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600">
                      Verifikasi pembayaran QRIS masuk, pantau pesanan bayar di
                      kasir, dan ubah progres dapur (Preparing → Ready →
                      Completed).
                    </p>

                    <div className="flex items-center gap-2">
                      <select
                        value={orderStatusFilter}
                        onChange={(e) => setOrderStatusFilter(e.target.value)}
                        className="border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      >
                        <option value="">All Order Statuses</option>
                        <option value="pending_verification">
                          Pending QRIS Verification
                        </option>
                        <option value="awaiting_payment">Awaiting QRIS Scan</option>
                        <option value="pay_at_cashier">Pay at Cashier</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="completed">Completed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          token &&
                          void loadOrders(token, orderStatusFilter || undefined)
                        }
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-300 hover:border-[#0038A8] cursor-pointer"
                      >
                        Refresh
                      </button>
                    </div>
                  </div>

                  {orders.length === 0 ? (
                    <div className="border border-slate-200 p-8 text-center text-sm text-slate-500">
                      No direct orders match this status.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 border border-slate-200">
                      {orders.map((order) => (
                        <div
                          key={order.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
                        >
                          <div className="space-y-1">
                            <p className="font-mono text-xs text-[#0038A8] font-semibold">
                              {order.orderRef} ·{' '}
                              {order.paymentMethod === 'qris' ? 'QRIS' : 'Cashier'}{' '}
                              · {order.fulfillmentType.toUpperCase()} (
                              {order.tableOrZone}) · IDR{' '}
                              {order.totalIdr.toLocaleString('id-ID')}
                            </p>
                            <h4 className="text-sm font-semibold text-[#12151C]">
                              {order.customerName}{' '}
                              <span className="font-normal text-slate-500">
                                ({order.customerPhone})
                              </span>
                            </h4>
                            <p className="text-xs text-slate-600">
                              {order.items
                                .map((i) => `${i.qty}x ${i.name}`)
                                .join(', ')}
                            </p>
                            {order.notes && (
                              <p className="text-xs text-slate-500">
                                Note: {order.notes}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span className="text-xs font-mono uppercase px-2 py-1 bg-slate-100 text-slate-800">
                              {order.status}
                            </span>

                            {(order.status === 'pending_verification' ||
                              order.status === 'awaiting_payment' ||
                              order.status === 'pay_at_cashier') && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleOrderStatus(order.id, 'preparing')
                                }
                                className="px-2.5 py-1 text-xs font-semibold bg-[#0038A8] text-white cursor-pointer"
                              >
                                Verify Paid &amp; Prepare
                              </button>
                            )}

                            {order.status === 'preparing' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleOrderStatus(order.id, 'ready')
                                }
                                className="px-2.5 py-1 text-xs font-semibold bg-[#AEEE3A] text-[#12151C] cursor-pointer"
                              >
                                Mark Ready
                              </button>
                            )}

                            {order.status === 'ready' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleOrderStatus(order.id, 'completed')
                                }
                                className="px-2.5 py-1 text-xs font-semibold border border-slate-400 text-[#12151C] cursor-pointer"
                              >
                                Complete
                              </button>
                            )}

                            {order.status !== 'completed' &&
                              order.status !== 'cancelled' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleOrderStatus(order.id, 'cancelled')
                                  }
                                  className="px-2.5 py-1 text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
