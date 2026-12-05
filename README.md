# Narung Coffee & Eatery — Full-Stack Web App (React + Express + Supabase)

Website resmi **Narung Coffee & Eatery** lengkap dengan backend Express, integrasi database & storage **Supabase**, manajemen **Spaces & Curated Menu Board** (upload gambar, tambah, edit, hapus), serta sistem **Reservasi Meja** dengan validasi kapasitas zona & ketersediaan slot waktu 90 menit secara *real-time*.

---

## Arsitektur Backend, Database & Algoritma

### 1. Struktur Database Supabase (`supabase/schema.sql`)
- **`spaces_showcase`**: Menyimpan kartu *Spaces & Signature Menu* (judul, kategori, subjudul, deskripsi, gambar URL dari Supabase Storage, urutan tampil).
- **`menu_items`**: Menyimpan seluruh item menu (*Coffee*, *Non-Coffee*, *Pastry*, *Eatery*), harga IDR, catatan rasa, asal biji/bahan, status tersedia, dan penanda *House Signature*.
- **`reservations`**: Menyimpan data reservasi tamu (`booking_ref` unik `NRG-XXXX`, tanggal, jam, durasi 90 menit, jumlah tamu, zona duduk, pre-order *Visit Tray*, dan status `confirmed | seated | completed | cancelled`).
- **`orders`**: Menyimpan pesanan langsung (*Dine-In* / *Self-Pickup*), rincian item terhitung di server, total IDR, string payload **QRIS Dinamis**, metode pembayaran (`qris | cashier`), dan status (`awaiting_payment | pending_verification | pay_at_cashier | preparing | ready | completed | cancelled`).
- **`admin_config`**: Menyimpan hash passcode staf (`scrypt`) jika belum diset melalui environment variable `ADMIN_PASSCODE`.
- **Storage Bucket `narung-media`**: Menyimpan gambar yang diunggah melalui Staff Portal (maksimal 5 MB, hanya JPG/PNG/WebP).

### 2. Logika & Algoritma Reservasi Meja (`server/reservationEngine.ts`)
Setiap zona duduk memiliki kapasitas kursi riil:
- `outdoor-lawn` (*Outdoor Palm Lawn*): **24 kursi**
- `umbrella-terrace` (*Shaded Concrete Terrace*): **16 kursi**
- `indoor-bar` (*Indoor Espresso Bar*): **10 kursi**

Algoritma pengecekan ketersediaan & pencegahan *overbooking*:
1. **Validasi Jam Operasional & Waktu**: Menerima slot `08:00` s/d `20:30 WITA` (durasi duduk 90 menit hingga tutup `22:00`), serta menolak tanggal/jam yang sudah lewat.
2. **Deteksi Tumpang Tindih Interval (*Interval Overlap*)**: Dua reservasi bertabrakan jika interval 90 menitnya saling beririsan:
   `startA < startB + 90 && startB < startA + 90`
3. **Agregasi Kapasitas Zona**: Menghitung total `guests_count` dari seluruh reservasi berstatus `confirmed` atau `seated` yang beririsan pada zona dan tanggal yang sama.
4. **Saran Alternatif Otomatis**: Jika kursi tersisa kurang dari jumlah tamu, backend menolak dengan status `409 Conflict` sekaligus mengembalikan daftar **zona lain yang masih kosong di jam yang sama** atau **jam terdekat yang masih tersedia**.

### 3. Logika Bisnis & Algoritma Pemesanan Langsung + QRIS (`server/orderEngine.ts`)
1. **Server-Authoritative Pricing**: Saat tamu menekan *Bayar QRIS / Checkout* di *Visit Tray*, backend hanya menerima `itemId` dan `qty`, lalu menghitung ulang harga satuan, subtotal, dan total dari katalog `menu_items` (anti manipulasi harga).
2. **QRIS Dinamis Berlogo Narung**: Server menyusun payload **EMVCo/QRIS** tag `010212` lengkap dengan nominal tepat tag `54`, referensi `ORD-XXXXXX`, dan checksum `CRC16-CCITT`, lalu merender QR dengan *Error Correction Level H (30%)* agar **logo Narung** tetap aman berada di tengah barcode. (Jika `QRIS_BASE_STATIC` diisi di `.env`, server otomatis mengonversi QRIS statis toko menjadi QRIS dinamis sesuai nominal).
3. **Alur Status Sederhana (2 Jalur)**:
   - **Jalur QRIS**: `awaiting_payment` → tamu klik *"Saya Sudah Bayar"* → `pending_verification` → kasir cek mutasi dan klik **Verify Paid & Prepare** di *Staff Portal → Orders & QRIS* → `preparing` → `ready` → `completed`.
   - **Jalur Kasir**: `pay_at_cashier` → tamu tunjukkan kode `ORD-XXXXXX` di kasir → kasir klik **Verify Paid & Prepare** → `preparing` → `ready` → `completed`.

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
APP_URL="http://localhost:3000"
# Opsional: isi string QRIS statis merchant Anda agar nominal otomatis masuk ke barcode
# QRIS_BASE_STATIC="000201010211..."
```

> Catatan: Jika `SUPABASE_URL` belum diisi, server otomatis berjalan dalam mode penyimpanan lokal sementara (`data/local-store.json`) agar tetap bisa dicoba di terminal lokal sebelum menghubungkan Supabase.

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

### 7. Akses Staff Portal (Upload Gambar, Edit/Hapus Menu & Kelola Reservasi)
Klik tautan **`Staff Portal`** di bagian bawah (*footer*) website, lalu masuk menggunakan `ADMIN_PASSCODE` yang Anda atur di `.env` (atau buat passcode pertama kali langsung dari formulir login staf).
