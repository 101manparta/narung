# Narung Coffee & Eatery — Landing Page & Menu Showcase CMS (React + Express + Supabase)

Website resmi **Narung Coffee & Eatery** sebagai *editorial landing page* profesional untuk menampilkan profil kedai, suasana ruang (*Spaces & Signature Menu*), katalog **Curated Menu Board** (Coffee, Non-Coffee, Pastry, Eatery), informasi kunjungan (*order directly offline in-store*), serta **Staff Portal (Admin CMS)** untuk mengelola menu dan mengunggah gambar ke **Supabase**.

---

## Arsitektur Backend & Database (`supabase/schema.sql`)

### 1. Struktur Database & Storage Supabase
- **`spaces_showcase`**: Menyimpan kartu *Spaces & Signature Menu* (judul, kategori, subjudul, deskripsi, URL gambar dari Supabase Storage, urutan tampil).
- **`menu_items`**: Menyimpan seluruh item menu (*Coffee*, *Non-Coffee*, *Pastry*, *Eatery*), harga IDR, catatan rasa, asal biji/bahan, gambar item opsional, status tampil/tersedia, dan penanda *House Signature*.
- **`admin_config`**: Menyimpan hash passcode staf (`scrypt`) jika belum diset melalui environment variable `ADMIN_PASSCODE`.
- **Storage Bucket `narung-media`**: Menyimpan gambar yang diunggah melalui Staff Portal (maksimal 4 MB lewat API Vercel, format JPG/PNG/WebP).

### 2. Alur Penggunaan Website
1. **Pengunjung (Publik)**:
   - Melihat tampilan intro logo Narung, halaman utama, cerita kedai, galeri *Spaces & Signature Menu*, dan *Curated Menu Board* lengkap dengan detail rasa, harga, serta foto tiap menu.
   - Seluruh pemesanan dan pembayaran dilakukan secara **offline langsung di lokasi (kasir / espresso bar Narung)**.
2. **Admin / Staf (`Staff Portal`)**:
   - Login menggunakan `ADMIN_PASSCODE` melalui tautan **`Staff Portal`** di footer.
   - Tab **`Spaces & Signature`**: Tambah, edit, unggah foto baru, atur urutan tampil, atau hapus kartu *Spaces*.
   - Tab **`Curated Menu Board`**: Tambah, edit, unggah foto menu, ubah harga/deskripsi, atur *House Signature*, sembunyikan/tampilkan menu, atau hapus item menu.

---

## Cara Menjalankan di Terminal Lokal (Setelah Clone dari GitHub)

### 1. Clone Repository & Masuk ke Folder Project
```bash
git clone <URL_REPO_GITHUB_ANDA>
cd narung-coffee-eatery
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Siapkan Database & Storage di Supabase
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** → **New Query**, salin seluruh isi file `supabase/schema.sql`, lalu klik **Run**.
3. Masuk ke **Project Settings → API**, salin **Project URL** dan **service_role key** (jangan gunakan di sisi frontend/browser).

### 4. Konfigurasi File `.env`
Salin `.env.example` menjadi `.env`:

**macOS / Linux:**
```bash
cp .env.example .env
```

**Windows (PowerShell / CMD):**
```powershell
copy .env.example .env
```

Lalu isi nilai di dalam `.env`:
```env
SUPABASE_URL="https://xxxx.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJ..."
ADMIN_PASSCODE="password-staf-anda"
SESSION_SECRET="rahasia-minimal-16-karakter"
APP_URL="http://localhost:3000"
```

> Catatan: Jika `SUPABASE_URL` belum diisi, server otomatis berjalan dalam mode penyimpanan lokal sementara (`data/local-store.json` & `public/uploads/`) agar tetap bisa dicoba di terminal lokal sebelum menghubungkan Supabase.

### 5. Jalankan Server Development
```bash
npm run dev
```
Buka browser di **`http://localhost:3000`**.

### 6. Build & Jalankan Mode Produksi
```bash
npm run build
npm start
```

---

## Deploy ke Vercel + Supabase

Project sudah dilengkapi `vercel.json` dan Serverless Function entrypoint `api/index.ts`:
1. Pastikan seluruh script `supabase/schema.sql` sudah dijalankan di Supabase **SQL Editor**.
2. Import repository GitHub ini ke **Vercel** (Framework Preset: **Vite**).
3. Tambahkan **Environment Variables** di Project Settings Vercel:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSCODE`
   - `SESSION_SECRET` (string acak minimal 16 karakter agar sesi admin tetap valid di semua instance serverless)
4. Setelah deploy selesai, buka `https://domain-anda.vercel.app/api/health` dan pastikan responsnya menunjukkan `"storage": "supabase"`.
